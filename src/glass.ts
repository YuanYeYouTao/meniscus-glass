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
import { coversAll, crestKey, lens, place, type Lens } from './lens.js'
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
 * A filter and the maps it is drawn with (`lens`), kept while any glass holds it. Glass at rest of
 * one material, size and look draws the same picture, so it shares one (a list's buttons, each
 * message's), found by its key; glass with something of its own (a strength, a light turned, a face
 * ever filled, a plate) has its own, with none. Every hold is an object of its own: one let go twice
 * lets go of nothing more. Its bend is set as it is made, rising (`rising`) while the glass that
 * made it bends in (`rise`, below), whichever glass shows it then.
 */
type Entry = { filter: GlassFilter; lens: Lens; key?: string; holds: Set<Hold>; rising: number }
type Hold = { entry: Entry }
const sharedFilters = new Map<string, Entry>()
const letGo = (hold: Hold | undefined) => {
  if (!hold?.entry.holds.delete(hold) || hold.entry.holds.size) return
  const { filter, key, rising } = hold.entry
  cancelAnimationFrame(rising)
  filter.remove()
  if (key !== undefined) sharedFilters.delete(key)
}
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

const rereads = new WeakMap<Element, () => void>()
/**
 * Reads `element`'s glass (attachGlass) again: its size, and its corners as they are or as an
 * animation of them lands. Glass reads them itself as its box changes and as an animation of its
 * corners ends, is cancelled or is replaced; but nothing tells it of one begun on glass already
 * shown, its box unchanged (a Web Animation reports nothing as it starts): call this once it has
 * begun (emerge does).
 */
export const reshapeGlass = (element: Element) => rereads.get(element)?.()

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
    // The filter it is to be drawn through (its maps the lens laid last) and the one it is drawn
    // through: the same, but for a new size or look until its maps are decoded.
    held: Hold | undefined,
    drawn: Hold | undefined,
    filled: Themed<Tone> | undefined,
    light: number | undefined,
    sync = () => {},
    unshare = () => {}
  const glass: Glass = {
    setStrength(value) {
      value = Math.max(0, value)
      const rising = !strength !== !value
      if (value !== strength) unshare()
      strength = value
      held?.entry.filter.bend(held.entry.lens, strength)
      element.style.setProperty('--glass-pressure', String(Math.min(1, strength)))
      // A control turns to glass as it is pressed and back to its quiet self as it settles.
      if (dynamic && rising) sync()
    },
    setLight(degrees) {
      unshare()
      light = degrees
      held?.entry.filter.setLight(degrees)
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
  // Draws the element to `path` (none: its own shape) and `lines` outside it (css/glass.css; a
  // held control's, as it is pressed; along a continuous outline, kept off its shallow stretches:
  // outsideShadow).
  let drawnTo: string | undefined, outside: Outside | undefined
  const drawTo = (path: string | undefined, lines = outside) => {
    outside = lines
    if (lines)
      element.style.setProperty(
        '--glass-outside',
        outsideShadow(lines, dynamic, path ? 1 / devicePixelRatio : 0),
      )
    if (path === drawnTo) return
    drawnTo = path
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
   * A pane appears by bending in, as Apple's glass materialises: from when it is first shown
   * (`since`), the filters it makes rise on the emerging spring from nothing to its full strength (a
   * shared one's: all of it), rather than being there at once. Glass that shows a filter already
   * made, or does not bend in, makes its filters at their full strength.
   */
  let since: number | undefined
  const rise = (entry: Entry) => {
    const samples = sampleSpring(springs.emerge)
    const step = (now: number) => {
      // A frame's time is when it began, which can be just before the spring started.
      const index = Math.min(
        samples.length - 1,
        Math.max(0, Math.round(((now - since!) * 60) / 1000)),
      )
      entry.filter.bend(
        entry.lens,
        (entry.key === undefined ? strength : 1) * Math.min(1, Math.max(0, samples[index]!.value)),
      )
      entry.rising = index < samples.length - 1 ? requestAnimationFrame(step) : 0
    }
    step(performance.now())
  }
  let alone = dynamic || plated || strength !== 1
  // Holds the filter for glass of `key` (its material, size and look; none: its own) drawn with
  // `lens`, in place of the one it was to be.
  const hold = (key: string | undefined, lens: Lens) => {
    let entry = key === undefined ? undefined : sharedFilters.get(key)
    since ??= !entry && !dynamic && bending && !reducedMotion() ? performance.now() : -Infinity
    if (!entry) {
      entry = {
        filter: glassFilter(material, bending, shaped),
        lens,
        key,
        holds: new Set(),
        rising: 0,
      }
      entry.filter.assemble(lens)
      if (light !== undefined) entry.filter.setLight(light)
      if (key !== undefined) sharedFilters.set(key, entry)
      rise(entry)
    }
    const was = held
    held = { entry }
    entry.holds.add(held)
    if (was !== drawn) letGo(was)
  }
  // From here on its filter is its own; the one it shares is drawn until its own is laid.
  unshare = () => {
    if (alone) return
    alone = true
    if (held !== drawn) letGo(held)
    held = undefined
    size = ''
    sync()
  }
  let size = '',
    unfollow: (() => void) | undefined,
    // Only a dynamic glass's maps are made for a size of their own.
    first = dynamic && typeof options.made !== 'function' ? options.made : undefined
  // Lays the pieces held over a glass `w` by `h`; a plate's whole map, made for `made`, with its
  // shape's part on the shape and its margin around it.
  const layout = (w: number, h: number) => {
    const { filter, lens } = held!.entry,
      pad = lens.pad,
      across = w / made.width,
      down = h / made.height
    filter.layout(lens, w + 2 * pad, h + 2 * pad, (piece) => {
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
  let laid: { entry: Entry; box: string } | undefined
  const underlay = () => {
    if (!plate || !held) return
    // Within the element, its own size: the element's transform carries the plate.
    const box = plate.inside
        ? { width: element.offsetWidth, height: element.offsetHeight }
        : element.getBoundingClientRect(),
      pad = held.entry.lens.pad,
      round = `${corner * (box.width / element.offsetWidth)}px / ${corner * (box.height / element.offsetHeight)}px`
    plate.place(-pad, -pad, box.width + 2 * pad, box.height + 2 * pad)
    const next = `${box.width}/${box.height}/inset(${pad}px round ${round})`
    if (laid?.entry === held.entry && laid.box === next) return
    laid = { entry: held.entry, box: next }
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
  const quiet = () => {
    element.style.removeProperty('--refract')
    element.style.removeProperty('--glass-cut')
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
  // The animations of its corners it was last laid for, running or held where they ended: as one
  // ends, is cancelled or is replaced by another (its held end gone), its corners are read again.
  let watched: Animation[] = []
  const reread = () => sync()
  const watch = (animations: Animation[]) => {
    for (const type of ['finish', 'cancel', 'remove']) {
      for (const animation of watched) animation.removeEventListener(type, reread)
      for (const animation of animations) animation.addEventListener(type, reread)
    }
    watched = animations
  }
  sync = () => {
    // Without transparency nothing bends; a control at rest is quiet, as in Apple's glass.
    if (opaque() || (dynamic && !strength)) return quiet()
    const style = getComputedStyle(element),
      [w, h] = shaped ? sizeOf(style) : [element.offsetWidth, element.offsetHeight]
    if (!w || !h) return
    // An animation of its corners, any of them named in any keyframe (a pane growing out of a
    // button has a far larger corner mid-flight, an ellipse's): until it lands it is round, its
    // maps taking the corner it grows into where its last keyframe names one for all four, else
    // the corner it has now, so it bends from its first frame. One that has landed and is held
    // there is read as it is.
    const corners = element
      .getAnimations()
      .filter(
        (animation) =>
          animation.effect instanceof KeyframeEffect &&
          animation.effect
            .getKeyframes()
            .some((frame) => Object.keys(frame).some((name) => /^border\w*Radius$/.test(name))),
      )
    watch(corners)
    const growing = corners.find((animation) => animation.playState !== 'finished'),
      landing = (growing?.effect as KeyframeEffect | undefined)?.getKeyframes().at(-1)!.borderRadius
    // Corners one radius draws (alike and circular, as CSS draws them over this box) turn as the
    // material's do; any others keep the shape CSS gives them (no `border-shape`), and the lens
    // takes the arc of the first corner's radius, as a round corner's does.
    const circle = turning === 'round' || growing ? undefined : circular(style, w, h),
      kind = circle === undefined ? 'round' : turning
    const r =
      circle ??
      Math.min(parseFloat(String(landing ?? style.borderTopLeftRadius)) || 0, w / 2, h / 2)
    // The screen's ratio too: the maps are painted for its device pixels.
    const next = `${w}/${h}/${r}/${kind}/${devicePixelRatio}`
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
      // Its crest as it is now too, which may change in place (lens.ts: crestKey).
      const key = alone
        ? undefined
        : `${identityOf(material)}/${turning}/${bending}/${next}/${look}/${space}/${crestKey(material)}`
      if (!held || held.entry.key !== key || held.entry.lens !== drawing) hold(key, drawing)
      made = first ?? { width: w, height: h }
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
      holding = held!,
      { filter, lens: laying } = holding.entry
    filter.look(tone && themed(tone, look), space)
    // No rim where its face is filled, nor where its maps paint none (a pane past `upTo`): working
    // out one that adds nothing, and reading the maps for it, doubles what such a pane costs a
    // frame without GPU compositing (design.md §2).
    filter.showRim(!filled && rimDrawn(material, made.width, made.height))
    // Laid once its map has loaded (Lens.decoded), and a filter that cuts what it cuts by, if it
    // is still the one held: its filter, its outline and the lines outside it together, the filter
    // it was drawn through let go after. Until then the glass is drawn as it was, or with its
    // colour alone.
    void Promise.all([laying.decoded, shaped && coversAll().decoded]).then(() => {
      if (held !== holding || !live || opaque() || (dynamic && !strength)) return
      if (drawn !== holding) {
        letGo(drawn)
        drawn = holding
      }
      element.style.setProperty('--refract', `url(#${filter.id})`)
      if (filter.cut) element.style.setProperty('--glass-cut', filter.cut)
      element.dataset.refracting = 'true'
      drawTo(path || undefined, lines)
      if (plate) {
        element.style.backdropFilter = 'none'
        plate.plate.style.backdropFilter = `blur(var(--glass-blur)) url(#${filter.id}) var(--seal,)`
      }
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
  // The screen's ratio, which no box reports as it changes (a zoom, another screen): a query for
  // the ratio it is drawn at says when it no longer holds. The maps are then made again (a held
  // control's too, as for another theme), and the query asked of the new ratio.
  const screens = new AbortController()
  const watchRatio = () =>
    matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener(
      'change',
      () => {
        watchRatio()
        size = ''
        sync()
      },
      { once: true, signal: screens.signal },
    )
  // The border box: a drop entering adds padding around the same content, and its map must follow.
  resize.observe(element, { box: 'border-box' })
  appearance.observe(root, { attributes: true, attributeFilter: appearanceAttributes })
  watchRatio()
  rereads.set(element, reread)
  sync()
  glass.dispose = () => {
    live = false
    watch([])
    if (rereads.get(element) === reread) rereads.delete(element)
    unfollow?.()
    resize.disconnect()
    appearance.disconnect()
    screens.abort()
    moves.disconnect()
    after.disconnect()
    letGo(held)
    letGo(drawn)
    quiet()
    plate?.remove()
    element.style.removeProperty('--glass-outside')
  }
  return glass
}
