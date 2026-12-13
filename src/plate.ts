let plates = 0

/*
 * A plate: the box a glass's filter is laid on where the element's own backdrop filter cannot carry
 * it (glass.ts: a face that shows past its box; group.ts: a group's joined glass). It lies just
 * before the element, in its layer, within a box of no size at the element's corner whose layout
 * it does not leave (`contain: layout`): what of it lies past the element is drawn there, not laid
 * out there, so that a scroller round the element never scrolls further for it (#21). The corner
 * goes wherever the page moves the element: in flow, anchored to it (CSS anchor positioning, which
 * follows any layout, its transform included); absolutely placed (where an anchor laid out after
 * the corner is not one), at the offset last measured within the containing block they share,
 * measured again as that block changes size.
 *
 * An element in the top layer (a modal dialog, an open popover) is drawn over everything outside
 * it, a plate before it included: its plate lies within it (`inside`), beneath its content
 * (z-index −1 in its stacking context), placed in the element's own coordinates and moved with it
 * by its transform; the element clips what overflows it (`overflow: clip`), so that the plate's
 * margin, cut away by its clip path, does not make it scroll.
 */
export function createPlate(element: HTMLElement, moved: () => void) {
  const plate = document.createElement('div')
  plate.dataset.glassPlate = ''
  plate.setAttribute('aria-hidden', 'true')
  const base =
    'position:absolute;margin:0;box-sizing:border-box;pointer-events:none;backdrop-filter:none'
  if (element.matches(':modal, :popover-open')) {
    const overflow = element.style.overflow
    plate.style.cssText = `${base};z-index:-1`
    element.style.overflow = 'clip'
    element.prepend(plate)
    return {
      plate,
      inside: true,
      /** Lays it over `x`, `y` from the element's padding box, `width` by `height` (CSS px). */
      place(x: number, y: number, width: number, height: number) {
        plate.style.left = `${x}px`
        plate.style.top = `${y}px`
        plate.style.width = `${width}px`
        plate.style.height = `${height}px`
      },
      remove() {
        plate.remove()
        element.style.overflow = overflow
      },
    }
  }
  const name = `--meniscus-glass-plate-${++plates}`,
    own = element.style.getPropertyValue('anchor-name'),
    style = getComputedStyle(element),
    shown = style.getPropertyValue('anchor-name')
  element.style.setProperty('anchor-name', shown === 'none' ? name : `${shown}, ${name}`)
  const corner = document.createElement('div')
  corner.setAttribute('aria-hidden', 'true')
  corner.style.cssText = `position:absolute;width:0;height:0;margin:0;contain:layout;pointer-events:none;position-anchor:${name};z-index:${style.zIndex}`
  plate.style.cssText = base
  corner.append(plate)
  element.before(corner)
  const block = new ResizeObserver(moved)
  block.observe(corner.offsetParent ?? document.documentElement)
  // Where the corner lies within the containing block when no anchor places it, the plate's offset
  // from there, and all it was last given: nothing is written again that has not changed.
  let left = 0,
    top = 0,
    offset = { x: 0, y: 0 },
    given = ''
  return {
    plate,
    inside: false,
    /** Lays it over `x`, `y` (from the element's box as drawn), `width` by `height` (CSS px). */
    place(x: number, y: number, width: number, height: number) {
      // Measured by the plate, not the corner: laid round the element, it is drawn round it under
      // a mirrored ancestor too, where the corner's point is drawn at the element's other side.
      const box = element.getBoundingClientRect(),
        at = plate.getBoundingClientRect()
      left += box.left - at.left + offset.x
      top += box.top - at.top + offset.y
      offset = { x, y }
      const next = `${left}/${top}/${x}/${y}/${width}/${height}`
      if (next === given) return
      given = next
      corner.style.left = `anchor(left, ${left}px)`
      corner.style.top = `anchor(top, ${top}px)`
      plate.style.left = `${x}px`
      plate.style.top = `${y}px`
      plate.style.width = `${width}px`
      plate.style.height = `${height}px`
    },
    remove() {
      block.disconnect()
      corner.remove()
      element.style.setProperty('anchor-name', own)
    },
  }
}
