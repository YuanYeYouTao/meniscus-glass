import { dockTones, lumaMatrix } from './dock.js'
import { glassTint } from './environment.js'
import { toneTable, type Tone } from './material.js'

const NS = 'http://www.w3.org/2000/svg'

export const primitive = (name: string, attributes: Record<string, string>) => {
  const node = document.createElementNS(NS, name)
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value)
  return node
}

/** A hidden `<svg>` on the page holding `filter`. */
export function holder(filter: SVGElement) {
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('aria-hidden', 'true')
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'
  svg.append(filter)
  document.body.append(svg)
  return svg
}

/*
 * A tone (material.ts) as filter primitives reading `input`: its luminance, the tone curve less the
 * colour's gain on it (a table, lifted to lie within 0–1), added to the colour times its gain.
 * `set` gives it a tone for the slider's place; with none the colour passes as it is.
 */
export function toneNodes(input: string, prefix: string) {
  const luma = primitive('feColorMatrix', { in: input, type: 'matrix', result: `${prefix}luma` }),
    curve = primitive('feComponentTransfer', { in: `${prefix}luma`, result: `${prefix}curve` }),
    combine = primitive('feComposite', {
      in: `${prefix}curve`,
      in2: input,
      operator: 'arithmetic',
      k2: '1',
      k4: String(-toneTable(undefined, 0).lift / 255),
      result: `${prefix}toned`,
    })
  for (const name of ['feFuncR', 'feFuncG', 'feFuncB'])
    curve.append(primitive(name, { type: 'table' }))
  return {
    nodes: [luma, curve, combine],
    input(name: string) {
      luma.setAttribute('in', name)
      combine.setAttribute('in2', name)
    },
    set(tone: Tone | undefined) {
      const table = toneTable(tone, glassTint())
      luma.setAttribute('values', lumaMatrix)
      for (const func of curve.children) func.setAttribute('tableValues', table.curve)
      combine.setAttribute('k2', String(table.scale))
      combine.setAttribute('k4', String(-table.lift / 255))
      combine.setAttribute('k3', String(table.gain))
    },
  }
}

let installed = false
/**
 * Lays the page-wide filters the stylesheets name, once: the seal (`url(#meniscus-seal)`) and
 * the Dock's colour for glass with no filter of its own (`url(#meniscus-glass-tone-light)` and
 * `-dark`, css/glass.css `--glass-native`). Glass attached with `attachGlass` lays them itself.
 */
export function installGlassFilters() {
  if (installed) return
  installed = true
  /*
   * A backdrop filter draws its result over what lies beneath rather than in its place. Over a
   * solid page the two cannot be told apart; over the window's frost the blurred backdrop is
   * itself half clear, and the sharp content shows through it. A backdrop filter therefore ends
   * in this seal (`--seal`, which the host sets only while the window's frost is on):
   * whatever has any cover becomes opaque, and what is wholly clear stays clear, so the system's
   * own frost still shows where nothing is drawn. A glass filter does as much itself (chain.ts:
   * `cover`), and is not sealed again: the edge it cuts to an outline is part covered.
   */
  {
    const filter = primitive('filter', { id: 'meniscus-seal' }),
      transfer = primitive('feComponentTransfer', {})
    transfer.append(primitive('feFuncA', { type: 'linear', slope: '8' }))
    filter.append(transfer)
    holder(filter)
  }
  // The Dock's colour for glass that carries no filter of its own, one for each theme, for the
  // slider shown now.
  for (const look of ['light', 'dark'] as const) {
    const filter = primitive('filter', {
      id: `meniscus-glass-tone-${look}`,
      'color-interpolation-filters': 'sRGB',
    })
    const colour = toneNodes('SourceGraphic', '')
    // What nothing lies behind stays clear: the sums give back the backdrop's alpha.
    filter.append(
      ...colour.nodes,
      primitive('feComposite', { in: 'toned', in2: 'SourceGraphic', operator: 'in' }),
    )
    const update = () => colour.set(dockTones[look])
    update()
    new MutationObserver(update).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-glass-tint'],
    })
    holder(filter)
  }
}
