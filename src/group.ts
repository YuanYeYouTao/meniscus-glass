import { glassFilter } from './chain.js'
import {
  appearanceAttributes,
  gpuCompositing,
  opaque,
  reducedMotion,
  supports,
  theme,
} from './environment.js'
import { installGlassFilters } from './filters.js'
import { fuse, type Fused, type Shape } from './fuse.js'
import { blurOf, themed, type Material } from './material.js'
import { materials, type MaterialId } from './materials.js'
import { createPlate } from './plate.js'
import { sampleSpring, springs, type SpringConfig } from './spring.js'

export interface GroupOptions {
  /** The group's glass, by name (materials.ts) or as data (material.ts). */
  material: MaterialId | Material
  /**
   * How near its members come before their glass begins to join (pt), as SwiftUI's
   * GlassEffectContainer(spacing:): closer than this, facing sides bulge toward each other; closer
   * than half of it, they join.
   */
  spacing: number
}
/** A member moved by an offset (its `translate`, pt) from `from` to `to`. */
export interface Move {
  element: HTMLElement
  from: { x: number; y: number }
  to: { x: number; y: number }
}
export interface GlassGroup {
  /** The shapes its glass shows, in the group's coordinates (pt). */
  readonly shapes: readonly Shape[]
  /** Measures its members again, as after a render that moved them without resizing them. */
  update(): void
  /**
   * Moves members on a spring (springs.emerge unless given), their glass with them, each frame's
   * map painted before the first plays; with reduced motion, at once. Until it plays, the members
   * and their glass stay as they were.
   */
  move(moves: readonly Move[], spring?: SpringConfig): Promise<void>
  dispose(): void
}

/**
 * Makes `group`'s members (its elements marked `data-glass-shape`) one glass, as SwiftUI's
 * GlassEffectContainer does: they only declare their shapes (box and corner) and draw their content;
 * a plate just before the group is their glass, its picture painted from their joined field
 * (fuse.ts) and cut to it. The plate lies in the group's layer just before it (plate.ts): the group is
 * positioned, and its own background is drawn over the glass.
 */
export function attachGlassGroup(group: HTMLElement, options: GroupOptions): GlassGroup {
  const material: Material =
      typeof options.material === 'string' ? materials[options.material] : options.material,
    spacing = options.spacing
  let shapes: readonly Shape[] = []
  // A member's offset, which only `move` writes; a member at its own place carries none.
  const offsets = new Map<HTMLElement, { x: number; y: number }>()
  const offset = (element: HTMLElement, at: { x: number; y: number }) => {
    offsets.set(element, at)
    element.style.translate = at.x || at.y ? `${at.x}px ${at.y}px` : ''
  }
  const handle: GlassGroup = {
    get shapes() {
      return shapes
    },
    update() {},
    async move(moves) {
      for (const { element, to } of moves) offset(element, to)
    },
    dispose() {},
  }
  if (!supports('backdrop-filter', 'url(#glass)')) return handle
  installGlassFilters()
  const root = document.documentElement
  // Without GPU compositing it keeps its blur, colour, rim and outline, and does not bend.
  const filter = glassFilter(material, gpuCompositing() && !!material.bend, 'group')
  // The plate over the fused box, wherever the group is drawn.
  const lay = (fused: Fused) =>
    placed.place(fused.box.x, fused.box.y, fused.box.width, fused.box.height)
  const placed = createPlate(group, () => current && lay(current)),
    { plate } = placed

  const members = () => [...group.querySelectorAll<HTMLElement>('[data-glass-shape]')]
  // Each member's box as drawn (its offset included) and its corner, from the group's corner.
  const measure = (): Shape[] => {
    const origin = group.getBoundingClientRect()
    return members().map((member) => {
      const box = member.getBoundingClientRect(),
        radius = parseFloat(getComputedStyle(member).borderTopLeftRadius) || 0
      return {
        x: box.left - origin.left,
        y: box.top - origin.top,
        width: box.width,
        height: box.height,
        radius: Math.min(radius, box.width / 2, box.height / 2),
      }
    })
  }
  const paint = (next: readonly Shape[]) =>
    fuse(next, spacing, material, theme(), root.dataset.displayColorSpace)
  // The plate over the fused box, and the maps laid over it.
  let current: Fused | undefined
  const show = (fused: Fused, next: readonly Shape[]) => {
    if (fused !== current) filter.assemble(fused)
    current = fused
    shapes = next
    const { box } = fused
    lay(fused)
    filter.layout(fused, box.width, box.height, () => [0, 0, box.width, box.height])
    filter.bend(fused, 1)
  }
  const quiet = () => {
    plate.style.removeProperty('--refract')
    plate.style.backdropFilter = 'none'
    delete group.dataset.refracting
  }
  let live = true,
    playing = 0,
    wanted: Fused | undefined
  const observed = new Set<HTMLElement>()
  const resize = new ResizeObserver(() => sync())
  const sync = () => {
    for (const member of members())
      if (!observed.has(member)) {
        observed.add(member)
        resize.observe(member, { box: 'border-box' })
      }
    // A move owns the glass while it plays.
    if (playing) return
    const next = measure()
    // Without transparency nothing is glass; a group with no members has none.
    if (opaque() || !next.length) {
      wanted = undefined
      return quiet()
    }
    const fused = (wanted = paint(next))
    filter.look(material.tone && themed(material.tone, theme()), root.dataset.displayColorSpace)
    const blur = blurOf(
      material,
      Math.min(...next.map((shape) => Math.min(shape.width, shape.height))),
    )
    if (blur !== undefined) plate.style.setProperty('--glass-blur', `${blur}px`)
    // Laid once its maps have loaded (Lens.decoded); until then it shows what it showed.
    void fused.decoded.then(() => {
      if (!live || playing || wanted !== fused) return
      show(fused, next)
      plate.style.setProperty('--refract', `url(#${filter.id})`)
      plate.style.backdropFilter = `blur(var(--glass-blur)) url(#${filter.id}) var(--seal,) ${filter.cut}`
      group.dataset.refracting = 'true'
    })
  }
  handle.update = sync
  handle.move = async (moves, spring = springs.emerge) => {
    if (reducedMotion() || opaque()) {
      for (const { element, to } of moves) offset(element, to)
      return sync()
    }
    const motion = ++playing,
      list = members(),
      rest = measure(),
      scale = Math.min(3, Math.max(2, Math.ceil(devicePixelRatio)))
    // Offsets on whole device pixels, the members drawn where their glass is; the spring's tail,
    // within a pixel of rest, shares its maps.
    const snap = (value: number) => Math.round(value * scale) / scale
    const frames = sampleSpring(spring).map(({ value }) => {
      const at = moves.map(({ from, to }) => ({
        x: snap(from.x + (to.x - from.x) * value),
        y: snap(from.y + (to.y - from.y) * value),
      }))
      const next = rest.map((shape, index) => {
        const k = moves.findIndex((move) => move.element === list[index]),
          own = offsets.get(list[index]!) ?? { x: 0, y: 0 }
        return k < 0
          ? shape
          : { ...shape, x: shape.x - own.x + at[k]!.x, y: shape.y - own.y + at[k]!.y }
      })
      return { at, next, fused: paint(next) }
    })
    await Promise.all(frames.map((frame) => frame.fused.decoded))
    await new Promise<void>((resolve) => {
      const start = performance.now()
      const step = (now: number) => {
        if (!live || playing !== motion) return resolve()
        // A frame's time is when it began, which can be just before the move started.
        const index = Math.min(
            frames.length - 1,
            Math.max(0, Math.round(((now - start) * 60) / 1000)),
          ),
          frame = frames[index]!
        moves.forEach(({ element }, k) => offset(element, frame.at[k]!))
        show(frame.fused, frame.next)
        if (index < frames.length - 1) requestAnimationFrame(step)
        else resolve()
      }
      requestAnimationFrame(step)
    })
    if (playing !== motion) return
    playing = 0
    sync()
  }
  // Transparency, the theme and the display paint it again; a page writing the same value again
  // changes nothing. Its members' boxes, their styles and their number move it.
  const appearanceOf = () => appearanceAttributes.map((name) => root.getAttribute(name)).join('/')
  let shownAs = appearanceOf()
  const appearance = new MutationObserver(() => {
      if (appearanceOf() === shownAs) return
      shownAs = appearanceOf()
      sync()
    }),
    changes = new MutationObserver(() => sync())
  resize.observe(group, { box: 'border-box' })
  appearance.observe(root, { attributes: true, attributeFilter: appearanceAttributes })
  changes.observe(group, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['style', 'class'],
  })
  sync()
  handle.dispose = () => {
    live = false
    resize.disconnect()
    appearance.disconnect()
    changes.disconnect()
    filter.remove()
    quiet()
    placed.remove()
  }
  return handle
}
