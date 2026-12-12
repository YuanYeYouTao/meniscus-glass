/*
 * A glass's outline: a rounded rectangle whose corners turn round (a circle's arc, as CSS's
 * border-radius draws it) or continuously (iOS's glass: Material.corner). Its distance field and
 * normal (the lens's rim and coverage: lens.ts, fuse.ts), how far its corners reach along each side
 * (where the lens's map may be cut and stretched) and the path the element is drawn to
 * (`border-shape`: glass.ts) all come from here.
 *
 * A continuous corner (read off iOS 27.2's glass at 3x, scripts/native-ab: its capsules, its
 * rounded rectangles and the plain fill of a button of the same shape, to 0.15 device pixels) is a
 * circle's arc for its middle 90° (to 45° each side of the diagonal), then a shoulder that
 * straightens slowly: along a side it bends from `reach` radii from the corner's side, where the
 * arc's ends 1 radius in. Measured from the corner's sides, in radii, u along the side and v in
 * from it, the shoulder is v = f(u) from the 45° point (1 − 1/√2 both ways) to (`reach`, 0), its
 * curvature f'' straight between the points below and level (f = f' = 0) at `reach`: at 45° it
 * joins the arc in place, slope and curvature. A side as long as the corner's radius only (a
 * capsule's end, a circle) has the arc's half instead, and a side between the two a share of the
 * way from the one to the other, (h/R − 1)/(reach − 1) for a half side h: its straight part, if
 * any, starts where the shoulder ends.
 */
import type { Material } from './material.js'

export type Corner = 'round' | 'continuous'

const diagonal = 1 - Math.SQRT1_2
/** How far from its corner's side a continuous corner bends a side (radii). */
export const reach = 1.52866483
const knots = [diagonal, 0.4, 0.53, 0.65, 0.78, 0.91, 1.04, 1.18, 1.28, 1.4, 1.48, 1.52, reach]
const curving = [
  2.8284271247, 1.9839933091, 1.8085660734, 1.1482457906, 0.8482005702, 0.4733730581, 0.3164771692,
  0.054177228, 0.0244569686, 0.0222479164, 0.0953080784, 0.4953770905, 0,
]

type Point = readonly [number, number]
/** A cubic Bézier: its four points. */
type Piece = readonly [Point, Point, Point, Point]

// The shoulder's height and slope at each point, integrated back from `reach`.
const shoulder = (() => {
  const last = knots.length - 1,
    height = Array<number>(knots.length).fill(0),
    slope = Array<number>(knots.length).fill(0)
  for (let k = last - 1; k >= 0; k--) {
    const d = knots[k]! - knots[k + 1]!,
      m = (curving[k + 1]! - curving[k]!) / (knots[k + 1]! - knots[k]!)
    slope[k] = slope[k + 1]! + curving[k + 1]! * d + (m * d * d) / 2
    height[k] =
      height[k + 1]! + slope[k + 1]! * d + (curving[k + 1]! * d * d) / 2 + (m * d * d * d) / 6
  }
  return { height, slope }
})()
// The arc's half at as many points, spread over its 45° as the shoulder's are over its own.
const arc = knots.map((u) => {
  const at = diagonal + ((u - diagonal) * (1 - diagonal)) / (reach - diagonal),
    rise = Math.sqrt(1 - (1 - at) ** 2)
  return { u: at, v: 1 - rise, slope: -(1 - at) / rise }
})
// A half corner as cubics from its 45° point to its side, each piece's v cubic in u (Hermite).
const half = (u: readonly number[], v: readonly number[], slope: readonly number[]): Piece[] =>
  u.slice(1).map((end, k) => {
    const start = u[k]!,
      third = (end - start) / 3
    return [
      [start, v[k]!],
      [start + third, v[k]! + slope[k]! * third],
      [end - third, v[k + 1]! - slope[k + 1]! * third],
      [end, v[k + 1]!],
    ]
  })
const shoulderHalf = half(knots, shoulder.height, shoulder.slope),
  arcHalf = half(
    arc.map((point) => point.u),
    arc.map((point) => point.v),
    arc.map((point) => point.slope),
  )
const mix = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
]
/** A half corner `share` of the way from the arc's to the shoulder (0 to 1). */
const halfAt = (share: number) =>
  arcHalf.map(
    (piece, k) =>
      piece.map((point, n) => mix(point, shoulderHalf[k]![n]!, share)) as unknown as Piece,
  )

export interface Outline {
  /** A rounded rectangle's own (border-radius draws it as it is). */
  round: boolean
  /** How far in from each end, across and down (pt), its corners bend its sides. */
  bends: readonly [number, number]
  /**
   * At (x, y) from its middle (pt): how far outside it the point lies (negative within) and its
   * outward normal there. Read exactly no further than `inside` within it and `outside` past it;
   * further, the round corner's as large (a continuous corner lies within it, no more than a
   * fiftieth of its radius in), which is cheaper.
   */
  field(x: number, y: number, inside?: number, outside?: number): readonly [number, number, number]
  /**
   * Its path over its box, from the box's top left (pt), for `border-shape`; none for a round one,
   * which border-radius draws.
   */
  path: () => string | undefined
}

const roundField =
  (hx: number, hy: number, radius: number) =>
  (x: number, y: number): readonly [number, number, number] => {
    const qx = Math.abs(x) - hx + radius,
      qy = Math.abs(y) - hy + radius
    if (qx > 0 && qy > 0) {
      const length = Math.sqrt(qx * qx + qy * qy)
      return [length - radius, (Math.sign(x) * qx) / length, (Math.sign(y) * qy) / length]
    }
    return qx > qy ? [qx - radius, Math.sign(x), 0] : [qy - radius, 0, Math.sign(y)]
  }

const outlines = new Map<string, Outline>(),
  keptOutlines = 256
// Points along each cubic where the distance is read: a chord of a corner 100pt across then lies
// within a hundredth of a device pixel of its curve.
const steps = 8

/**
 * The outline of a glass `width` by `height` with corners of `radius` (no more than half its
 * short side), its corners turning as `corner` says.
 */
export function outline(width: number, height: number, radius: number, corner: Corner): Outline {
  const key = `${corner}/${width}/${height}/${radius}`
  const made = outlines.get(key) ?? makeOutline(width / 2, height / 2, radius, corner)
  // Most recently used last: the least recently used leaves first.
  outlines.delete(key)
  outlines.set(key, made)
  if (outlines.size > keptOutlines) outlines.delete(outlines.keys().next().value!)
  return made
}

function makeOutline(hx: number, hy: number, radius: number, corner: Corner): Outline {
  const r = Math.min(radius, hx, hy),
    share = (h: number) => (r > 0 ? Math.max(0, Math.min(1, (h / r - 1) / (reach - 1))) : 0),
    across = share(hx),
    down = share(hy)
  if (corner === 'round' || r <= 0 || (!across && !down))
    return {
      round: true,
      bends: [r, r],
      field: roundField(hx, hy, r),
      path: () => undefined,
    }
  // One corner, the quarter at +x +y, its sides measured from the middle: from its top's straight
  // part (along the side y = hy) to its side's (x = hx). The top's half bends as far as hx allows,
  // the side's as hy does; read in from the corner's sides, (u, v) lies at (hx − u·r, hy − v·r).
  const top = halfAt(across),
    side = halfAt(down)
  // A side with no straight stretch ends on its middle line: held there, not a rounding past it.
  const place = ([u, v]: Point): Point => [Math.max(0, hx - u * r), Math.max(0, hy - v * r)]
  const pieces: Piece[] = [
    ...top
      .slice()
      .reverse()
      .map((piece) => piece.map(place).reverse() as unknown as Piece),
    ...side.map((piece) => piece.map(([u, v]) => place([v, u])) as unknown as Piece),
  ]
  const bends = [Math.min(hx, top.at(-1)![3][0] * r), Math.min(hy, side.at(-1)![3][0] * r)] as const
  /*
   * Where the distance is read: the top's straight part, each cubic `steps` chords, the side's
   * straight part; each run of points one chunk, with the circle that holds it (no point of it
   * lies nearer than its centre's distance less its radius). A point's outward normal is the
   * curve's own there, straight between two.
   */
  const xs: number[] = [0, hx - bends[0]],
    ys: number[] = [hy, hy],
    nxs: number[] = [0, 0],
    nys: number[] = [1, 1],
    chunks: number[] = [0, 1]
  for (const piece of pieces) {
    for (let k = 1; k <= steps; k++) {
      const t = k / steps,
        s = 1 - t,
        [p0, p1, p2, p3] = piece
      xs.push(s * s * s * p0[0] + 3 * s * s * t * p1[0] + 3 * s * t * t * p2[0] + t * t * t * p3[0])
      ys.push(s * s * s * p0[1] + 3 * s * s * t * p1[1] + 3 * s * t * t * p2[1] + t * t * t * p3[1])
      const dx = s * s * (p1[0] - p0[0]) + 2 * s * t * (p2[0] - p1[0]) + t * t * (p3[0] - p2[0]),
        dy = s * s * (p1[1] - p0[1]) + 2 * s * t * (p2[1] - p1[1]) + t * t * (p3[1] - p2[1]),
        length = Math.hypot(dx, dy)
      nxs.push(-dy / length)
      nys.push(dx / length)
    }
    chunks.push(xs.length - 1)
  }
  xs.push(hx)
  ys.push(0)
  nxs.push(1)
  nys.push(0)
  chunks.push(xs.length - 1)
  // The first segment of each chunk starts at the chunk's first point. Read for each point a lens
  // paints, so kept flat and read without allocating.
  const count = chunks.length - 1,
    firsts = new Int32Array(count),
    lasts = new Int32Array(count),
    centresX = new Float64Array(count),
    centresY = new Float64Array(count),
    reaches = new Float64Array(count)
  for (let c = 0; c < count; c++) {
    const first = chunks[c]!,
      last = chunks[c + 1]!
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity
    for (let k = first; k <= last; k++) {
      minX = Math.min(minX, xs[k]!)
      maxX = Math.max(maxX, xs[k]!)
      minY = Math.min(minY, ys[k]!)
      maxY = Math.max(maxY, ys[k]!)
    }
    const cx = (minX + maxX) / 2,
      cy = (minY + maxY) / 2
    let reachOf = 0
    for (let k = first; k <= last; k++)
      reachOf = Math.max(reachOf, Math.hypot(xs[k]! - cx, ys[k]! - cy))
    firsts[c] = first
    lasts[c] = last
    centresX[c] = cx
    centresY[c] = cy
    reaches[c] = reachOf
  }
  // The nearest segment yet (its square distance, its index, how far along it), and each chunk's
  // least distance from the point read now: written afresh for each point.
  let best = Infinity,
    at = 0,
    along = 0
  const bounds = new Float64Array(count)
  // The nearest of a chunk's segments to (px, py), if nearer than the nearest yet; of two as near,
  // the first, whichever chunk is read first.
  const read = (c: number, px: number, py: number) => {
    for (let k = firsts[c]!; k < lasts[c]!; k++) {
      const ax = xs[k]!,
        ay = ys[k]!,
        ex = xs[k + 1]! - ax,
        ey = ys[k + 1]! - ay,
        length = ex * ex + ey * ey
      // A straight part of no length (a side all corner) is its neighbour's end.
      if (!length) continue
      const t = Math.max(0, Math.min(1, ((px - ax) * ex + (py - ay) * ey) / length)),
        dx = px - ax - t * ex,
        dy = py - ay - t * ey,
        d = dx * dx + dy * dy
      if (d < best || (d === best && k < at)) {
        best = d
        at = k
        along = t
      }
    }
  }
  const round = roundField(hx, hy, r),
    gap = 0.02 * r
  const field = (
    x: number,
    y: number,
    inside = Infinity,
    outside = Infinity,
  ): readonly [number, number, number] => {
    const near = round(x, y)
    if (near[0] < -(inside + gap) || near[0] > outside) return near
    const px = Math.abs(x),
      py = Math.abs(y)
    // The chunk whose circle lies nearest is read first; then each other that may hold a segment
    // as near as the nearest yet.
    let first = 0
    for (let c = 0; c < count; c++) {
      const dx = px - centresX[c]!,
        dy = py - centresY[c]!
      bounds[c] = Math.sqrt(dx * dx + dy * dy) - reaches[c]!
      if (bounds[c]! < bounds[first]!) first = c
    }
    best = Infinity
    at = 0
    along = 0
    read(first, px, py)
    for (let c = 0; c < count; c++) {
      const bound = bounds[c]!
      if (c !== first && !(bound > 0 && bound * bound > best)) read(c, px, py)
    }
    const ex = xs[at + 1]! - xs[at]!,
      ey = ys[at + 1]! - ys[at]!,
      // Outside where the point lies to the left of the run, as it goes from the top to the side.
      past = ex * (py - ys[at]!) - ey * (px - xs[at]!) > 0
    let nx = nxs[at]! + (nxs[at + 1]! - nxs[at]!) * along,
      ny = nys[at]! + (nys[at + 1]! - nys[at]!) * along
    const length = Math.hypot(nx, ny)
    nx /= length
    ny /= length
    const distance = Math.sqrt(best)
    return [past ? distance : -distance, Math.sign(x) * nx, Math.sign(y) * ny]
  }
  return {
    round: false,
    bends,
    field,
    path: () => continuousPath(hx, hy, pieces),
  }
}

const number = (value: number) => String(+value.toFixed(4))
// Clockwise from the top's left end: each corner the quarter's own, turned to its place.
function continuousPath(hx: number, hy: number, pieces: readonly Piece[]) {
  const reversed = pieces
    .slice()
    .reverse()
    .map((piece) => piece.slice().reverse() as unknown as Piece)
  const corners = [
    { sx: 1, sy: -1, run: pieces },
    { sx: 1, sy: 1, run: reversed },
    { sx: -1, sy: 1, run: pieces },
    { sx: -1, sy: -1, run: reversed },
  ]
  const at = ([x, y]: Point, sx: number, sy: number) =>
    `${number(hx + sx * x)} ${number(hy + sy * y)}`
  return (
    corners
      .map(
        ({ sx, sy, run }, k) =>
          `${k ? 'L' : 'M'} ${at(run[0]![0], sx, sy)} ` +
          run
            .map(
              (piece) =>
                `C ${piece
                  .slice(1)
                  .map((point) => at(point, sx, sy))
                  .join(' ')}`,
            )
            .join(' '),
      )
      .join(' ') + ' Z'
  )
}
/** Whether the browser draws an element to a path of its own (`border-shape`). */
let shapes: boolean | undefined
export const drawsShapes = () =>
  (shapes ??= typeof CSS !== 'undefined' && CSS.supports('border-shape', 'path("M 0 0 H 1 V 1 Z")'))

/** How a material's glass turns its corners, where the browser can draw the element so. */
export const cornerOf = (material: Material): Corner =>
  material.corner === 'continuous' && drawsShapes() ? 'continuous' : 'round'
