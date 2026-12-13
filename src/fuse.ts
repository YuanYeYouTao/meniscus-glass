import { mapValues } from './display.js'
import {
  decodedAll,
  mapCanvas,
  materialKey,
  mixRest,
  squarerCorner,
  neutralOf,
  rimShade,
  rimWidth,
  writer,
  type Lens,
  type LensMap,
} from './lens.js'
import { profile, rimDrawn, themed, type Material } from './material.js'
import { cornerOf, outline, type Corner } from './outline.js'

/** A member of a glass group: its box and its corner, in the group's coordinates (pt). */
export interface Shape {
  x: number
  y: number
  width: number
  height: number
  radius: number
}
/**
 * A group's glass: its maps (lens.ts) and its coverage (its `cut`, one image), painted over
 * `box` (in the shapes' coordinates, pt), which holds the shapes and as far as their fusing reaches
 * past them.
 */
export interface Fused extends Lens {
  cut: LensMap
  box: { x: number; y: number; width: number; height: number }
}

/*
 * A member's signed distance at (x, y) and its gradient (outline.ts): its corners `corner` large,
 * turning as its material's do, or round (the rounder shape its bend's normal follows); read
 * exactly as far in as a member's glass is painted and as far out as another's field may join it,
 * and past those the round corner's as large (a continuous corner lies within it).
 */
type Field = (x: number, y: number) => readonly [number, number, number]
const fieldOf = (
  shape: Shape,
  corner: number,
  turning: Corner,
  inside: number,
  outside: number,
): Field => {
  const own = outline(shape.width, shape.height, corner, turning),
    cx = shape.x + shape.width / 2,
    cy = shape.y + shape.height / 2
  return (x, y) => own.field(x - cx, y - cy, inside, outside)
}

// Whether `a` is the larger of two members' numbers, the first of them that differs by more than
// a rounding error deciding.
const larger = (a: readonly number[], b: readonly number[]) => {
  const k = a.findIndex((value, index) => Math.abs(value - b[index]!) > 1e-9)
  return k >= 0 && a[k]! > b[k]!
}

/*
 * The members' fields joined by the normalised quadratic smooth minimum, k = spacing / 4:
 * smin(a, b) = min(a, b) − h²·k, h = max(4k − |a − b|, 0) / 4k. Facing sides bulge toward each
 * other once they are closer than the spacing and join once closer than half of it, as SwiftUI's
 * GlassEffectContainer(spacing:) joins its glass. Its gradient is (1 − h/2)·∇a + (h/2)·∇b (a the
 * nearer), and the same weights blend each member's corner and short side, so a pixel of the bridge
 * bends and is lit as a member that size would be. Members a spacing and more apart keep their own
 * field exactly, and their glass is what each would be alone.
 */
function join(
  x: number,
  y: number,
  shapes: readonly Shape[],
  fields: readonly Field[],
  spacing: number,
) {
  let d = 0,
    gx = 0,
    gy = 0,
    radius = 0,
    short = 0,
    middle = 0
  shapes.forEach((shape, index) => {
    const [a, ax, ay] = fields[index]!(x, y),
      size = Math.min(shape.width, shape.height)
    if (!index) {
      ;[d, gx, gy, radius, short, middle] = [a, ax, ay, shape.radius, size, size]
      return
    }
    const h = spacing > 0 ? Math.max(spacing - Math.abs(d - a), 0) / spacing : 0,
      kept = d < a ? 1 - h / 2 : h / 2,
      taken = 1 - kept,
      tied = !h && a === d
    d = Math.min(d, a) - (h * h * spacing) / 4
    gx = kept * gx + taken * ax
    gy = kept * gy + taken * ay
    radius = kept * radius + taken * shape.radius
    short = kept * short + taken * size
    // The short side a bend toward the middle reads (material.ts, `middle`): blended as `short`
    // is, but where two members' edges coincide with no spacing to blend over, the larger's,
    // whichever came first. With no spacing it steps where one member's edge takes over.
    middle = tied ? Math.max(middle, size) : kept * middle + taken * size
  })
  return { d, gx, gy, radius, short, middle }
}

const fusions = new Map<string, Fused>(),
  keptFusions = 96

/*
 * A group's glass, painted whole from its members' joined field: the bend inward along the normal
 * of the field joined from the rounder shapes (Bend.turn), as deep as the lens says for the depth
 * −d/|∇d| (the field's distance where it joins is not a distance; divided by its gradient it is
 * one again), and the rim by the material's own law at that depth and the field's normal, as
 * lens.ts paints a lone glass; then its coverage, 0.5 − (d/|∇d|)·scale device pixels in alpha,
 * which cuts the glass to the joined outline (chain.ts). Painted once for each set of shapes,
 * spacing, material, theme and display (a spring's frames each once, before it plays: group.ts).
 */
export function fuse(
  shapes: readonly Shape[],
  spacing: number,
  material: Material,
  look: 'light' | 'dark',
  space: string | undefined,
): Fused {
  // The device's own ratio, not only the map's scale: a rim's band is a device pixel wide.
  const turning = cornerOf(material),
    key = `${devicePixelRatio}/${space}/${look}/${spacing}/${turning}/${materialKey(material)}/${shapes
      .map((shape) => [shape.x, shape.y, shape.width, shape.height, shape.radius].join(','))
      .join(';')}`
  const cached = fusions.get(key)
  if (cached) {
    // Most recently used last: the least recently used leaves first.
    fusions.delete(key)
    fusions.set(key, cached)
    return cached
  }
  // The bounds, and past them the reach of the bulge (at most k) and a point for the edge's half
  // pixel and the smoothing after the bend; on whole points, so its pixels lie on the page's.
  const margin = Math.ceil(spacing / 4) + 2,
    left = Math.floor(Math.min(...shapes.map((member) => member.x)) - margin),
    top = Math.floor(Math.min(...shapes.map((member) => member.y)) - margin),
    box = {
      x: left,
      y: top,
      width:
        Math.ceil(Math.max(...shapes.map((member) => member.x + member.width)) + margin) - left,
      height:
        Math.ceil(Math.max(...shapes.map((member) => member.y + member.height)) + margin) - top,
    }
  const result = paintFused(shapes, spacing, material, turning, look, space, box)
  fusions.set(key, result)
  if (fusions.size > keptFusions) fusions.delete(fusions.keys().next().value!)
  return result
}

// The joined glass of `shapes` painted over `box`.
function paintFused(
  shapes: readonly Shape[],
  spacing: number,
  material: Material,
  turning: Corner,
  look: 'light' | 'dark',
  space: string | undefined,
  box: Fused['box'],
): Fused {
  const scale = Math.min(3, Math.max(2, Math.ceil(devicePixelRatio)))
  const bend = material.bend,
    rim = material.rim,
    shape = bend && profile(bend.profile),
    parted = material.dispersion && {
      red: profile(material.dispersion.red),
      blue: profile(material.dispersion.blue),
    }
  const table = rim?.mode === 'table' ? themed(rim.table, look) : undefined
  // Where a lone member's map keeps its neutral face: past its bend's and its rim's reach.
  const depth = Math.max(
    ...shapes.map((member) => {
      const half = Math.min(member.width, member.height) / 2,
        reach = Math.max(
          shape?.reach(member.radius, half) ?? 0,
          parted?.red.reach(member.radius, half) ?? 0,
          parted?.blue.reach(member.radius, half) ?? 0,
        ),
        widths = rim?.mode === 'table' && rimWidth(rim.width, member.width, member.height)
      const rimReach = !rimDrawn(material, member.width, member.height)
        ? 0
        : table && widths
          ? widths.band + (table.fade - table.depths[0]!) * widths.tail
          : (rim as { radial: readonly (readonly [number, number])[] }).radial.at(-1)![0]
      return Math.max(reach + 2, rimReach + 1 / scale)
    }),
  )
  // Each member's field, and the rounder shape's whose normal its bend follows (`turned`), as far
  // out as another's may join it.
  const fields = shapes.map((member) =>
      fieldOf(member, member.radius, turning, depth + 1, 1.25 * spacing + 2),
    ),
    squarer = bend?.corner,
    turned = shapes.map((member) =>
      Math.min(
        member.radius * (squarer?.extent ?? bend?.turn ?? 1),
        member.width / 2,
        member.height / 2,
      ),
    ),
    // A squarer corner's norm for each member, as a lone glass's is (lens.ts).
    norms = shapes.map((member, index) =>
      squarer && member.radius > 0 && squarer.extent > 1
        ? 2 +
          (squarer.power - 2) *
            Math.max(0, Math.min(1, (turned[index]! / member.radius - 1) / (squarer.extent - 1)))
        : 2,
    )
  /*
   * With a squarer corner (Bend.corner), what the bend reads at (x, y) besides the joined field:
   * how much deeper the members' squarer corners read there than their shapes (`deeper`), the
   * larger round corners' normal, and whether one member alone has the point (`lone`). Each
   * member's own (lens.ts, squarerCorner), weighed by how near it is: all of the nearest's where
   * no other is within the spacing of it, so a member no other reaches bends as it would alone,
   * and shared evenly between members as near. Weighed over all at once, so the order they come
   * in tells nothing; with no spacing the nearest's, and of several as near (to a rounding error
   * of the nearest) the larger's, or the one whose numbers are larger.
   */
  const optics = (x: number, y: number) => {
    const each = shapes.map((member, index) => {
      const [far, nx, ny] = squarerCorner(
          x - member.x - member.width / 2,
          y - member.y - member.height / 2,
          member.width / 2,
          member.height / 2,
          turned[index]!,
          norms[index]!,
        ),
        away = fields[index]!(x, y)[0]
      return { away, own: [away - far, nx, ny, Math.min(member.width, member.height)] as const }
    })
    const nearest = Math.min(...each.map(({ away }) => away))
    if (!(spacing > 0)) {
      const [first, ...rest] = each.filter(({ away }) => away - nearest < 1e-9)
      const chosen = rest.reduce(
        (best, next) =>
          next.own[3] > best.own[3] || (next.own[3] === best.own[3] && larger(next.own, best.own))
            ? next
            : best,
        first!,
      )
      return { deeper: chosen.own[0], nx: chosen.own[1], ny: chosen.own[2], lone: true }
    }
    const weights = each.map(({ away }) => Math.max(0, 1 - (away - nearest) / spacing) ** 2),
      whole = weights.reduce((sum, weight) => sum + weight, 0),
      blend = (k: 0 | 1 | 2) =>
        each.reduce((sum, { own }, index) => sum + weights[index]! * own[k], 0) / whole
    return {
      deeper: blend(0),
      nx: blend(1),
      ny: blend(2),
      lone: Math.max(...weights) / whole > 1 - 1e-9,
    }
  }
  const rounder = shapes.map((member, index) =>
    fieldOf(member, turned[index]!, 'round', Infinity, Infinity),
  )
  const values = mapValues(space),
    neutral = (blue: number, alpha: number) => neutralOf(values, blue, alpha),
    write = writer(values),
    canvas = (fill: readonly number[]) =>
      mapCanvas(Math.round(box.width * scale), Math.round(box.height * scale), fill)
  // The main map, then red's and blue's own bends (their blue unused, their alpha whole), each to
  // the scale of its largest bend.
  const halfOf = (member: Shape) => Math.min(member.width, member.height) / 2
  const span = (extra?: ReturnType<typeof profile>) =>
    2 *
    Math.max(
      1,
      // Each bend's own most over the members, added: where members join, the corner and the short
      // side are blends of theirs, and one bend's most need not lie where the other's does.
      Math.max(...shapes.map((member) => shape?.most(member.radius, halfOf(member)) ?? 0)) +
        (extra
          ? Math.max(...shapes.map((member) => Math.abs(extra.most(member.radius, halfOf(member)))))
          : 0),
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
  const covered = canvas([255, 255, 255, 0])
  const { image } = maps[0]!
  for (let j = 0; j < image.height; j++)
    for (let i = 0; i < image.width; i++) {
      const x = box.x + (i + 0.5) / scale,
        y = box.y + (j + 0.5) / scale,
        field = join(x, y, shapes, fields, spacing),
        distance = field.d / Math.hypot(field.gx, field.gy),
        coverage = Math.max(0, Math.min(1, 0.5 - distance * scale))
      covered.image.data[(j * image.width + i) * 4 + 3] = Math.round(255 * coverage)
      if (distance > 1 / scale) continue
      // The bend's depth and direction: the joined shape's own along the rounder shape's normal;
      // or with a squarer corner the members' own (`optics`). There a point on one member's own
      // middle line, where its field has no slope to tell a distance by, reads the field itself,
      // and bends as that glass does alone.
      const own = squarer && optics(x, y),
        inside = own && own.lone && !Number.isFinite(distance) ? -field.d : -distance,
        deep = own ? inside + own.deeper : inside
      if (inside > depth && deep > depth) continue
      const normal = own ? { gx: own.nx, gy: own.ny } : join(x, y, shapes, rounder, spacing),
        length = Math.hypot(normal.gx, normal.gy),
        // Nowhere to bend toward where members' normals cancel.
        flat = !!own && !(length > 1e-6),
        bent = shape ? shape.bend(deep, field.radius, field.middle / 2) : 0,
        nx = flat ? 0 : normal.gx / length,
        ny = flat ? 0 : normal.gy / length
      const drawn = rimDrawn(material, field.short, field.short) ? rim : undefined,
        widths =
          drawn?.mode === 'table' ? rimWidth(drawn.width, field.short, field.short) : undefined
      const { blue, alpha } = rimShade(
        drawn,
        drawn && table,
        widths,
        inside,
        field.gx,
        field.gy,
        coverage,
      )
      for (const { image: target, span, extra } of maps) {
        const along =
            (extra ? bent + extra.bend(deep, field.radius, field.middle / 2) : bent) / span,
          own = target === image
        write(target, i, j, along * nx, along * ny, own ? blue[0]! : 0.5, own ? alpha[0]! : 255)
      }
    }
  const whole = { offset: 0, length: null, end: false }
  const cut = ({ map, context, image: data }: ReturnType<typeof mapCanvas>) => {
    context.putImageData(data, 0, 0)
    return map.toDataURL()
  }
  const [main, red, blue] = maps.map((map): LensMap => ({
    pieces: [{ href: cut(map), x: whole, y: whole }],
    span: map.span,
  }))
  const coverage = cut(covered)
  return {
    ...main!,
    ...(red && blue && { red, blue }),
    band: Infinity,
    pad: 0,
    cut: { pieces: [{ href: coverage, x: whole, y: whole }], span: 0 },
    box,
    decoded: decodedAll([
      coverage,
      ...[main!, red, blue].flatMap((map) => (map?.pieces ?? []).map((piece) => piece.href)),
    ]),
  }
}
