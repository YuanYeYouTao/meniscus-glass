/*
 * A material is the glass as data: how much its backdrop is blurred, how its lens bends it, the
 * tone it gives it, how its rim is lit, whether its colours part, and what is drawn outside its
 * shape. The engine (lens.ts, fuse.ts, chain.ts) reads only this; a new kind of glass is a new
 * entry (materials.ts), not new code. Lengths are in pt (CSS px), levels 8-bit sRGB, and angles
 * on screen: θ is the outward normal's angle, 0° right, 90° down, 180° left, 270° up.
 */

/** A value that differs by theme, or one for both. */
export type Themed<T> = T | { light: T; dark: T }
export const themed = <T extends object>(value: Themed<T>, theme: 'light' | 'dark'): T =>
  'dark' in value ? value[theme] : value

/**
 * How far a pixel at depth d samples further in, along the inward normal (pt):
 *   exp:    D = amplitude·(e^(−d/decay) − e^(−width/decay)) for d < width;
 *   power:  D = amplitude·(1 − d/width)^power for d < width;
 *   corner: the same, its width a share of the corner's radius (no less than `least`) and its
 *           amplitude `pull` times that width;
 *   middle: D = φ·(m − d), m half the glass's short side and no more than `most`: a pixel shows
 *           what lies φ of the way from it to the middle, φ = share·(e^(−d/decay) −
 *           e^(−width/decay)) / (1 − e^(−width/decay)) for d < width (`share` at the edge).
 */
export type Profile =
  | { law: 'exp'; amplitude: number; decay: number; width: number }
  | { law: 'power'; amplitude: number; width: number; power: number }
  | { law: 'corner'; share: number; least: number; pull: number; power: number }
  | { law: 'middle'; share: number; decay: number; width: number; most: number }
  /**
   * D by depth, between points. With `middle`, on glass whose middle lies short of the last point
   * the bend past that depth falls away to nothing at the middle instead (as it does at the last
   * point on glass that deep), so that nothing jumps where the normal turns over.
   */
  | { law: 'points'; points: Points; middle?: number }
  | { law: 'sized'; points: Points; full: number; narrow: number }

/**
 * The exponential lens every iOS glass measured shares in shape, its scale `decay` alone telling
 * one from another: amplitude 7.92 and width 2.91 times the decay.
 */
export const normalized = (decay: number): Profile => exponential(7.92 * decay, decay, 2.91 * decay)
/** The exponential lens: D = amplitude·(e^(−d/decay) − e^(−width/decay)) for d < width. */
export const exponential = (amplitude: number, decay: number, width: number): Profile => ({
  law: 'exp',
  amplitude,
  decay,
  width,
})

/**
 * D(d) for a corner `radius` on glass `half` its short side across, how deep the profile reaches
 * and the most it bends either way (a map's scale). `points` is a bend read off pixels a depth at
 * a time: (d, D), straight between them, the first D up to the first d, none past the last; no
 * points, no bend.
 */
export function profile(law: Profile): {
  bend: (d: number, radius: number, half: number) => number
  reach: (radius: number, half: number) => number
  most: (radius: number, half: number) => number
} {
  if (law.law === 'points')
    return {
      bend: (d: number, _radius: number, half: number) => {
        if (!law.points.length) return 0
        const depth = Math.max(0, d),
          bent = radial(law.points, depth),
          last = law.points.at(-1)![0],
          // On glass too thin to hold the depth it is given, from half way to its middle instead.
          from = law.middle === undefined ? undefined : Math.min(law.middle, half / 2)
        if (from === undefined || half > last) return bent
        if (depth >= half) return 0
        if (depth <= from) return bent
        return (bent * (half - depth) * (last - from)) / ((half - from) * (last - depth))
      },
      reach: () => law.points.at(-1)?.[0] ?? 0,
      most: () => law.points.reduce((most, [, bend]) => Math.max(most, Math.abs(bend)), 0),
    }
  if (law.law === 'sized') {
    // The points' depths pressed together under `narrow`, their bends scaled by the short side.
    const squeeze = (half: number) => Math.max(1, law.narrow / half),
      bend = (d: number, _radius: number, half: number) =>
        half > 0 && law.points.length
          ? (Math.min(half, law.full) / law.full) *
            radial(law.points, Math.max(0, d) * squeeze(half))
          : 0
    return {
      bend,
      reach: (_radius: number, half: number) =>
        half > 0 ? (law.points.at(-1)?.[0] ?? 0) / squeeze(half) : 0,
      // The most its points say, wherever among them: they may peak within.
      most: (_radius: number, half: number) =>
        half > 0
          ? (Math.min(half, law.full) / law.full) *
            law.points.reduce((most, [, bent]) => Math.max(most, Math.abs(bent)), 0)
          : 0,
    }
  }
  if (law.law === 'exp') {
    const bend = (d: number) =>
      d >= law.width
        ? 0
        : law.amplitude * (Math.exp(-Math.max(0, d) / law.decay) - Math.exp(-law.width / law.decay))
    return { bend, reach: () => law.width, most: () => bend(0) }
  }
  if (law.law === 'middle') {
    const floor = Math.exp(-law.width / law.decay)
    // Outside the edge (an antialiased pixel's centre) as at it: never past D(0).
    const bend = (d: number, _radius: number, half: number) => {
      const depth = Math.max(0, d)
      return depth >= law.width
        ? 0
        : ((law.share * (Math.exp(-depth / law.decay) - floor)) / (1 - floor)) *
            Math.max(0, Math.min(half, law.most) - depth)
    }
    return {
      bend,
      reach: (_radius: number, half: number) => Math.min(law.width, half),
      most: (radius: number, half: number) => bend(0, radius, half),
    }
  }
  const width = (radius: number) =>
    law.law === 'corner' ? Math.max(law.least, law.share * radius) : law.width
  const bend = (d: number, radius: number) => {
    const w = width(radius),
      t = Math.max(0, d) / w
    return t >= 1 ? 0 : (law.law === 'corner' ? law.pull * w : law.amplitude) * (1 - t) ** law.power
  }
  return { bend, reach: width, most: (radius: number) => bend(0, radius) }
}

export interface Bend {
  profile: Profile
  /** Near a corner the bend follows the normal of a rounder shape, its corner this many times as large. */
  turn: number
  /**
   * Near a corner the bend follows the normal of a round corner `extent` times as large (no
   * larger than half the short side), as `turn` does, and reads its depth off a squarer one as
   * large, R′ − (qx^n + qy^n)^(1/n) in the `power` norm: deeper into a corner the depth grows
   * slower than off the round one. Where the short side leaves the corner less room than
   * `extent`, n falls toward 2 with it (a capsule's end and a circle are round). In place of
   * `turn`, on a glass alone and on each member of fused glass (fuse.ts), blended where they join.
   */
  corner?: { extent: number; power: number }
  /**
   * The face shows the backdrop scaled by this about its middle: below 1 smaller (a held lens,
   * 0.81), above 1 larger. Smaller, it shows what lies beyond the element's own box, which the
   * element's backdrop filter does not see: such a glass is laid on a plate larger than the
   * element (glass.ts), and the element must be positioned.
   */
  magnification?: number
}

/**
 * The tone: each channel C becomes T(Y) + g·(C − Y), Y the luminance (Rec. 709 weights on the
 * encoded values), T a polynomial in Y (levels to levels): curve[0] + curve[1]·Y + curve[2]·Y² …
 */
export interface Tone {
  curve: readonly number[]
  gain: number
  /**
   * T where the system's Clear ↔ Tinted slider (macOS) is fully tinted: past its middle (0.49)
   * the tone moves toward it.
   */
  tinted?: readonly number[]
}
// Summed term by term in the order written, so that a curve reads exactly as it would by hand.
const polynomial = (curve: readonly number[], y: number) =>
  curve.reduce((sum, c, power) => {
    let term = c
    for (let k = 0; k < power; k++) term *= y
    return sum + term
  }, 0)
const middle = 0.49
/** T(Y) for the slider's place. */
export function toneCurve(tone: Tone, tint: number) {
  const tinted = tone.tinted
  if (!tinted) return (y: number) => polynomial(tone.curve, y)
  const toward = Math.min(1, Math.max(0, (tint - middle) / (1 - middle)))
  return (y: number) => (1 - toward) * polynomial(tone.curve, y) + toward * polynomial(tinted, y)
}

/** Points (x, value), read straight between them. */
export type Points = readonly (readonly [number, number])[]
/** A law of depth: the first value up to the first point, nothing past the last. */
export function radial(points: Points, d: number) {
  if (d <= points[0]![0]) return points[0]![1]
  for (let k = 1; k < points.length; k++)
    if (d <= points[k]![0]) {
      const [d0, v0] = points[k - 1]!,
        [d1, v1] = points[k]!
      return v0 + ((v1 - v0) * (d - d0)) / (d1 - d0)
    }
  return 0
}
/** A law of angle (points in degrees, 0–360), around the circle. */
export function angular(points: Points, theta: number) {
  const t = ((theta % 360) + 360) % 360,
    after = points.findIndex(([angle]) => angle > t),
    [a0, v0] = points.at(after === -1 ? -1 : (after - 1 + points.length) % points.length)!,
    [a1, v1] = points[after === -1 ? 0 : after]!
  const span = (((a1 - a0) % 360) + 360) % 360 || 360
  return v0 + ((v1 - v0) * ((((t - a0) % 360) + 360) % 360)) / span
}
/** A law of angle sampled from a function every `step` degrees. */
export const sampled = (law: (theta: number) => number, step = 2.5): Points =>
  Array.from({ length: 360 / step }, (_, k) => [k * step, law(k * step)] as const)

/**
 * A rim stated as a table (the macOS Dock's, dock.ts): what the tone gives is mixed toward black
 * by a share and levels are added, out = (1 − mix)·toned + add, alike on red, green and blue.
 * `rows` run evenly from the vertical (top and bottom) to 90° (a side), the same in all four
 * quadrants unless `below` gives the bottom half its own; each holds [mix, add] at `depths` (pt):
 * the first through the band at the edge, then straight between, fading to nothing at `fade`. A
 * white mix of a is [a, 255·a].
 */
export interface RimTable {
  rows: readonly (readonly (readonly [number, number])[])[]
  depths: readonly number[]
  fade: number
  /** The bottom half's rows, at the same depths, where it is lit otherwise than the top. */
  below?: readonly (readonly (readonly [number, number])[])[]
}
/**
 * Lines `width` pt wide just outside a shape (`Outside`): along its top and bottom black at
 * `crest`, down its sides at `sides`.
 */
export const lines = (width: number, crest: number, sides: number) => [
  ...(crest ? [-1, 1].map((y) => ({ x: 0, y: y * width, opacity: crest })) : []),
  ...[-1, 1].map((x) => ({ x: x * width, y: 0, opacity: sides })),
]

/**
 * A table rim the same all round, read off an edge a device pixel at a time (`pixel` pt each, the
 * outermost first, [mix, add] each): the outermost held through its pixel (drawn `width: 'pixel'`),
 * each other at its pixel's centre, gone by the far edge of the last.
 */
export const ring = (entries: readonly (readonly [number, number])[], pixel: number): RimTable => {
  const [first, ...rest] = entries
  return {
    depths: [pixel, ...rest.flatMap((_, k) => [...(k ? [] : [pixel]), (k + 1.5) * pixel])],
    fade: entries.length * pixel,
    rows: Array.from({ length: 7 }, () => [first!, ...rest.slice(0, 1), ...rest]),
  }
}
type Entries = readonly (readonly [number, number])[]
/**
 * A rim one way along its top and bottom (`crest`) and another down its sides (`flank`), each read
 * a device pixel (`pixel` pt) at a time as `ring` reads it: the one giving way to the other through
 * a corner as cos⁴ and sin⁴ of the angle from the vertical, or, `shared`, as those two's shares of
 * their sum (a line both draw keeps its depth through the corner).
 */
export const turning = (
  crest: Entries,
  flank: Entries,
  pixel: number,
  shared = false,
): RimTable => {
  const pad = (entries: Entries) =>
    Array.from(
      { length: Math.max(crest.length, flank.length) },
      (_, k) => entries[k] ?? ([0, 0] as const),
    )
  const top = ring(pad(crest), pixel),
    side = ring(pad(flank), pixel)
  return {
    ...top,
    rows: top.rows.map((row, k) => {
      const angle = (15 * k * Math.PI) / 180,
        whole = shared ? Math.cos(angle) ** 4 + Math.sin(angle) ** 4 : 1,
        c = Math.cos(angle) ** 4 / whole,
        s = Math.sin(angle) ** 4 / whole
      return row.map(
        ([mix, add], n) =>
          [c * mix + s * side.rows[k]![n]![0], c * add + s * side.rows[k]![n]![1]] as const,
      )
    }),
  }
}
/** The table's mix and added levels at an angle from the vertical (radians) and a depth (pt), for a
 * band `band` pt wide and the rest pressed to `tail` of its depth; `down`, in its bottom half. */
export function tableRim(
  table: RimTable,
  angle: number,
  depth: number,
  band = 1,
  tail = 1,
  down = false,
) {
  const rows = (down && table.below) || table.rows,
    last = rows.length - 1,
    row = Math.min(last, Math.max(0, (angle * 180) / Math.PI / (90 / last)))
  const at = (column: number) => {
    const low = Math.floor(row),
      high = Math.min(last, low + 1),
      t = row - low
    return [0, 1].map((k) => rows[low]![column]![k]! * (1 - t) + rows[high]![column]![k]! * t) as [
      number,
      number,
    ]
  }
  if (depth < band) return { mix: at(0)[0], add: at(0)[1] }
  const d = table.depths[0]! + (depth - band) / tail
  if (d >= table.fade) return { mix: 0, add: 0 }
  let low = 0
  while (low < table.depths.length - 1 && d >= table.depths[low + 1]!) low++
  const next = low < table.depths.length - 1 ? table.depths[low + 1]! : table.fade,
    t = (d - table.depths[low]!) / (next - table.depths[low]!)
  const start = at(low),
    end = low < table.depths.length - 1 ? at(low + 1) : ([0, 0] as [number, number])
  return { mix: start[0] + (end[0] - start[0]) * t, add: start[1] + (end[1] - start[1]) * t }
}

/**
 * A table rim's light near the middle of a capsule's top and bottom, finer than its rows (15°
 * apart) can say it: levels added at the normal's angle from the vertical (`angles`, degrees) and
 * the depth in (`depths`, device pixels at 3x), along the top (`rows[0]`) and the bottom
 * (`rows[1]`), each a row per angle of a level per depth.
 */
export interface RimCrest {
  angles: readonly number[]
  depths: readonly number[]
  rows: readonly [readonly (readonly number[])[], readonly (readonly number[])[]]
}
/**
 * A crest's levels at an angle from the vertical (degrees) and a depth (device pixels at 3x), in
 * its bottom half if `down`; and how much of the table's light they stand for there (0 to 1): all
 * of it to 8° from the vertical, none past 12° (its last angle), none less than 0.24 device pixels
 * in (a pixel mostly outside), all from 0.34, and none again past 3.5 (its last depth) from 3.
 */
export function crestRim(crest: RimCrest, angle: number, depth: number, down: boolean) {
  const share = (x: number) => Math.min(1, Math.max(0, x)),
    taken = share((12 - angle) / 4) * share((depth - 0.24) / 0.1) * share((3.5 - depth) / 0.5)
  if (!taken) return { add: 0, taken }
  // The cell of an axis a value lies in (its two ends) and how far across it, held at its ends;
  // an axis of one point is one cell, the same all across.
  const cell = (axis: readonly number[], x: number) => {
    let low = 0
    while (low < axis.length - 2 && axis[low + 1]! <= x) low++
    const high = Math.min(axis.length - 1, low + 1)
    return [
      low,
      high,
      high > low ? share((x - axis[low]!) / (axis[high]! - axis[low]!)) : 0,
    ] as const
  }
  const [i, i2, u] = cell(crest.angles, angle),
    [j, j2, v] = cell(crest.depths, depth),
    rows = crest.rows[down ? 1 : 0],
    at = (k: number) => rows[k]![j]! + (rows[k]![j2]! - rows[k]![j]!) * v
  return { add: at(i) + (at(i2) - at(i)) * u, taken }
}

/**
 * The rim:
 *   table: mixed and lifted by a table (above), its first entry held through a point ('dock', as
 *     the Dock's was measured) or one device pixel ('pixel', as the Mac's other glass was), the
 *     rest as stated; or one device pixel and the rest pressed by the glass's size ('thin',
 *     lens.ts); drawn only on glass whose short side is `upTo` pt or less;
 *   add: k·f(θ)·r(d) levels added, alike on red, green and blue;
 *   lift: a·f(θ)·r(d)·(255 − Y) added alike on red, green and blue, Y the luminance of what the
 *     tone gives: brighter where there is room, keeping the colour.
 * For add and lift, `amount` is k or a, `angular` f (points in degrees) as written for the light
 * at `light`° (Glass.setLight turns it), `radial` r (points in pt; a negative stretch draws a
 * darker line, which only `add` can).
 */
export type Rim =
  | {
      mode: 'table'
      table: Themed<RimTable>
      width: 'dock' | 'pixel' | 'thin'
      upTo?: number
      /**
       * A rim of light: the table's first number is then no mix toward black but g (0 to 1), and
       * each of red, green and blue gains levels·g·min(1 + C/rise, (255 − C)/room), C what the
       * tone gives it: a little more over a lighter colour, then less as its room runs out, white
       * where it is strongest over a grey or a light colour, a colour kept a colour (Clear
       * glass's, as iOS draws it). A plain number is the earlier law, glow·g·C·(255 − C)/255. The
       * second number is added after it as ever.
       */
      glow?: number | { levels: number; rise: number; room: number }
      /**
       * The added levels weighed on red, green and blue (each 1 if not given): a line lit in a
       * colour, its parts mixed toward black alike.
       */
      colour?: readonly [number, number, number]
      /**
       * Its light near the middle of the top and bottom (RimCrest), where it is drawn as it was
       * read: on a capsule lying across, its corners continuous, on a screen of 3 device pixels
       * to the point (lens.ts). Elsewhere the table's light stands.
       */
      crest?: Themed<RimCrest>
    }
  | {
      mode: 'add' | 'lift'
      amount: number
      light: number
      angular: Points
      radial: Points
    }

/**
 * What is drawn outside the shape, where a backdrop filter cannot reach (its picture ends at the
 * element's box): a hairline one device pixel wide (`--line`), black at this opacity; lines where
 * copies of the shape moved `x` and `y` pt peek out, black at their opacity (moved up and down, a
 * line along the top and the bottom that thins to nothing at the sides; moved left and right, one
 * down the sides); and a shadow
 * `y` pt below, grown by `spread` pt (shrunk where negative), as a box-shadow (css/glass.css
 * `--glass-outside`).
 */
export interface Outside {
  hairline?: number
  lines?: readonly { x: number; y: number; opacity: number }[]
  shadow?: { y: number; blur: number; spread?: number; opacity: number }
}

export interface Material {
  /**
   * The backdrop's blur σ (pt); or σ = min(most, share × the short side), to the half point; or
   * none here, leaving the stylesheet's (`--glass-blur`, the Dock's 2pt).
   */
  blur?: number | { share: number; most: number }
  /**
   * The share of the backdrop shown sharp through the blur (0 to 1): what the glass shows is
   * `sharp` of the backdrop as it is and the rest of it blurred, a fine line kept fine over its
   * own soft copy (Clear glass's, as iOS draws it). The blur is then the filter's own (chain.ts)
   * and must be a number: with a blur by the glass's size, `sharp` does nothing.
   */
  sharp?: number
  /**
   * With `sharp`: softer the deeper in (Clear glass's, as iOS draws it). `blur` is then the edge's
   * and this the blur σ (pt) mixed into it by depth, evenly from none at the edge to `share` of the
   * whole (1 unless given) half the glass's short side in and beyond. A browser's blur comes in
   * steps, and a share of the next step stands for a blur between two. A group's glass and one with
   * a scaled face (`magnification`) keep the edge's blur throughout.
   */
  deep?: { blur: number; share?: number }
  bend?: Bend
  tone?: Themed<Tone>
  rim?: Rim
  /**
   * Blue and red sample this much further in than green (pt; negative, less far), apart from the
   * bend: three displacement passes, paid for only here.
   */
  dispersion?: { red: Profile; blue: Profile }
  outside?: Themed<Outside>
  /** Light catches the rim where the pointer is near (rim-light.ts). */
  pointerLight?: boolean
  /**
   * How its corners turn (outline.ts): a circle's arc, as the element's border-radius draws it, or
   * `continuous` (iOS's glass), its sides bending in from further along them. A continuous corner
   * shapes the glass's lens and rim and the element itself (`border-shape`, which draws its
   * background, its shadows and its focus ring to that outline: glass.ts), where the browser can
   * draw it so; elsewhere, and on a glass that grows from a press or shows past its own box, the
   * arc.
   */
  corner?: 'continuous'
}

/**
 * The material passing none of its backdrop's colour: each appearance's tone with its gain 0, so
 * the glass is the grey its backdrop's luminance gives (none given: that luminance itself).
 */
export function colourless(material: Material): Material {
  const grey = (tone: Tone): Tone => ({ ...tone, gain: 0 }),
    tone = material.tone ?? { curve: [0, 1], gain: 1 }
  return {
    ...material,
    tone: 'dark' in tone ? { light: grey(tone.light), dark: grey(tone.dark) } : grey(tone),
  }
}

/** The stylesheet's blur σ (pt) for glass of this short side, or none to leave its own. */
export function blurOf(material: Material, short: number) {
  const blur = material.blur
  // A backdrop kept partly sharp is blurred by the filter, which needs it as it is.
  if (material.sharp !== undefined && typeof blur === 'number') return 0
  if (blur === undefined || typeof blur === 'number') return blur
  return Math.round(2 * Math.min(blur.most, blur.share * short)) / 2
}

/** Whether the rim is drawn on glass this size. */
export const rimDrawn = (material: Material, width: number, height: number) =>
  !!material.rim &&
  (material.rim.mode !== 'table' || Math.min(width, height) <= (material.rim.upTo ?? Infinity))

/**
 * The box-shadow for what is drawn outside the shape; on a control that turns to glass as it is
 * pressed (`held`), as strong as its pressure (`--glass-pressure`). Its lines are copies of the
 * shape moved aside, and a copy whose edge runs within a pixel of the shape's own along a long,
 * shallow stretch (a continuous corner's shoulder: outline.ts) darkens it there, its coverage and
 * the shape's taken twice: `drawn` (a device pixel, pt) draws each copy that much smaller and
 * moved that much further, the same on a straight side and gone where it would lie that close.
 */
export function outsideShadow(outside: Outside, held = false, drawn = 0) {
  const black = (opacity: number) =>
      `rgb(0 0 0 / ${held ? `calc(${opacity} * var(--glass-pressure, 0))` : opacity})`,
    shadows = []
  if (outside.hairline) shadows.push(`0 0 0 var(--line) ${black(outside.hairline)}`)
  for (const { x, y, opacity } of outside.lines ?? [])
    shadows.push(
      drawn
        ? `${x + Math.sign(x) * drawn}px ${y + Math.sign(y) * drawn}px 0 ${-drawn}px ${black(opacity)}`
        : `${x}px ${y}px 0 ${black(opacity)}`,
    )
  if (outside.shadow) {
    const { y, blur, spread, opacity } = outside.shadow
    shadows.push(`0 ${y}px ${blur}px ${spread ? `${spread}px ` : ''}${black(opacity)}`)
  }
  return shadows.join(', ') || 'none'
}

/** Luminance, as Apple's filter weighs the channels (Rec. 709, on the encoded values). */
export const luminance = [0.2126, 0.7152, 0.0722] as const

/*
 * The tone in a filter: Y (a colour matrix), then T(Y) − g·Y + lift as a table on it, then added to
 * g·C (dropping the lift). A table holds 0–1: the curve at the slider's place is lifted by at least
 * 100 levels, more where it falls further below, and read `scale` times as large where it then
 * rises past 255.
 */
const leastLift = 100
export function toneTable(tone: Tone | undefined, tint: number) {
  if (!tone)
    return { curve: `${leastLift / 255} ${leastLift / 255}`, gain: 1, lift: leastLift, scale: 1 }
  const at = toneCurve(tone, tint)
  let low = Infinity,
    high = -Infinity
  for (let y = 0; y < 256; y++) {
    const value = at(y) - tone.gain * y
    low = Math.min(low, value)
    high = Math.max(high, value)
  }
  const lift = Math.max(leastLift, Math.ceil(-low)),
    scale = Math.max(1, (high + lift) / 255)
  return {
    curve: Array.from({ length: 256 }, (_, i) =>
      ((at(i) - tone.gain * i + lift) / (255 * scale)).toFixed(4),
    ).join(' '),
    gain: tone.gain,
    lift,
    scale,
  }
}
