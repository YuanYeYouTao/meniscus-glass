import { mapValues } from './display.js'
import {
  crestRim,
  profile,
  radial,
  rimDrawn,
  tableRim,
  themed,
  type Material,
  type Rim,
  type RimCrest,
  type RimTable,
} from './material.js'
import { cornerOf, outline, type Corner } from './outline.js'

/*
 * The lens (material.ts: Bend): the bend always samples from further inside, along the inward
 * normal: a pixel at depth d shows what lies D(d) deeper, up to the band's width, so the band shows
 * the strip just inside it mirrored and pressed together, as the rounded rim of real glass
 * reflects it. Near a corner the bend follows a rounder shape (the normal of a corner `turn` times
 * as large).
 *
 * A table rim's width (material.ts: Rim): its first entry held through a point (the Dock's own) or
 * one device pixel, and the rest as stated; or, thinner than the Dock's, one device pixel and the
 * tail pressed to 0.15 of its depth on a control 28pt or less across its short side, rising to
 * 0.45 at 48pt and above, so a small control's rim is a one-pixel line.
 */
export const rimWidth = (width: 'dock' | 'pixel' | 'thin', w: number, h: number) =>
  width === 'dock'
    ? { band: 1, tail: 1 }
    : {
        band: 1 / devicePixelRatio,
        tail:
          width === 'pixel'
            ? 1
            : Math.min(0.45, Math.max(0.15, 0.15 + (0.3 * (Math.min(w, h) - 28)) / 20)),
      }

export function roundedDistance(x: number, y: number, hx: number, hy: number, radius: number) {
  const qx = Math.abs(x) - hx + radius,
    qy = Math.abs(y) - hy + radius
  return (qx > 0 && qy > 0 ? Math.sqrt(qx * qx + qy * qy) : Math.max(qx, qy)) - radius
}

// Where a piece of the bend map lies along one side of the glass, in CSS pixels: `offset` from
// the start (or from the end), `length` long, or all that lies between two offsets when null.
interface Span {
  offset: number
  length: number | null
  end: boolean
}
/**
 * A squarer corner (Bend.corner) at (x, y) from the middle of a rounded rectangle `hx` by `hy`
 * half across, its corners `turned` (the larger round corner's radius): how far outside it the
 * point lies in the `norm` norm (negative within), and the round corner's outward normal there.
 * Off a side both are the side's own. A point as far from two sides takes the normal between
 * them: which side is nearer by a rounding error must not turn its bend a quarter round (a lone
 * glass and a group's member read their points from different origins).
 */
export function squarerCorner(
  x: number,
  y: number,
  hx: number,
  hy: number,
  turned: number,
  norm: number,
) {
  const qx = Math.abs(x) - hx + turned,
    qy = Math.abs(y) - hy + turned,
    most = Math.max(qx, qy)
  // Within a corner's square by more than a rounding error: nearer its centre than that, the
  // sides' own (what is left of q there is no direction).
  if (qx > 1e-9 && qy > 1e-9) {
    const length = Math.sqrt(qx * qx + qy * qy)
    return [
      // The larger of the two taken out before the power, which may be past what a number holds.
      most * ((qx / most) ** norm + (qy / most) ** norm) ** (1 / norm) - turned,
      (Math.sign(x) * qx) / length,
      (Math.sign(y) * qy) / length,
    ] as const
  }
  const even = Math.abs(qx - qy) < 1e-9,
    nx = even || qx > qy ? Math.sign(x) : 0,
    ny = even || qy > qx ? Math.sign(y) : 0,
    length = Math.hypot(nx, ny) || 1
  return [most - turned, nx / length, ny / length] as const
}

export const place = (span: Span, size: number) =>
  [
    span.end ? size - span.offset : span.offset,
    Math.max(0, span.length ?? size - 2 * span.offset),
  ] as const
/** One map, cut into pieces, and its full scale: the largest bend, twice over (a value runs ±0.5
 * of it). */
export interface LensMap {
  pieces: { href: string; x: Span; y: Span }[]
  span: number
}
export interface Lens extends LensMap {
  /** The bend across (x) and down (y) and the rim, in the main map; red's and blue's own bend in
   * theirs, where the material's colours part. */
  red?: LensMap
  blue?: LensMap
  /**
   * How far in from every side its maps bend or light anything (pt): past it, the face is the
   * neutral value and the filter passes the backdrop there as it is (chain.ts). All of it where the
   * face itself is scaled, or the maps are a group's.
   */
  band: number
  /**
   * How far past its shape, on every side, the glass shows what lies beneath (pt): a scaled face
   * reaches beyond its own box, and its maps are painted that much larger, the shape in their
   * middle (glass.ts lays such a glass on a plate this much larger). 0 for any other glass.
   */
  pad: number
  /**
   * Where the glass is (images laid as the maps' pieces are, their alpha the coverage), which its
   * filter cuts it to: a group's (its plate's) or a continuous corner's (the element's backdrop
   * filter is not cut to the path it is drawn to: outline.ts). None where the outline is round: a
   * filter that cuts covers all of the glass (coversAll), and the element's own corner cuts it.
   */
  cut?: LensMap
  /**
   * Whether its pieces are decoded. A filter laid before its images have loaded reads an empty map
   * (no bend, the rim's levels all −128) for as long as they take, which a slow machine shows as a
   * dark flash: the glass is laid once they are.
   */
  decoded: Promise<void>
}
const lenses = new Map<string, Lens>(),
  keptLenses = 64
// The rim's mix toward black where there is none, in the map's blue. A rim of light (Rim.glow)
// rests there too, its strength the rest of the way to 1: a map's middle is then the same grey
// whatever its rim, one every screen's colours hold.
export const mixRest = 0.25
// What a material's maps are painted from (here and fuse.ts), written once: its bend, its colours'
// parting and its rim but its crest. How its corners turn and its rim's crest, which may change in
// place, are each key's own (crestKey).
const keys = new WeakMap<Material, string>()
export const materialKey = (material: Material) => {
  let key = keys.get(material)
  if (key === undefined) {
    key = JSON.stringify([
      material.bend,
      material.dispersion,
      material.rim && { ...material.rim, crest: undefined },
    ])
    keys.set(material, key)
  }
  return key
}
/** A material's crest (Rim.crest) as it is now: its levels, or nothing. */
export const crestKey = (material: Material) =>
  material.rim?.mode === 'table' && material.rim.crest ? JSON.stringify(material.rim.crest) : ''
// A material with neither bend nor rim (a scrim) has no map.
const none: Lens = { pieces: [], span: 0, band: 0, pad: 0, decoded: Promise.resolve() }
// A cut that covers all of the glass (a filter that cuts, for a lens with no cut of its own:
// chain.ts): one opaque pixel laid over it whole, made and decoded once.
let all: { map: LensMap; decoded: Promise<void> } | undefined
export const coversAll = () => {
  if (!all) {
    const { map, context, image } = mapCanvas(1, 1, [255, 255, 255, 255])
    context.putImageData(image, 0, 0)
    const href = map.toDataURL(),
      whole = { offset: 0, length: null, end: false }
    all = { map: { pieces: [{ href, x: whole, y: whole }], span: 0 }, decoded: decodedAll([href]) }
  }
  return all
}

/** A map's canvas, `width` by `height` device pixels, each `fill` to begin with. */
export function mapCanvas(width: number, height: number, fill: readonly number[]) {
  const map = document.createElement('canvas')
  map.width = width
  map.height = height
  const context = map.getContext('2d')!,
    image = context.createImageData(map.width, map.height)
  new Uint32Array(image.data.buffer).fill(new Uint32Array(new Uint8ClampedArray(fill).buffer)[0]!)
  return { map, context, image }
}
type Values = ReturnType<typeof mapValues>
/** A map's pixel where nothing bends: `blue` and `alpha`, as the display is to read them. */
export const neutralOf = (values: Values, blue: number, alpha: number) => [
  ...values(0.5, 0.5, blue).map((value) => Math.round(value * 255)),
  alpha,
]
/**
 * Writes a map's pixel: its bend across and down (shares of the map's span) dithered, its blue and
 * its alpha, the three made to read as meant where the display converts them (display.ts).
 */
export const writer =
  (values: Values) =>
  (
    target: ImageData,
    col: number,
    row: number,
    dx: number,
    dy: number,
    blue: number,
    alpha: number,
  ) => {
    const k = (row * target.width + col) * 4
    const noise = (((k * 2654435761) >>> 0) / 4294967296 - 0.5) / 255
    const shown = values(0.5 - dx + noise, 0.5 - dy - noise, blue)
    target.data[k] = Math.round(shown[0] * 255)
    target.data[k + 1] = Math.round(shown[1] * 255)
    target.data[k + 2] = Math.round(shown[2] * 255)
    target.data[k + 3] = alpha
  }
/**
 * The rim at a point `depth` pt inside, the shape's own normal there (rx, ry), its outermost pixel
 * covered by `coverage`: the map's blue and alpha at the point and at its mirror images in the
 * other quadrants ((1, 1), (−1, 1), (1, −1), (−1, −1)). All four share their depth; a table rim
 * their light too (its bottom half's own, RimTable.below, where the mirror faces down), while the
 * normal's angle written for an `add` or `lift` rim is each quadrant's own. A table's `crest`
 * (Rim.crest, where lens() draws it) stands for its light near the middle of the top and bottom,
 * each half its own.
 */
export function rimShade(
  rim: Rim | undefined,
  table: RimTable | undefined,
  widths: { band: number; tail: number } | undefined,
  depth: number,
  rx: number,
  ry: number,
  coverage: number,
  crest?: RimCrest,
) {
  let blue = [mixRest, mixRest, mixRest, mixRest],
    alpha = [128, 128, 128, 128]
  if (table) {
    const angle = Math.atan2(Math.abs(rx), Math.abs(ry))
    const shade = (down: boolean) => {
      const lit = tableRim(table, angle, depth, widths!.band, widths!.tail, down)
      // A crest's depths are device pixels at 3x, the one ratio it is drawn at.
      const near = crest && crestRim(crest, (angle * 180) / Math.PI, depth * 3, down),
        add = near ? lit.add + (near.add - lit.add) * near.taken : lit.add
      return [
        mixRest +
          lit.mix * coverage * (rim?.mode === 'table' && rim.glow !== undefined ? 1 - mixRest : 1),
        Math.round(128 + add * coverage),
      ] as const
    }
    // The point's own half (ry > 0: its bottom) and its mirror's across the middle line; a
    // normal that lies level (a straight side) takes the top's rows in both, as fuse.ts does.
    const own = shade(ry > 0),
      mirror = table.below || crest ? shade(ry < 0) : own
    blue = [own[0], own[0], mirror[0], mirror[0]]
    alpha = [own[1], own[1], mirror[1], mirror[1]]
  } else if (rim && rim.mode !== 'table') {
    const angle = (sx: number, sy: number) =>
      (((((Math.atan2(sy * ry, sx * rx) * 180) / Math.PI) % 360) + 360) % 360) / 360
    blue = [angle(1, 1), angle(-1, 1), angle(1, -1), angle(-1, -1)]
    alpha = alpha.fill(Math.round(128 + 127 * radial(rim.radial, depth) * coverage))
  }
  return { blue, alpha }
}
/** Once every image is decoded. */
export const decodedAll = (hrefs: readonly string[]) =>
  Promise.all(
    hrefs.map((href) => {
      const image = new Image()
      image.src = href
      return image.decode()
    }),
  ).then(() => undefined)

/*
 * A rounded rectangle's bend and light depend only on the edge's direction and the distance to
 * it, the same all along a straight edge. So a glass is painted once as a tile just larger than
 * its corners along each side it is longer than that, and put together in the filter from the
 * tile's corners and edges over a neutral face. A new size only moves the pieces; nothing is
 * painted again. A glass whose face is scaled (Bend.magnification) bends everywhere and is painted
 * whole, for each size, and as much larger than its shape as its face reaches past it (Lens.pad).
 *
 * The bend is painted at no less than 2x and dithered: a strong bend from a coarse 8-bit map steps
 * a pixel at a time into dashed rings near the rim.
 */
export function lens(
  width: number,
  height: number,
  radius: number,
  material: Material,
  look: 'light' | 'dark',
  space: string | undefined,
  corner: Corner = cornerOf(material),
): Lens {
  const bend = material.bend,
    rim = rimDrawn(material, width, height) ? material.rim : undefined
  // A continuous corner's glass is still cut to its outline (Lens.cut).
  if (!bend && !rim && outline(width, height, radius, corner).round) return none
  const scale = Math.min(3, Math.max(2, Math.ceil(devicePixelRatio))),
    half = Math.min(width, height) / 2,
    shape = bend && profile(bend.profile),
    magnification = bend?.magnification,
    parted = material.dispersion && {
      red: profile(material.dispersion.red),
      blue: profile(material.dispersion.blue),
    }
  // How deep the bend (and the colours' parting) reaches, and the rim.
  const reach = Math.max(
    shape?.reach(radius, half) ?? 0,
    parted?.red.reach(radius, half) ?? 0,
    parted?.blue.reach(radius, half) ?? 0,
  )
  const table = rim?.mode === 'table' ? themed(rim.table, look) : undefined,
    widths = rim?.mode === 'table' ? rimWidth(rim.width, width, height) : undefined,
    // Drawn as it was read (Rim.crest): along a capsule lying across, its corners continuous, at 3x.
    crest =
      rim?.mode === 'table' &&
      rim.crest &&
      devicePixelRatio === 3 &&
      corner === 'continuous' &&
      width > height &&
      2 * radius >= height
        ? themed(rim.crest, look)
        : undefined
  const rimReach = !rim
    ? 0
    : table
      ? widths!.band + (table.fade - table.depths[0]!) * widths!.tail
      : (rim as { radial: readonly (readonly [number, number])[] }).radial.at(-1)![0]
  const depth = Math.max(reach + 2, rimReach + 1 / scale)
  // The rounder shape whose normal the bend follows near a corner; and how far along each side the
  // corners bend it (a continuous corner's further than its radius), past which the map stretches.
  const turned = Math.min(
      radius * (bend?.corner?.extent ?? bend?.turn ?? 1),
      width / 2,
      height / 2,
    ),
    own = outline(width, height, radius, corner),
    borders = own.bends.map((bent) =>
      Math.ceil(Math.max((own.round ? turned : Math.max(turned, bent)) + 2, depth)),
    ),
    tiles = borders.map((border) => 2 * border + 1)
  const whole = magnification !== undefined,
    across = !whole && width > tiles[0]!,
    down = !whole && height > tiles[1]!
  const w = across ? tiles[0]! : width,
    h = down ? tiles[1]! : height
  // A tile serves glass of any length along it, cut the same way (a glass as long as its tile is
  // one piece); a bend toward the middle, the colours' too, also needs its short side.
  const laws = [bend?.profile, material.dispersion?.red, material.dispersion?.blue],
    sized = laws.some((law) => law?.law === 'middle' || law?.law === 'sized') ? `/${half}` : ''
  const key = `${w}/${h}/${across}/${down}/${radius}/${corner}/${scale}/${space}/${look}/${!!rim}/${widths?.band}/${widths?.tail}/${crest ? crestKey(material) : ''}${sized}/${materialKey(material)}`
  const cached = lenses.get(key)
  if (cached) {
    // Most recently used last: the least recently used leaves first.
    lenses.delete(key)
    lenses.set(key, cached)
    return cached
  }
  const hx = w / 2,
    hy = h / 2,
    values = mapValues(space),
    // The tile's own outline: the glass's along each side, its corners whole.
    contour = outline(w, h, radius, corner)
  // The outward normal of a rounded rectangle with corners `corner`: straight off a side, or off
  // a corner's centre.
  const normal = (x: number, y: number, corner: number) => {
    const qx = Math.abs(x) - hx + corner,
      qy = Math.abs(y) - hy + corner
    if (qx > 0 && qy > 0) {
      const length = Math.sqrt(qx * qx + qy * qy)
      return [(Math.sign(x) * qx) / length, (Math.sign(y) * qy) / length] as const
    }
    return qx > qy ? ([Math.sign(x), 0] as const) : ([0, Math.sign(y)] as const)
  }
  /*
   * Where the bend reads its depth and its direction: the shape's own depth along the rounder
   * shape's normal (`turn`), or a squarer corner's depth (`corner`), R′ − ‖q‖ in the n-norm, along
   * the normal of the round corner as large.
   */
  const squarer = bend?.corner,
    norm =
      squarer && radius > 0 && squarer.extent > 1
        ? 2 +
          (squarer.power - 2) *
            Math.max(0, Math.min(1, (turned / radius - 1) / (squarer.extent - 1)))
        : 2
  // How far outside the outline a point lies and the outline's outward normal there, read exactly
  // where it may be painted.
  const field = (x: number, y: number) => contour.field(x, y, depth + 1, 2)
  const inward = (x: number, y: number, distance: number) => {
    if (!squarer) return [-distance, ...normal(x, y, turned)] as const
    const [far, nx, ny] = squarerCorner(x, y, hx, hy, turned, norm)
    return [-far, nx, ny] as const
  }
  // How far past the shape a scaled face reaches (red's and blue's bends with it), and a point
  // more for the half pixel of smoothing after the bend: the margin its maps are painted with.
  // A bend given as points may peak between two of the grid's own, so its margin is the most its
  // maps can say instead (the other laws fall away from the edge and are read on the grid).
  const pointed = [
    material.bend?.profile,
    material.dispersion?.red,
    material.dispersion?.blue,
  ].some((law) => law?.law === 'points' || law?.law === 'sized')
  let beyond = -Infinity
  if (whole)
    for (let y = 0; y <= hy; y += 1 / scale)
      for (let x = 0; x <= hx; x += 1 / scale) {
        const [distance] = field(x, y)
        if (distance > 0) continue
        const [deep, nx, ny] = inward(x, y, distance),
          bent = shape ? shape.bend(deep, radius, half) : 0
        for (const extra of [undefined, ...(parted ? [parted.red, parted.blue] : [])]) {
          const along = extra ? bent + extra.bend(deep, radius, half) : bent
          beyond = Math.max(
            beyond,
            Math.abs(x / magnification - along * nx) - hx,
            Math.abs(y / magnification - along * ny) - hy,
          )
        }
      }
  if (whole && pointed)
    beyond =
      Math.max(hx, hy) * Math.abs(1 / magnification - 1) +
      (shape?.most(radius, half) ?? 0) +
      Math.max(
        0,
        ...(parted ? [parted.red.most(radius, half), parted.blue.most(radius, half)] : []),
      )
  const pad = Math.max(0, Math.ceil(beyond + 1))
  /*
   * One map over the tile: the bend inward, as far as the lens says for this depth, along the
   * rounder shape's normal, across in red and down in green; then the rim. A table rim (dock.ts)
   * is painted by the outward normal's angle and the depth, its mix toward black in blue (as
   * 0.25 + mix, so that it can be less than none) and its added levels in alpha as 128 + levels
   * (which no colour management touches). An `add` or `lift` rim's law of angle is the filter's
   * (chain.ts), so that its light can turn without painting: the map holds the normal's angle in
   * blue (θ/360) and r(d) in alpha (128 + 127·r). The three are made (display.ts) to read as meant
   * where the display converts them. The rim's outermost pixel is covered only partly, which
   * smooths the curve. Only pixels from just outside the edge to just past the band are visited:
   * the face keeps the neutral value. A scaled face is painted whole, and its margin as far as the
   * half pixel of smoothing reaches: past that it is cut away (glass.ts).
   */
  const canvas = (fill: readonly number[]) =>
    mapCanvas(
      Math.max(1, Math.round((w + 2 * pad) * scale)),
      Math.max(1, Math.round((h + 2 * pad) * scale)),
      fill,
    )
  const neutral = (blue: number, alpha: number) => neutralOf(values, blue, alpha)
  // The main map, then red's and blue's own bends (their blue unused, their alpha whole).
  const span = (extra?: ReturnType<typeof profile>) =>
    2 *
    Math.max(
      1,
      (shape?.most(radius, half) ?? 0) +
        (extra ? Math.abs(extra.most(radius, half)) : 0) +
        (whole ? Math.max(hx, hy) * Math.abs(1 / magnification - 1) : 0),
    )
  const maps = [
    { ...canvas(neutral(mixRest, 128)), span: span(), extra: undefined },
    ...(parted
      ? [parted.red, parted.blue].map((extra) => ({
          ...canvas(neutral(0.5, 255)),
          span: span(extra),
          extra,
        }))
      : []),
  ]
  const { image } = maps[0]!,
    write = writer(values),
    // A continuous corner's coverage, which the filter cuts the glass to.
    covered = contour.round ? undefined : canvas([255, 255, 255, 255])
  for (let j = 0; j < image.height / 2; j++)
    for (let i = 0; i < image.width / 2; i++) {
      const x = (i + 0.5) / scale - pad - hx,
        y = (j + 0.5) / scale - pad - hy,
        [distance, rx, ry] = field(x, y),
        coverage = Math.max(0, Math.min(1, 0.5 - distance * scale))
      if (covered && coverage < 1)
        for (const [col, row] of [
          [i, j],
          [image.width - i - 1, j],
          [i, image.height - j - 1],
          [image.width - i - 1, image.height - j - 1],
        ] as const)
          covered.image.data[(row * image.width + col) * 4 + 3] = Math.round(255 * coverage)
      if (whole ? distance > 2 : distance > 1 / scale) continue
      const [deep, nx, ny] = inward(x, y, distance)
      // Past the band by the shape's own depth and by the bend's: the face.
      if (!whole && -distance > depth && deep > depth) continue
      const bent = shape ? shape.bend(deep, radius, half) : 0
      const right = image.width - i - 1,
        bottom = image.height - j - 1
      const { blue, alpha } = rimShade(rim, table, widths, -distance, rx, ry, coverage, crest)
      // Each map's bend. Mirror its direction into the other quadrants, retaining each pixel's
      // own dither so the maps remain the same down to their individual bytes.
      for (const { image: target, span, extra } of maps) {
        const along = extra ? bent + extra.bend(deep, radius, half) : bent
        let dx: number, dy: number
        if (whole) {
          dx = (x - (x / magnification - along * nx)) / span
          dy = (y - (y / magnification - along * ny)) / span
        } else {
          const amount = along / span
          dx = amount * nx
          dy = amount * ny
        }
        const own = target === image,
          shade = (k: number) => (own ? blue[k]! : 0.5),
          cover = (k: number) => (own ? alpha[k]! : 255)
        write(target, i, j, dx, dy, shade(0), cover(0))
        write(target, right, j, -dx, dy, shade(1), cover(1))
        write(target, i, bottom, dx, -dy, shade(2), cover(2))
        write(target, right, bottom, -dx, -dy, shade(3), cover(3))
      }
    }
  // Each axis cut into its start, a middle one CSS pixel long that stretches along a straight
  // side, and its end; or kept whole where the glass is no longer than its tile.
  const cuts = (sliced: boolean, size: number, border: number) =>
    sliced
      ? ([
          [0, border * scale, { offset: 0, length: border, end: false }],
          [border * scale, scale, { offset: border, length: null, end: false }],
          [(border + 1) * scale, border * scale, { offset: border, length: border, end: true }],
        ] as const)
      : ([[0, size, { offset: 0, length: null, end: false }]] as const)
  // Every piece, the face too: the map's alpha is laid over nothing, so it is all there is.
  const cut = ({ map, context, image, span }: (typeof maps)[number]): LensMap => {
    context.putImageData(image, 0, 0)
    const pieces: LensMap['pieces'] = []
    for (const [sx, sw, x] of cuts(across, map.width, borders[0]!))
      for (const [sy, sh, y] of cuts(down, map.height, borders[1]!)) {
        const piece = document.createElement('canvas')
        piece.width = sw
        piece.height = sh
        piece.getContext('2d')!.drawImage(map, sx, sy, sw, sh, 0, 0, sw, sh)
        pieces.push({ href: piece.toDataURL(), x, y })
      }
    return { pieces, span }
  }
  const [main, red, blue] = maps.map(cut),
    coverage = covered && cut({ ...covered, span: 0, extra: undefined })
  const result: Lens = {
    ...main!,
    ...(red && blue && { red, blue }),
    ...(coverage && { cut: coverage }),
    // Only pixels no deeper than `depth` are painted: along a side that deep, and within a corner's
    // square, which reaches the corner's radius in.
    // A squarer corner's depth runs short of the sides' along its diagonal, where what is no
    // deeper than `depth` lies this far from them.
    band: whole
      ? Infinity
      : Math.max(
          depth,
          radius,
          squarer ? turned - Math.max(0, turned - depth) / 2 ** (1 / norm) : 0,
        ),
    pad,
    decoded: decodedAll(
      [main!, red, blue, coverage].flatMap((map) => (map?.pieces ?? []).map((piece) => piece.href)),
    ),
  }
  lenses.set(key, result)
  // Glass that is no longer than its tile has maps of its own size: kept for the sizes in use.
  if (lenses.size > keptLenses) lenses.delete(lenses.keys().next().value!)
  return result
}
