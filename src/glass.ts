import { glassFilter, type GlassFilter } from './chain.js'
import {
  appearanceAttributes,
  gpuCompositing,
  laidInPoints,
  opaque,
  reducedMotion,
  supports,
  theme,
} from './environment.js'
import { installGlassFilters } from './filters.js'
import { coversAll, lens, place, type Lens } from './lens.js'
import {
  blurOf,
  outsideShadow,
  rimDrawn,
  themed,
  type Material,
  type Outside,
  type Themed,
  type Tone,
} from './material.js'
import { materialOf, materials, type GlassOptions, type MaterialId } from './materials.js'
import { cornerOf, outline } from './outline.js'
import { createPlate } from './plate.js'
import { followPointer } from './rim-light.js'
import { sampleSpring, springs } from './spring.js'

type Made = { width: number; height: number; radius: number }
/**
 * A material by name (materials.ts) or as data (material.ts), or the original options; and how the
 * glass behaves.
 */
export type AttachOptions = (GlassOptions | { material: MaterialId | Material }) & {
  /**
   * A control that turns to glass as it is pressed (`setStrength` above 0) and back to its quiet
   * self as it settles; its maps are made once, for the size it is first caught at (or `made`),
   * and stretch with it as it moves.
   */
  dynamic?: boolean
  /**
   * The size a dynamic glass's maps are made for: the size it settles at while held, or what gives
   * it as the glass is first shown (nothing: the size it is caught at).
   */
  made?: Made | (() => Made | undefined)
  /**
   * Inside anything that filters its backdrop (a dialog's or a toolbar's glass), a backdrop filter
   * would see nothing behind it: the element is drawn on that glass instead, with no filter of its
   * own, and marked `data-on-glass` for its stylesheet to give it a quiet fill.
   */
  drawnOnGlass?: boolean
  /** The strength it starts at: 1 at rest, 0 for a dynamic glass until pressed. */
  strength?: number
}

export interface Glass {
  /** How strongly it bends, 0–1 (a dynamic glass is quiet at 0); also `--glass-pressure`. */
  setStrength(value: number): void
  /**
   * Turns an `add` or `lift` rim's light to `degrees` (on screen: 0 right, 90 down), as a device's
   * tilt or the pointer moves it; the law keeps its shape, and nothing is painted again.
   */
  setLight(degrees: number): void
  /**
   * Fills its face with `tone` in place of its material's, its rim not drawn (a Control Center
   * button switched on); without one, as its material again. Its maps and its bend stay as they
   * are: it does not bend in again. Glass once filled has a filter of its own; call this before it
   * is first shown (with no tone, as it is) to have it from the start.
   */
  fill(tone?: Themed<Tone>): void
  dispose(): void
}

/*
 * Glass at rest of one material, size and look draws the same picture, so it shares one filter and
 * the one set of maps in it (a list's buttons, each message's), held while any of it is shown.
 * Glass with something of its own (a strength, a light turned, a face ever filled, a plate) has its
 * own.
 */
const sharedFilters = new Map<string, { filter: GlassFilter; users: number }>()
const identities = new WeakMap<Material, number>()
let identified = 0
const identityOf = (material: Material) => {
  let identity = identities.get(material)
  if (identity === undefined) identities.set(material, (identity = ++identified))
  return identity
}

/*
 * The radius of corners alike and circular as CSS draws them over a box w by h (a length, or a
 * percentage of a square's side; CSS shrinks corners that meet along a side, a circle's to half the
 * shorter side), or none: an ellipse's, corners unlike.
 */
function circular(style: CSSStyleDeclaration, w: number, h: number) {
  const corners = [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ]
  if (corners.some((corner) => corner !== corners[0])) return undefined
  const [across, down = across] = corners[0]!.split(' ') as [string, string?],
    length = (value: string, side: number) =>
      value.endsWith('%') ? (parseFloat(value) * side) / 100 : parseFloat(value),
    rx = length(across, w),
    ry = length(down, h)
  return rx === ry ? Math.min(rx, w / 2, h / 2) : undefined
}

/** The material the options name. */
export const materialOfOptions = (options: AttachOptions): Material =>
  'material' in options
    ? typeof options.material === 'string'
      ? materials[options.material]
      : options.material
    : materialOf(options)

/**
 * Makes `element` glass: its backdrop (blurred by its stylesheet, css/glass.css) bent by its lens,
 * given its tone and rim, through a filter of its own named in `--refract`. Samples only the
 * backdrop; the element's own content stays as it is.
 */
export function attachGlass(element: HTMLElement, options: AttachOptions): Glass {
  const dynamic = !!options.dynamic,
    material = materialOfOptions(options)
  let strength = Math.max(0, options.strength ?? (dynamic ? 0 : 1)),
    current: Lens | undefined,
    filter: GlassFilter | undefined,
    filled: Themed<Tone> | undefined,
    light: number | undefined,
    sync = () => {},
    unshare = () => {}
  const bend = (value: number) => filter?.bend(current, value)
  const glass: Glass = {
    setStrength(value) {
      value = Math.max(0, value)
      const rising = !strength !== !value
      if (value !== strength) unshare()
      strength = value
      bend(strength)
      element.style.setProperty('--glass-pressure', String(Math.min(1, strength)))
      // A control turns to glass as it is pressed and back to its quiet self as it settles.
      if (dynamic && rising) sync()
    },
    setLight(degrees) {
      unshare()
      light = degrees
      filter?.setLight(degrees)
    },
    fill(tone) {
      unshare()
      filled = tone
      sync()
    },
    dispose() {},
  }
  if (!supports('backdrop-filter', 'url(#glass)')) return glass
  if (options.drawnOnGlass) {
    let on = false
    for (let node = element.parentElement; node && !on; node = node.parentElement)
      on = getComputedStyle(node).backdropFilter !== 'none'
    if (on) {
      element.dataset.onGlass = ''
      return glass
    }
  }
  installGlassFilters()
  const root = document.documentElement
  // Without GPU compositing every frame of a bend is drawn on the CPU: the glass keeps its blur,
  // its colour and its rim, and does not bend (its chain without the displacement and the
  // smoothing after it).
  const bending = gpuCompositing() && !!material.bend
  /*
   * A glass whose face is scaled shows what lies past its own box, which its own backdrop filter
   * does not see: it is laid on a plate just before it, larger on every side by as much as its face
   * reaches (Lens.pad), its picture cut to the element's shape. The element's own backdrop filter is
   * off while it is glass, so that its background, content and shadow are drawn over the glass as
   * they were. The plate lies in the element's layer just before it (plate.ts): the element is
   * positioned.
   */
  const plated = material.bend?.magnification !== undefined,
    own = element.style.backdropFilter
  /*
   * A continuous corner (outline.ts) on glass that keeps its size (not one that grows from a press
   * nor one on a plate): its filter cuts the glass to its outline, and while the glass is laid the
   * element is drawn to that outline too (`border-shape`: its background, its shadows, the lines
   * outside it, its focus ring). Chromium lays the glass on whole pixels but draws a path where the
   * element lies, between them: the element is put on a layer of its own (`will-change:
   * transform`), which is drawn on whole pixels too.
   */
  const turning = dynamic || plated ? 'round' : cornerOf(material),
    shaped = turning === 'continuous' ? ('outline' as const) : undefined,
    // The element's own shape and layer, as its style holds them: given back as they were.
    owns = (['border-shape', 'will-change'] as const).map(
      (name) =>
        [
          name,
          element.style.getPropertyValue(name),
          element.style.getPropertyPriority(name),
        ] as const,
    )
  let drawnTo: string | undefined, outside: Outside | undefined
  // What is drawn outside the shape (css/glass.css); a held control's, as it is pressed; along a
  // continuous outline, its lines kept off its shallow stretches (outsideShadow).
  const lineOutside = () => {
    if (outside)
      element.style.setProperty(
        '--glass-outside',
        outsideShadow(outside, dynamic, drawnTo ? 1 / devicePixelRatio : 0),
      )
  }
  const drawTo = (path: string | undefined) => {
    if (path === drawnTo) return
    drawnTo = path
    lineOutside()
    if (path) {
      element.style.setProperty('border-shape', `path("${path}")`)
      const change = getComputedStyle(element).willChange
      if (!/\btransform\b/.test(change))
        element.style.setProperty(
          'will-change',
          change === 'auto' ? 'transform' : `${change}, transform`,
        )
    } else
      for (const [name, value, priority] of owns)
        if (value) element.style.setProperty(name, value, priority)
        else element.style.removeProperty(name)
  }
  let plate: ReturnType<typeof createPlate> | undefined,
    made = { width: 0, height: 0 },
    corner = 0
  /*
   * The filter it shares (by its key) or its own, as it holds them: the one it is drawn through
   * (`shown`), and the one it is to be (`held`: `filter`, its maps `current`), which takes its
   * place once its maps are decoded. Glass that made the filter it shares bends it; the rest show
   * it as it is bent.
   */
  type Hold = { filter: GlassFilter; key?: string }
  let held: Hold | undefined,
    shown: Hold | undefined,
    mine = true,
    alone = dynamic || plated || strength !== 1
  const letGo = ({ filter, key }: Hold) => {
    const entry = key === undefined ? undefined : sharedFilters.get(key)
    if (entry && --entry.users) return
    filter.remove()
    if (entry) sharedFilters.delete(key!)
  }
  // Takes the filter for glass of `key` (its material, size and look), drawn with `next`; whether
  // it was made now. One taken before and not yet shown is let go.
  const take = (key: string, next: Lens) => {
    const was = held
    if (alone) {
      if (held && held.key === undefined && next === current) return false
      held = { filter: glassFilter(material, bending, shaped) }
      if (light !== undefined) held.filter.setLight(light)
      mine = true
    } else {
      if (key === held?.key) return false
      let entry = sharedFilters.get(key)
      mine = !entry
      if (!entry)
        sharedFilters.set(
          key,
          (entry = { filter: glassFilter(material, bending, shaped), users: 0 }),
        )
      entry.users++
      held = { filter: entry.filter, key }
    }
    if (was && was !== shown) letGo(was)
    filter = held.filter
    return mine
  }
  // From here on its filter is its own; the one it shares is shown until its own is laid, and is
  // no longer bent.
  unshare = () => {
    if (alone) return
    alone = true
    mine = true
    if (held && held !== shown) letGo(held)
    held = undefined
    filter = undefined
    current = undefined
    size = ''
    sync()
  }
  let size = '',
    unfollow: (() => void) | undefined,
    appeared = false,
    // Only a dynamic glass's maps are made for a size of their own.
    first = dynamic && typeof options.made !== 'function' ? options.made : undefined
  // Lays the current pieces over a glass `w` by `h`; a plate's whole map, made for `made`, with
  // its shape's part on the shape and its margin around it.
  const layout = (w: number, h: number) => {
    const pad = current!.pad,
      across = w / made.width,
      down = h / made.height
    filter!.layout(current!, w + 2 * pad, h + 2 * pad, (piece) => {
      const [x, width] = plated
          ? [pad * (1 - across), (made.width + 2 * pad) * across]
          : place(piece.x, w),
        [y, height] = plated
          ? [pad * (1 - down), (made.height + 2 * pad) * down]
          : place(piece.y, h)
      return [x, y, width, height]
    })
  }
  // The plate under the element wherever it is drawn, its transform included, and the maps laid
  // over it, each written only as it changes. Read after the page is laid out, never from within a
  // script that has just moved it.
  let laid: { lens: Lens; box: string } | undefined
  const underlay = () => {
    if (!plate || !current) return
    // Within the element, its own size: the element's transform carries the plate.
    const box = plate.inside
        ? { width: element.offsetWidth, height: element.offsetHeight }
        : element.getBoundingClientRect(),
      pad = current.pad,
      round = `${corner * (box.width / element.offsetWidth)}px / ${corner * (box.height / element.offsetHeight)}px`
    plate.place(-pad, -pad, box.width + 2 * pad, box.height + 2 * pad)
    const next = `${box.width}/${box.height}/inset(${pad}px round ${round})`
    if (laid?.lens === current && laid.box === next) return
    laid = { lens: current, box: next }
    plate.plate.style.clipPath = `inset(${pad}px round ${round})`
    layout(box.width, box.height)
  }
  /*
   * Inline styles and classes move a held control each frame; its pressure and what the glass
   * writes on it (its custom properties, its backdrop filter, its anchor) do not. A change that can
   * move it is read once this frame is laid out (a ResizeObserver reports a box as it begins to
   * observe it), before it is painted.
   */
  const placing = () =>
    [...element.style]
      .filter(
        (name) => !name.startsWith('--') && name !== 'backdrop-filter' && name !== 'anchor-name',
      )
      .map((name) => `${name}:${element.style.getPropertyValue(name)}`)
      .concat(element.className)
      .join(';')
  let placed = placing()
  // The element's own size is read first (resize, below, made before `after`): reports come in the
  // order their observers were made, and what one writes, the next would have to lay out again.
  const resize = new ResizeObserver(() => sync()),
    after = new ResizeObserver(() => {
      after.disconnect()
      underlay()
    }),
    moves = new MutationObserver(() => {
      if (placing() === placed) return
      placed = placing()
      after.observe(plate!.plate)
    })
  // A pane appears by bending in, as Apple's glass materialises: its bend rises on the emerging
  // spring from nothing to its full strength, rather than being there at once.
  let rising = 0
  const materialise = () => {
    if (reducedMotion()) return
    const samples = sampleSpring(springs.emerge),
      start = performance.now()
    const step = (now: number) => {
      // A frame's time is when it began, which can be just before the spring started.
      const index = Math.min(
        samples.length - 1,
        Math.max(0, Math.round(((now - start) * 60) / 1000)),
      )
      bend(strength * Math.min(1, Math.max(0, samples[index]!.value)))
      rising = index < samples.length - 1 ? requestAnimationFrame(step) : 0
    }
    bend(0)
    rising = requestAnimationFrame(step)
  }
  const quiet = () => {
    element.style.removeProperty('--refract')
    element.style.removeProperty('--glass-blur')
    delete element.dataset.refracting
    drawTo(undefined)
    if (!plate) return
    plate.plate.style.backdropFilter = 'none'
    element.style.backdropFilter = own
  }
  /*
   * The box a continuous outline's glass takes: the element's own border box as it is laid out,
   * untransformed (a held control's scale is not its size), to the device pixel: the third of a
   * point the CSS keeps at 3x included (offsetWidth rounds it away). But where the page is laid
   * out in points (laidInPoints), no larger than the whole points Chromium lays a backdrop filter
   * over, which would cut the glass's end off.
   */
  const sizeOf = (style: CSSStyleDeclaration) => {
    if (style.width === 'auto') return [element.offsetWidth, element.offsetHeight] as const
    const sum = (...names: string[]) =>
        names.reduce((total, name) => total + parseFloat(style.getPropertyValue(name)), 0),
      outer = style.boxSizing === 'border-box' ? 0 : 1,
      points = laidInPoints(),
      device = (length: number) =>
        Math.min(
          Math.round(length * devicePixelRatio) / devicePixelRatio,
          points ? Math.round(length) : Infinity,
        )
    return [
      device(
        sum('width') +
          outer * sum('padding-left', 'padding-right', 'border-left-width', 'border-right-width'),
      ),
      device(
        sum('height') +
          outer * sum('padding-top', 'padding-bottom', 'border-top-width', 'border-bottom-width'),
      ),
    ] as const
  }
  let live = true
  sync = () => {
    // Without transparency nothing bends; a control at rest is quiet, as in Apple's glass.
    if (opaque() || (dynamic && !strength)) return quiet()
    const style = getComputedStyle(element),
      [w, h] = shaped ? sizeOf(style) : [element.offsetWidth, element.offsetHeight]
    if (!w || !h) return
    // A pane growing out of a button has a far larger corner mid-flight; its maps take the
    // corner it grows into, so it bends from its first frame and nothing changes once it lands.
    const landing = element
      .getAnimations()
      .map((animation) =>
        animation.effect instanceof KeyframeEffect
          ? animation.effect.getKeyframes().at(-1)
          : undefined,
      )
      .find((frame) => frame && 'borderRadius' in frame)?.borderRadius
    // Corners one radius draws (alike and circular, as CSS draws them over this box) turn as the
    // material's do; any others keep the shape CSS gives them (no `border-shape`), and the lens
    // takes the arc of the first corner's radius, as a round corner's does.
    const circle = turning === 'round' ? undefined : circular(style, w, h),
      kind = circle === undefined ? 'round' : turning
    const r =
      circle ??
      Math.min(parseFloat(String(landing ?? style.borderTopLeftRadius)) || 0, w / 2, h / 2)
    const next = `${w}/${h}/${r}/${kind}`
    const space = root.dataset.displayColorSpace,
      look = theme()
    // A held control stretches as it is pressed and dragged: the maps it was first given
    // stretch with it, and none are made while it moves. Made again for another theme, they
    // are made for that first size too, whatever size the control is caught at then.
    if (next !== size && !(dynamic && size)) {
      if (dynamic)
        first ??= (typeof options.made === 'function' ? options.made() : undefined) ?? {
          width: w,
          height: h,
          radius: r,
        }
      const drawing = first
        ? lens(first.width, first.height, first.radius, material, look, space, kind)
        : lens(w, h, r, material, look, space, kind)
      // Glass sharing a filter that is already shown does not bend it in again.
      // The screen's ratio too: the maps are painted for its device pixels.
      const newly = take(
        `${identityOf(material)}/${turning}/${bending}/${next}/${devicePixelRatio}/${look}/${space}`,
        drawing,
      )
      if (!appeared && !dynamic && bending && newly) materialise()
      appeared = true
      made = first ?? { width: w, height: h }
      current = drawing
      filter!.assemble(current)
      if (plated && !plate) {
        plate = createPlate(element, underlay)
        moves.observe(element, { attributes: true, attributeFilter: ['style', 'class'] })
      }
    }
    corner = r
    if (next !== size) {
      // Laid here, once this frame is laid out: the plate's own report, if one is due, is not.
      after.disconnect()
      if (plate) underlay()
      else layout(w, h)
    }
    // Light catches a rim (one the glass has: not a huge pane's) where the pointer is near.
    const follow = !!material.pointerLight && rimDrawn(material, w, h)
    if (follow && !unfollow) unfollow = followPointer(element)
    if (!follow && unfollow) {
      unfollow()
      unfollow = undefined
    }
    const blur = blurOf(material, Math.min(w, h))
    if (blur !== undefined)
      for (const node of [element, plate?.plate])
        node?.style.setProperty('--glass-blur', `${blur}px`)
    size = next
    const path = shaped && outline(w, h, r, kind).path(),
      lines = material.outside && themed(material.outside, look)
    const tone = filled ?? material.tone,
      drawn = filter!,
      holding = held!
    drawn.look(tone && themed(tone, look), space)
    // No rim where its face is filled, nor where its maps paint none (a pane past `upTo`): working
    // out one that adds nothing, and reading the maps for it, doubles what such a pane costs a
    // frame without GPU compositing (design.md §2).
    drawn.showRim(!filled && rimDrawn(material, made.width, made.height))
    // Laid once its map has loaded (Lens.decoded), and a filter that cuts what it cuts by: its
    // filter, its outline and the lines outside it together, the filter it was drawn through let
    // go after. Until then the glass is drawn as it was, or with its colour alone.
    const laying = current!
    void Promise.all([laying.decoded, shaped && coversAll().decoded]).then(() => {
      if (current !== laying || filter !== drawn || !live) return
      if (opaque() || (dynamic && !strength)) return
      element.style.setProperty('--refract', `url(#${drawn.id})`)
      element.dataset.refracting = 'true'
      outside = lines
      lineOutside()
      drawTo(path || undefined)
      if (shown !== holding) {
        if (shown) letGo(shown)
        shown = holding
      }
      if (plate) {
        element.style.backdropFilter = 'none'
        plate.plate.style.backdropFilter = `blur(var(--glass-blur)) url(#${drawn.id})`
      }
      // While it bends in, the rising spring alone sets its strength.
      if (!rising && mine) bend(strength)
    })
  }
  // Transparency, the theme and the system's slider change the glass; a page writing the same
  // value again changes nothing.
  const appearanceOf = () => appearanceAttributes.map((name) => root.getAttribute(name)).join('/')
  let shownAs = appearanceOf()
  const appearance = new MutationObserver(() => {
    if (appearanceOf() === shownAs) return
    shownAs = appearanceOf()
    size = ''
    sync()
  })
  // The border box: a drop entering adds padding around the same content, and its map must follow.
  resize.observe(element, { box: 'border-box' })
  appearance.observe(root, { attributes: true, attributeFilter: appearanceAttributes })
  sync()
  glass.dispose = () => {
    live = false
    cancelAnimationFrame(rising)
    // Glass still sharing its filter is left bent all the way.
    if (held?.key !== undefined) bend(strength)
    unfollow?.()
    resize.disconnect()
    appearance.disconnect()
    moves.disconnect()
    after.disconnect()
    if (held && held !== shown) letGo(held)
    if (shown) letGo(shown)
    quiet()
    plate?.remove()
    element.style.removeProperty('--glass-outside')
  }
  return glass
}
