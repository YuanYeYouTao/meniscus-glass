import { chromium, expect, test, type Page } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { crestRim, type Material } from '../src/material.js'
import { cornerOf, outline, reach } from '../src/outline.js'
import { open } from './helpers.js'

/*
 * iOS's glass capsule turns its corners continuously (outline.ts; measured against iOS 27.2 at 3x:
 * scripts/native-ab, issue #20), and draws all of itself to that outline: its glass, the lines
 * outside it and where it is hit. Failure cases:
 *   1. the outline is not iOS's: a capsule's side bends from other than 1.52866 radii from its end,
 *      or its shoulder leaves the measured curve (its points, read off iOS's glass) by more than a
 *      thousandth of a radius; a side as long as its radius is not a circle's half; a side between
 *      the two is not between them; a corner of no radius is not square; at any size (one with no
 *      straight stretch, one as long as its corners bend it, a tiny one, a tall one) a point's side
 *      of it is not the side its own path puts it on, or depends on the points read before it; a
 *      group of one such glass covers a pixel outside it;
 *   2. an iOS glass capsule is drawn to the circle's arc: where the arc and iOS's outline are more
 *      than three quarters of a device pixel apart, over flat grey its glass shows inside iOS's
 *      outline, or its own outside it (a material with no lines outside: the grey within a level;
 *      the button's own: its line, darker than the grey), or the button is hit outside it; or its
 *      lines darken its shoulder (dark, where none lies along its top: its outermost row, partly
 *      covered, more than 3 levels off the same glass's with no lines); or glass shown as the
 *      screen's ratio changes, or laid after, carries maps painted for another ratio;
 *   3. a circle is drawn otherwise than it was: an iOS glass circle's pixels differ from those of
 *      the same glass with round corners, or it is given a shape of its own; glass whose corners
 *      an animation changes (any of them, named in any keyframe) is drawn to iOS's outline before
 *      it lands, or to an outline other than its corners' once it has;
 *   4. the Mac's capsule leaves its arc: it is given a shape, or is not hit just within the arc;
 *   5. a capsule made longer or shorter keeps the outline of the size it was;
 *   6. disposing leaves anything: the element's own style is not as it was, or a filter stays.
 *   8. a large button's outermost row inside, along its top or its bottom, is lit fully (as its
 *      middle) more than a point further or less far than iOS's, or the ridge of its first rows
 *      lies more than a device pixel from iOS's; or that light is drawn on other than a capsule
 *      button's glass at 3x (a bar's, a round button's, any at another ratio), or not on it; or a
 *      crest given to a material in place, or swapped, is not drawn as it now is; or one of a
 *      single angle or depth is read as other than its levels.
 * Every reading is written as the test's output.
 */
const evidence: Record<string, unknown> = {}
test.afterAll(async () => {
  await writeFile(test.info().outputPath('outline.json'), JSON.stringify(evidence, null, 2) + '\n')
})
test.use({ deviceScaleFactor: 3 })

const diagonal = 1 - Math.SQRT1_2
// The shoulder's points from its 45° point to its side, in radii in from the corner's sides (u
// along the side, v in from it): the ends of the cubics fitted to iOS's glass.
const shoulder = [
  [diagonal, diagonal],
  [0.4, 0.200395563153],
  [0.53, 0.120169972623],
  [0.65, 0.072115414601],
  [0.78, 0.039587009538],
  [0.91, 0.021182557324],
  [1.04, 0.01139195053],
  [1.18, 0.006448709689],
  [1.28, 0.00413044954],
  [1.4, 0.00172550814],
  [1.48, 0.000381662527],
  [1.52, 6.198759e-6],
  [1.52866483, 0],
] as const

// Where the outline of a glass w by h, corners r, crosses the column x (from its left), down from
// its top (pt): found on its field.
function topAt(w: number, h: number, r: number, x: number) {
  const shape = outline(w, h, r, 'continuous')
  let low = -h / 2,
    high = 0
  for (let k = 0; k < 60; k++) {
    const middle = (low + high) / 2
    if (shape.field(x - w / 2, middle)[0] > 0) low = middle
    else high = middle
  }
  return low + h / 2
}
const arcTopAt = (r: number, x: number) =>
  x >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - x) ** 2))

test('1. the outline is iOS’s: an arc between shoulders, a capsule’s ends round', () => {
  const r = 30,
    w = 200,
    h = 2 * r,
    capsule = outline(w, h, r, 'continuous')
  expect(capsule.round).toBe(false)
  expect(capsule.bends[0] / r).toBeCloseTo(reach, 6)
  expect(capsule.bends[1]).toBeCloseTo(r, 6)
  const off = shoulder.map(([u, v]) => capsule.field(w / 2 - u * r, h / 2 - v * r)[0] / r)
  // On its 45° point it meets the arc, its normal the diagonal's.
  const [, nx, ny] = capsule.field(w / 2 - diagonal * r, h / 2 - diagonal * r)
  // Its end, a side as long as its radius, is a circle's half.
  const end = [0.1, 0.25, 0.45].map((t) => {
    const angle = (t * Math.PI) / 2,
      x = w / 2 - r + r * Math.cos(angle),
      y = r * Math.sin(angle)
    return capsule.field(x, y)[0] / r
  })
  // Past the shoulder the side is straight.
  const side = capsule.field(0, h / 2 - 1)
  evidence.shoulder = { off, normal: [nx, ny], end, side }
  for (const value of off) expect(Math.abs(value)).toBeLessThan(1e-3)
  expect(nx).toBeCloseTo(Math.SQRT1_2, 3)
  expect(ny).toBeCloseTo(Math.SQRT1_2, 3)
  for (const value of end) expect(Math.abs(value)).toBeLessThan(1e-3)
  expect(side[0]).toBeCloseTo(-1, 6)
  expect([side[1], side[2]]).toEqual([0, 1])
  // A circle and a rounded rectangle too short to bend its sides further are round; a corner of no
  // radius is square.
  for (const [cw, ch, cr] of [
    [64, 64, 32],
    [44, 44, 22],
  ] as const) {
    const circle = outline(cw, ch, cr, 'continuous')
    expect(circle.round).toBe(true)
    expect(circle.path()).toBeUndefined()
  }
  const square = outline(100, 40, 0, 'continuous')
  expect(square.round).toBe(true)
  expect(square.field(50, 20)[0]).toBeCloseTo(0, 9)
  // A side between a radius and the shoulder's reach bends no further than it is long, and lies
  // within the arc the further the longer it is: from none (a circle) to the capsule's.
  const within = (hx: number) => {
    const shape = outline(2 * hx, h, r, 'continuous')
    let most = 0
    for (let u = 0.3; u < hx / r; u += 0.01) {
      let low = 0,
        high = r
      for (let k = 0; k < 50; k++) {
        const middle = (low + high) / 2
        if (shape.field(hx - u * r, middle)[0] > 0) high = middle
        else low = middle
      }
      // The arc's corner is centred r in from the end, on the middle line.
      const qx = r - u * r,
        qy = low,
        arc = qx > 0 ? Math.hypot(qx, qy) - r : qy - r
      most = Math.max(most, -arc)
    }
    return { bends: shape.bends[0] / r, most: most / r }
  }
  const lengths = {
    circle: within(r),
    near: within(1.02 * r),
    between: within(1.2 * r),
    capsule: within(2 * r),
  }
  evidence.between = lengths
  expect(lengths.between.bends).toBeCloseTo(1.2, 6)
  expect(lengths.circle.most).toBeLessThan(1e-6)
  expect(lengths.near.most).toBeGreaterThan(1e-4)
  expect(lengths.near.most).toBeLessThan(lengths.between.most)
  expect(lengths.between.most).toBeLessThan(lengths.capsule.most)
  expect(lengths.capsule.most).toBeGreaterThan(0.015)
})

// The outline's own path (from its box's top left), its cubics each cut into 32 chords: a polygon
// about its middle, within a millionth of a radius of the path.
function polygon(path: string, w: number, h: number) {
  const numbers = path.match(/[A-Z]|-?[\d.]+(?:e-?\d+)?/g)!,
    points: [number, number][] = []
  let at: [number, number] = [0, 0]
  for (let k = 0; k < numbers.length;) {
    const command = numbers[k++]!,
      read = (): [number, number] => [Number(numbers[k++]) - w / 2, Number(numbers[k++]) - h / 2]
    if (command === 'M' || command === 'L') points.push((at = read()))
    else if (command === 'C') {
      const [p0, p1, p2, p3] = [at, read(), read(), read()]
      for (let n = 1; n <= 32; n++) {
        const t = n / 32,
          s = 1 - t
        points.push(
          [0, 1].map(
            (c) =>
              s * s * s * p0[c]! +
              3 * s * s * t * p1[c]! +
              3 * s * t * t * p2[c]! +
              t * t * t * p3[c]!,
          ) as [number, number],
        )
      }
      at = p3
    }
  }
  return points
}
// How far (x, y) lies outside the polygon (negative within): its nearest chord's distance, within
// where a ray from it to the right crosses it an odd number of times.
function signed(points: readonly [number, number][], x: number, y: number) {
  let nearest = Infinity
  for (let k = 0, j = points.length - 1; k < points.length; j = k++) {
    const [ax, ay] = points[j]!,
      [bx, by] = points[k]!,
      ex = bx - ax,
      ey = by - ay,
      t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)))
    nearest = Math.min(nearest, Math.hypot(x - ax - t * ex, y - ay - t * ey))
  }
  return within(points, x, y) ? -nearest : nearest
}
// Whether (x, y) lies within the polygon: a ray from it to the right crosses it an odd number of
// times.
function within(points: readonly [number, number][], x: number, y: number) {
  let odd = false
  for (let k = 0, j = points.length - 1; k < points.length; j = k++) {
    const [ax, ay] = points[k]!,
      [bx, by] = points[j]!
    if (ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay)) odd = !odd
  }
  return odd
}
// Sizes of every kind: the review's (no straight stretch, its bend a hair past its half side), as
// long as its corners bend it, just longer and shorter, a circle's end, tiny, tall and wide, a
// corner of almost no radius; and a few hundred more, drawn at random.
function sizes() {
  const list: [number, number, number][] = [
    [61, 44, 22],
    [60, 44, 22],
    [45, 44, 22],
    [2 * reach * 22, 44, 22],
    [2 * reach * 22 * (1 + 1e-12), 44, 22],
    [2 * reach * 22 * (1 - 1e-12), 44, 22],
    [2 * reach * 22 * (1 + 1e-6), 44, 22],
    [91 + 2 / 3, 50 + 1 / 3, 25 + 1 / 6],
    [1, 1.5, 0.5],
    [2, 1.5, 0.7],
    [0.5, 3, 0.25],
    [20, 300, 10],
    [300, 20, 10],
    [100, 40, 0.001],
    [4.5, 2, 1],
  ]
  let seed = 20
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  for (let n = 0; n < 300; n++) {
    const w = 0.5 * 480 ** random(),
      h = 0.5 * 480 ** random(),
      half = Math.min(w, h) / 2
    list.push([w, h, random() < 0.5 ? half : half * random()])
  }
  return list
}

test('1. its field is a pure function of the point, on the side its path puts it', () => {
  const wrong: unknown[] = [],
    unsteady: unknown[] = []
  let read = 0
  for (const [w, h, r] of sizes()) {
    const shape = outline(w, h, r, 'continuous'),
      path = shape.path()
    if (!path) continue
    const points = polygon(path, w, h),
      // The chords' own error, and the path's numbers (written to 4 places).
      tolerance = 2e-4 * r + 1e-4
    // A grid over it and past it, points either side of its path a fiftieth of a radius off, and
    // the ends of its middle lines just outside and inside.
    const probes: [number, number][] = []
    for (let i = 0; i <= 14; i++)
      for (let j = 0; j <= 14; j++)
        probes.push([
          (i / 7 - 1) * (w / 2 + 0.1 * r + 0.01),
          (j / 7 - 1) * (h / 2 + 0.1 * r + 0.01),
        ])
    for (let k = 0; k < points.length; k += 7) {
      const [ax, ay] = points[k]!,
        [bx, by] = points[(k + 1) % points.length]!,
        length = Math.hypot(bx - ax, by - ay)
      if (!length) continue
      const nx = (by - ay) / length,
        ny = -(bx - ax) / length,
        off = 0.02 * r
      probes.push([ax + nx * off, ay + ny * off], [ax - nx * off, ay - ny * off])
    }
    for (const off of [0.25, -0.25, 0.01 * r, -0.01 * r])
      probes.push([0, h / 2 + off], [0, -h / 2 - off], [w / 2 + off, 0], [-w / 2 - off, 0])
    const forward = probes.map(([x, y]) => shape.field(x, y)),
      backward = probes
        .slice()
        .reverse()
        .map(([x, y]) => shape.field(x, y))
        .reverse()
    probes.forEach(([x, y], k) => {
      read++
      const [d] = forward[k]!
      if (forward[k]!.some((value, c) => !Object.is(value, backward[k]![c])))
        unsteady.push({ w, h, r, x, y, forward: forward[k], backward: backward[k] })
      if (Math.abs(d) > tolerance && d < 0 !== within(points, x, y))
        wrong.push({ w, h, r, x, y, d })
    })
  }
  evidence.pure = { read, wrong: wrong.slice(0, 20), unsteady: unsteady.slice(0, 20) }
  expect(read).toBeGreaterThan(100000)
  expect(wrong).toEqual([])
  expect(unsteady).toEqual([])
})

test('1. where the browser cannot say it draws a path, the corner is round', () => {
  const material = { corner: 'continuous' } as Material,
    saved = Object.getOwnPropertyDescriptor(globalThis, 'CSS'),
    read: Record<string, unknown> = {}
  try {
    for (const [name, css] of [
      ['none', undefined],
      ['no supports', {}],
      ['supports', { supports: () => true }],
    ] as const) {
      Object.defineProperty(globalThis, 'CSS', { value: css, configurable: true, writable: true })
      try {
        read[name] = cornerOf(material)
      } catch (error) {
        read[name] = String(error)
      }
    }
  } finally {
    if (saved) Object.defineProperty(globalThis, 'CSS', saved)
    else delete (globalThis as { CSS?: unknown }).CSS
  }
  expect(read).toEqual({ none: 'round', 'no supports': 'round', supports: 'continuous' })
})

test('1. an outline read again is kept as long as any that came after it', () => {
  // Read again after 255 others, it is still the one kept when one more comes.
  const first = outline(500, 44, 22, 'continuous')
  for (let n = 1; n < 256; n++) outline(500 + n, 44, 22, 'continuous')
  outline(500, 44, 22, 'continuous')
  outline(1000, 44, 22, 'continuous')
  expect(outline(500, 44, 22, 'continuous')).toBe(first)
})

test('1. a group of one glass with no straight stretch covers nothing outside it', async ({
  page,
}) => {
  await open(page, 'buttons', { platform: 'ios' })
  const [w, h, r] = [61, 44, 22],
    read = await page.evaluate(
      async ([w, h, r]) => {
        const { fuse, materials } = (
          window as unknown as { meniscus: typeof import('../src/index.js') }
        ).meniscus
        const fused = fuse(
            [{ x: 0, y: 0, width: w, height: h, radius: r }],
            0,
            materials['ios.app.button'],
            'light',
            undefined,
          ),
          image = new Image()
        image.src = fused.cut!.pieces[0]!.href
        await image.decode()
        const canvas = new OffscreenCanvas(image.width, image.height),
          context = canvas.getContext('2d')!
        context.drawImage(image, 0, 0)
        const data = context.getImageData(0, 0, image.width, image.height).data
        return {
          box: fused.box,
          width: image.width,
          alpha: Array.from({ length: image.width * image.height }, (_, k) => data[k * 4 + 3]!),
        }
      },
      [w, h, r] as const,
    )
  const points = polygon(outline(w, h, r, 'continuous').path()!, w, h),
    scale = 3,
    outside: unknown[] = []
  read.alpha.forEach((alpha, k) => {
    const x = read.box.x + ((k % read.width) + 0.5) / scale - w / 2,
      y = read.box.y + (Math.floor(k / read.width) + 0.5) / scale - h / 2
    // A pixel whose centre lies half a pixel and more outside is not covered at all.
    if (!alpha) return
    const d = signed(points, x, y)
    if (d * scale >= 0.5 + 1e-6) outside.push({ x, y, d, alpha })
  })
  evidence.fusedOne = { pixels: read.alpha.length, outside: outside.slice(0, 20) }
  expect(read.alpha.length).toBeGreaterThan(10000)
  expect(outside).toEqual([])
})

// Flat grey over the page, and glass over it: a capsule w by h at (x, y) of `material` (as
// window.meniscus names it, or that material with its own changes).
async function fixture(page: Page, theme: 'light' | 'dark' = 'light') {
  await open(page, 'buttons', { platform: 'ios', theme })
  await page.evaluate(() => {
    const ground = document.createElement('div')
    ground.style.cssText = 'position:fixed;inset:0;background:rgb(128,128,128);z-index:1000'
    document.body.append(ground)
    document.documentElement.dataset.motion = 'reduced'
  })
}
type Change = { outside?: false; corner?: false; radius?: string; style?: string }
async function glassAt(
  page: Page,
  id: string,
  box: { x: number; y: number; width: number; height: number },
  change: Change = {},
) {
  await page.evaluate(
    ([id, box, change]) => {
      const { attachGlass, materials } = (
        window as unknown as { meniscus: typeof import('../src/index.js') }
      ).meniscus
      const element = document.createElement('div'),
        material: Material = { ...materials['ios.app.button'] }
      if (change.outside === false) delete material.outside
      if (change.corner === false) delete material.corner
      element.id = id
      element.dataset.glass = ''
      element.style.cssText = `position:fixed;z-index:1001;left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px;border-radius:${change.radius ?? `${Math.min(box.width, box.height) / 2}px`};backdrop-filter:var(--glass-regular);${change.style ?? ''}`
      document.body.append(element)
      ;(window as unknown as Record<string, unknown>)[id] = attachGlass(element, { material })
    },
    [id, box, change] as const,
  )
  await expect(page.locator(`#${id}`)).toHaveAttribute('data-refracting', 'true', {
    timeout: 5000,
  })
}

/*
 * Holds the decoding of every image made from here on (Lens.decoded) until the function it returns
 * is called: each waits for its own decode and for that one release, however late either comes.
 * The page's pixels cannot be read meanwhile (greens decodes the screenshot).
 */
async function holdDecodes(page: Page) {
  await page.evaluate(() => {
    const decode = HTMLImageElement.prototype.decode
    let release = () => {}
    const released = new Promise<void>((resolve) => (release = resolve))
    HTMLImageElement.prototype.decode = function () {
      return Promise.all([decode.call(this), released]).then(() => {})
    }
    Object.assign(window, {
      letDecode() {
        HTMLImageElement.prototype.decode = decode
        release()
      },
    })
  })
  return () => page.evaluate(() => (window as unknown as { letDecode(): void }).letDecode())
}

// The page's device pixels over a box (pt): the green channel, row by row. Read off the whole
// page: a capture clipped to a box that leaves out a glass's top left draws it without its filter.
async function greens(page: Page, box: { x: number; y: number; width: number; height: number }) {
  const png = await page.screenshot({ scale: 'device' })
  return page.evaluate(
    async ([src, box]) => {
      const image = new Image()
      image.src = src
      await image.decode()
      const ratio = devicePixelRatio,
        width = Math.round(box.width * ratio),
        height = Math.round(box.height * ratio),
        canvas = new OffscreenCanvas(width, height),
        context = canvas.getContext('2d')!
      context.drawImage(image, -Math.round(box.x * ratio), -Math.round(box.y * ratio))
      const data = context.getImageData(0, 0, width, height).data,
        rows: number[][] = []
      for (let j = 0; j < height; j++)
        rows.push(Array.from({ length: width }, (_, i) => data[(j * width + i) * 4 + 1]!))
      return rows
    },
    [`data:image/png;base64,${png.toString('base64')}`, box] as const,
  )
}

// The page's device pixels over a box (as `greens`) once two frames in a row show the same.
async function settled(page: Page, box: { x: number; y: number; width: number; height: number }) {
  let last = JSON.stringify(await greens(page, box))
  for (let frame = 0; frame < 30; frame++) {
    const rows = await greens(page, box),
      now = JSON.stringify(rows)
    if (now === last) return rows
    last = now
  }
  throw new Error('the pixels kept changing')
}

/*
 * The device pixels along a capsule's top-left shoulder (at (x, y), corners r) whose centres lie at
 * least `margin` device pixels outside iOS's outline yet as far within the arc (`gap`), and as far
 * within iOS's outline (`inside`): their place in the page's device pixels.
 */
function shoulderPixels(w: number, h: number, r: number, margin = 0.75) {
  const gap: [number, number][] = [],
    inside: [number, number][] = []
  for (let i = 0; i < r * 1.6 * 3; i++) {
    const x = (i + 0.5) / 3,
      top = topAt(w, h, r, x) * 3,
      arc = arcTopAt(r, x) * 3
    for (let j = Math.floor(arc); j < Math.ceil(top) + 2; j++) {
      const centre = j + 0.5
      if (centre > arc + margin && centre < top - margin) gap.push([i, j])
      if (centre > top + margin && centre < top + margin + 1) inside.push([i, j])
    }
  }
  return { gap, inside }
}

test('2. an iOS glass capsule is drawn to iOS’s outline: its glass, its lines, its hits', async ({
  page,
}) => {
  await fixture(page)
  const box = { x: 40, y: 60, width: 400, height: 120 },
    r = 60
  await glassAt(page, 'bare', box, { outside: false })
  await glassAt(page, 'lined', { ...box, y: 260 })
  const { gap, inside } = shoulderPixels(box.width, box.height, r)
  const corner = { x: box.x, y: box.y, width: r * 1.6, height: r }
  const bare = await settled(page, corner),
    lined = await settled(page, { ...corner, y: 260 })
  const read = (rows: number[][], points: [number, number][]) =>
    points.map(([i, j]) => rows[j]![i]!)
  const shown = {
    gap: gap.length,
    bareGap: read(bare, gap),
    bareInside: read(bare, inside),
    linedGap: read(lined, gap),
  }
  evidence.capsule = shown
  // The arc lies a device pixel and more outside iOS's outline along its shoulder.
  expect(gap.length).toBeGreaterThan(20)
  for (const level of shown.bareGap) expect(Math.abs(level - 128)).toBeLessThanOrEqual(1)
  for (const level of shown.bareInside) expect(Math.abs(level - 128)).toBeGreaterThan(3)
  // The button's lines lie just outside iOS's outline, darker than the grey: not its lit rim.
  for (const level of shown.linedGap) expect(level).toBeLessThan(126)
  // Hit outside iOS's outline: not the glass.
  const hits = await page.evaluate(
    ([box, points]) =>
      points.map(
        ([i, j]) => document.elementFromPoint(box.x + (i + 0.5) / 3, box.y + (j + 0.5) / 3)?.id,
      ),
    [box, gap] as const,
  )
  expect(new Set(hits)).not.toContain('bare')
})

test('2. a button’s capsule is iOS’s, its press and its light too', async ({ page }) => {
  // Pressed and dragged, its glow lies within iOS's outline: past it, along the shoulder, the page
  // shows as it does with the pointer over the button at rest; within it, the glow lights the
  // glass. Motion reduced, the held button keeps its size and place; made large, the outline lies
  // a device pixel and more within the arc along its shoulder.
  await fixture(page)
  const button = page.getByRole('button', { name: 'Capsule' })
  await expect(button).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
  await button.evaluate((element) =>
    Object.assign(element.style, {
      position: 'fixed',
      left: '40px',
      top: '60px',
      width: '400px',
      maxWidth: 'none',
      height: '120px',
      minHeight: '120px',
      margin: '0',
      zIndex: '1001',
    }),
  )
  await expect(button).toHaveCSS('border-shape', / 120 /)
  const drawn = await button.evaluate((element) => ({
    shape: getComputedStyle(element).getPropertyValue('border-shape'),
    press: getComputedStyle(element, '::after').getPropertyValue('border-shape'),
    width: element.getBoundingClientRect().width,
    height: element.getBoundingClientRect().height,
  }))
  const r = drawn.height / 2,
    corner = { x: 40, y: 60, width: r * 1.6, height: r },
    { gap, inside } = shoulderPixels(drawn.width, drawn.height, r),
    from = { x: 40 + r, y: 60 + r },
    to = { x: 40 + r - 4, y: 60 + r - 6 }
  await page.mouse.move(to.x, to.y)
  const hovered = await settled(page, corner)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 4 })
  const held = await settled(page, corner)
  const glow = await button.evaluate((element) => element.style.getPropertyValue('--hp'))
  await page.mouse.up()
  const read = (rows: number[][], points: [number, number][]) =>
    points.map(([i, j]) => rows[j]![i]!)
  const lit = read(held, inside).map((level, k) => level - read(hovered, inside)[k]!)
  evidence.button = { ...drawn, glow, gap: gap.length, lit }
  expect(drawn.shape).toMatch(/^path\(/)
  expect(drawn.press).toBe(drawn.shape)
  expect(Number(glow)).toBeGreaterThan(0.5)
  expect(gap.length).toBeGreaterThan(20)
  expect(read(held, gap)).toEqual(read(hovered, gap))
  expect(lit.reduce((sum, level) => sum + level, 0) / lit.length).toBeGreaterThan(3)
})

test('2. its lines lie down its sides, not over its shoulders', async ({ page }) => {
  // Dark, the button draws no line along its top: its shoulder's outermost row, partly covered,
  // reads as it does with no lines at all.
  await fixture(page, 'dark')
  const box = { x: 40, y: 60, width: 400, height: 120 },
    r = 60
  await glassAt(page, 'bare', box, { outside: false })
  await glassAt(page, 'lined', { ...box, y: 260 })
  const corner = { x: box.x, y: box.y, width: r * 1.6, height: r }
  const bare = await settled(page, corner),
    lined = await settled(page, { ...corner, y: 260 })
  const read: number[][] = []
  for (let i = Math.ceil(0.9 * r * 3); i < r * 1.5 * 3; i++) {
    const top = topAt(box.width, box.height, r, (i + 0.5) / 3) * 3,
      j = Math.floor(top)
    if (top - j < 0.1) continue
    read.push([i, j, bare[j]![i]!, lined[j]![i]!])
  }
  evidence.shoulderLines = read
  expect(read.length).toBeGreaterThan(20)
  for (const [, , without, withLines] of read)
    expect(Math.abs(withLines! - without!)).toBeLessThanOrEqual(3)
})

/*
 * Glass given the size its maps are made for (`made`, a held control's) and glass of one material
 * whose corners are changed in place: each is drawn to its own outline, iOS's or the arc, nothing
 * thrown; and the public lens and fuse paint a material's own outline.
 */
test('2. made, or of a material changed in place, each glass takes its own outline', async ({
  page,
}) => {
  await fixture(page)
  const read = await page.evaluate(() => {
    const { attachGlass, fuse, lens, materials } = (
      window as unknown as { meniscus: typeof import('../src/index.js') }
    ).meniscus
    const thrown: string[] = []
    const at = (id: string, x: number, options: Parameters<typeof attachGlass>[1]) => {
      const element = document.createElement('div')
      element.id = id
      element.dataset.glass = ''
      element.style.cssText = `position:fixed;z-index:1001;left:${x}px;top:60px;width:91px;height:50px;border-radius:25px;backdrop-filter:var(--glass-regular)`
      document.body.append(element)
      try {
        attachGlass(element, options)
      } catch (error) {
        thrown.push(`${id}: ${String(error)}`)
      }
    }
    at('made', 40, { material: 'ios.app.button', made: { width: 91, height: 50, radius: 25 } })
    const changed: Material = { ...materials['ios.app.button'] }
    at('kept', 160, { material: changed })
    delete changed.corner
    at('dropped', 280, { material: changed })
    const added: Material = { ...materials['ios.app.button'] }
    delete added.corner
    at('without', 400, { material: added })
    added.corner = 'continuous'
    at('added', 520, { material: added })
    const member = [{ x: 0, y: 0, width: 91, height: 50, radius: 25 }],
      fused = (material: Material) =>
        fuse(member, 0, material, 'light', undefined).cut!.pieces[0]!.href,
      again: Material = { ...materials['ios.app.button'] },
      continuous = fused(again)
    delete again.corner
    return {
      thrown,
      lensCut: !!lens(91, 50, 25, materials['ios.app.button'], 'light', undefined).cut,
      fuseFollows: fused(again) !== continuous,
    }
  })
  expect(read).toEqual({ thrown: [], lensCut: true, fuseFollows: true })
  const ids = ['made', 'kept', 'dropped', 'without', 'added']
  for (const id of ids)
    await expect(page.locator(`#${id}`)).toHaveAttribute('data-refracting', 'true', {
      timeout: 5000,
    })
  const shapes = await page.evaluate(
    (ids) =>
      ids.map((id) =>
        getComputedStyle(document.getElementById(id)!).getPropertyValue('border-shape'),
      ),
    ids,
  )
  // Along each one's shoulder outside iOS's outline: its lines (darker than the grey) where it is
  // iOS's, its lit glass where it is the arc.
  const { gap } = shoulderPixels(91, 50, 25),
    xs = [40, 160, 280, 400, 520],
    levels = []
  for (const x of xs) {
    const rows = await settled(page, { x, y: 60, width: 40, height: 25 })
    levels.push(gap.map(([i, j]) => rows[j]![i]!))
  }
  evidence.madeAndChanged = { ...read, shapes, levels }
  expect(shapes.map((shape) => shape.startsWith('path('))).toEqual([true, true, false, false, true])
  levels.forEach((gapped, k) => {
    for (const level of gapped)
      if (shapes[k]!.startsWith('path(')) expect(level).toBeLessThan(129)
      else expect(level).toBeGreaterThan(140)
  })
})

test('2. glass shown as the screen’s ratio changes, and glass laid after, are drawn for it', async ({
  page,
}) => {
  // Two 96 by 48 glasses of a button's material lit along its top and bottom (Rim.crest, drawn at
  // 3x alone), whole device pixels at 3x and at 2.75x: the first shown at 3x, the page then zoomed
  // out to 2.75x (its 3300 device pixels across 1200pt, not 1100), the second laid, and the page
  // zoomed back. At each ratio each carries what glass of a copy of its material (sharing no
  // filter with it) laid then carries. (Chromium's emulation tells the page's media queries of a
  // new ratio only with a new size, as a zoom gives.)
  await fixture(page)
  const lay = (id: string, y: number) =>
    page.evaluate(
      ([id, y]) => {
        const { attachGlass, materials } = (
          window as unknown as { meniscus: typeof import('../src/index.js') }
        ).meniscus
        const own = window as unknown as { crested?: Material },
          rows = [
            [10, 10],
            [10, 10],
          ]
        own.crested ??= {
          ...materials['ios.app.button'],
          rim: {
            ...materials['ios.app.button'].rim,
            crest: { angles: [0, 12], depths: [0.3, 3.5], rows: [rows, rows] },
          } as Material['rim'],
        }
        const element = document.createElement('div')
        element.id = id
        element.dataset.glass = ''
        element.style.cssText = `position:fixed;z-index:1001;left:40px;top:${y}px;width:96px;height:48px;border-radius:24px;backdrop-filter:var(--glass-regular)`
        document.body.append(element)
        attachGlass(element, { material: own.crested })
      },
      [id, y] as const,
    )
  const carries = (ids: string[]) =>
    page.evaluate(async (ids) => {
      const { inspect, crested } = window as unknown as {
        inspect: {
          signature(element: HTMLElement): unknown
          probe(like: HTMLElement, material: Material): Promise<unknown>
        }
        crested: Material
      }
      const read = []
      for (const id of ids) {
        const element = document.getElementById(id)!
        read.push(
          JSON.stringify(inspect.signature(element)) ===
            JSON.stringify(await inspect.probe(element, { ...crested })),
        )
      }
      return read
    }, ids)
  const client = await page.context().newCDPSession(page),
    ratio = (deviceScaleFactor: number) =>
      client.send('Emulation.setDeviceMetricsOverride', {
        width: (1100 * 3) / deviceScaleFactor,
        height: 720,
        deviceScaleFactor,
        mobile: false,
      })
  await lay('shown', 60)
  await refracting(page, 'shown')
  const read: Record<string, boolean[]> = { 3: await carries(['shown']) }
  evidence.screens = read
  expect(read[3]).toEqual([true])
  await ratio(2.75)
  await lay('laid', 160)
  await refracting(page, 'laid')
  await expect.poll(() => carries(['shown', 'laid']), { timeout: 5000 }).toEqual([true, true])
  read[2.75] = await carries(['shown', 'laid'])
  await ratio(3)
  await expect.poll(() => carries(['shown', 'laid']), { timeout: 5000 }).toEqual([true, true])
  read.back = await carries(['shown', 'laid'])
})

test('3. an iOS glass circle is drawn as it was', async ({ page }) => {
  await fixture(page)
  const box = { x: 40, y: 60, width: 120, height: 120 }
  await glassAt(page, 'circle', box)
  await glassAt(page, 'round', { ...box, x: 240 }, { corner: false })
  const shape = await page.evaluate(() =>
    getComputedStyle(document.getElementById('circle')!).getPropertyValue('border-shape'),
  )
  const circle = await settled(page, box),
    round = await settled(page, { ...box, x: 240 })
  let differing = 0
  circle.forEach((row, j) => row.forEach((level, i) => (differing += +(level !== round[j]![i]))))
  evidence.circle = { shape, differing }
  expect(shape).toBe('none')
  expect(differing).toBe(0)
})

test('3. corners one radius cannot draw keep the shape CSS gives them', async ({ page }) => {
  // A circle by a percentage, as the same circle by its radius draws it; an ellipse by one, and
  // corners unlike, as the same glass with round corners draws them; none given a shape of its own.
  await fixture(page)
  const cases: {
    box: { x: number; y: number; width: number; height: number }
    radius: string
    like: Change
  }[] = [
    { box: { x: 40, y: 40, width: 120, height: 120 }, radius: '50%', like: { radius: '60px' } },
    {
      box: { x: 40, y: 200, width: 200, height: 100 },
      radius: '50%',
      like: { radius: '50%', corner: false },
    },
    {
      box: { x: 40, y: 340, width: 200, height: 100 },
      radius: '30px 30px 0 0',
      like: { radius: '30px 30px 0 0', corner: false },
    },
  ]
  const read = []
  for (const [k, { box, radius, like }] of cases.entries()) {
    await glassAt(page, `own${k}`, box, { radius })
    await glassAt(page, `like${k}`, { ...box, x: box.x + 400 }, like)
    const shape = await page.evaluate(
      (id) => getComputedStyle(document.getElementById(id)!).getPropertyValue('border-shape'),
      `own${k}`,
    )
    const own = await settled(page, box),
      alike = await settled(page, { ...box, x: box.x + 400 })
    let differing = 0
    own.forEach((row, j) => row.forEach((level, i) => (differing += +(level !== alike[j]![i]))))
    read.push({ radius, shape, differing })
  }
  evidence.cssCorners = read
  expect(read.map(({ shape, differing }) => [shape, differing])).toEqual([
    ['none', 0],
    ['none', 0],
    ['none', 0],
  ])
})

test('3. a pane grown out of a round button takes the shape it lands in', async ({ page }) => {
  // A pane of a capsule's glass grown out of a round button just pressed (emerge.ts: mid-flight its
  // corners are ellipses): landed, the pane whose corners are circles is drawn to iOS's outline,
  // and the one whose corners are ellipses keeps the shape CSS gives it.
  await fixture(page)
  await page.evaluate(() => delete document.documentElement.dataset.motion)
  const shapes: Record<string, string> = {}
  for (const [id, radius, shape] of [
    ['circles', '20px', /^path\(/],
    ['ellipses', '40px / 20px', /^$/],
  ] as const) {
    await page.evaluate(
      async ([id, radius]) => {
        const { attachGlass, emerge } = (
          window as unknown as { meniscus: typeof import('../src/index.js') }
        ).meniscus
        const button = document.createElement('button')
        button.style.cssText =
          'position:fixed;z-index:1001;left:40px;top:300px;width:50px;height:50px;border-radius:25px'
        document.body.append(button)
        button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
        const pane = document.createElement('div')
        pane.id = id
        pane.dataset.glass = ''
        pane.style.cssText = `position:fixed;z-index:1001;left:40px;top:60px;width:200px;height:100px;border-radius:${radius};backdrop-filter:var(--glass-regular)`
        document.body.append(pane)
        attachGlass(pane, { material: 'ios.app.button' })
        emerge(pane)
        await Promise.all(pane.getAnimations().map((animation) => animation.finished))
        button.remove()
      },
      [id, radius] as const,
    )
    await refracting(page, id)
    const read = () =>
      page.evaluate((id) => document.getElementById(id)!.style.getPropertyValue('border-shape'), id)
    // Its new maps decoded, and still so ten frames on.
    await expect.poll(read, { timeout: 5000 }).toMatch(shape)
    await frames(page, 10)
    shapes[id] = await read()
    expect(shapes[id]).toMatch(shape)
    await page.evaluate((id) => document.getElementById(id)!.remove(), id)
  }
  evidence.landed = shapes
})

test('3. a corner held where its animation ended is read as it is', async ({ page }) => {
  // A capsule's corner animated and held where it ends (fill: forwards), then the capsule made
  // longer: it is drawn to the outline of its new size, the page answering meanwhile (glass that
  // read such a corner as still in flight laid itself out again every frame and never drew it).
  await fixture(page)
  await capsule(page, 'held', { x: 40, y: 60, width: 93, height: 52 })
  await refracting(page, 'held')
  await page.evaluate(
    () =>
      document
        .getElementById('held')!
        .animate([{ borderRadius: '10px' }, { borderRadius: '26px' }], {
          duration: 100,
          fill: 'forwards',
        }).finished,
  )
  await page.evaluate(() => (document.getElementById('held')!.style.width = '120px'))
  // How far its outline reaches; or, if the page does not answer within a second, that.
  const longest = () =>
    Promise.race([
      page.evaluate(() =>
        Math.max(
          ...(
            document
              .getElementById('held')!
              .style.getPropertyValue('border-shape')
              .match(/-?[\d.]+/g) ?? []
          )
            .map(Number)
            .filter((_, n) => n % 2 === 0),
        ),
      ),
      new Promise((resolve) => setTimeout(() => resolve('the page did not answer'), 1000)),
    ])
  await expect.poll(longest, { timeout: 5000 }).toBe(120)
  evidence.heldCorner = await longest()
})

test('3. a corner held where its animation ended is read again as that end goes away', async ({
  page,
}) => {
  // Two 200 by 100 glasses of 20px corners, each animated to 40px and held there (fill: forwards)
  // as it is laid: landed, each is drawn to iOS's outline of 40px. Then the first's animation is
  // cancelled, and the second's replaced by one begun after it landed, to 30px and held there,
  // which is then played back to its start: each is drawn to the outline of the corner it is left
  // with. (Played back at once, `finish`: a loaded Chromium can leave an animation played
  // backwards running past its start, never finished, on any element.)
  await fixture(page)
  await page.evaluate(() => {
    const { attachGlass } = (window as unknown as { meniscus: typeof import('../src/index.js') })
      .meniscus
    for (const [id, top] of [
      ['cancelled', 60],
      ['replaced', 200],
    ] as const) {
      const element = document.createElement('div')
      element.id = id
      element.dataset.glass = ''
      element.style.cssText = `position:fixed;z-index:1001;left:40px;top:${top}px;width:200px;height:100px;border-radius:20px;backdrop-filter:var(--glass-regular)`
      document.body.append(element)
      element.animate([{ borderRadius: '20px' }, { borderRadius: '40px' }], {
        duration: 100,
        fill: 'forwards',
      })
      attachGlass(element, { material: 'ios.app.button' })
    }
  })
  // The corner of the outline it is drawn to, of those it can be left with.
  const numbers = (path: string) => (path.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number)
  const drawnTo = async (id: string) => {
    const shape = numbers(
      await page.evaluate(
        (id) => document.getElementById(id)!.style.getPropertyValue('border-shape'),
        id,
      ),
    )
    return (
      [20, 30, 40].find((r) => {
        const path = numbers(outline(200, 100, r, 'continuous').path()!)
        return path.length === shape.length && path.every((n, k) => Math.abs(n - shape[k]!) < 1e-3)
      }) ?? 'another'
    )
  }
  const both = async () => [await drawnTo('cancelled'), await drawnTo('replaced')]
  await expect.poll(both, { timeout: 5000 }).toEqual([40, 40])
  await page.evaluate(() => {
    document.getElementById('cancelled')!.getAnimations()[0]!.cancel()
    document
      .getElementById('replaced')!
      .animate([{ borderRadius: '40px' }, { borderRadius: '30px' }], {
        duration: 100,
        fill: 'forwards',
      })
  })
  await expect.poll(both, { timeout: 5000 }).toEqual([20, 30])
  await page.evaluate(() => {
    const [replacing] = document.getElementById('replaced')!.getAnimations()
    replacing!.reverse()
    replacing!.finish()
  })
  await expect.poll(() => drawnTo('replaced'), { timeout: 5000 }).toBe(20)
  evidence.heldEndGone = await both()
})

test('3. a pane already shown, grown again out of a round button, is round until it lands', async ({
  page,
}) => {
  // A pane of a capsule's glass, shown and drawn to iOS's outline, then grown out of a round
  // button just pressed (emerge.ts) and held halfway: meanwhile it is drawn to the corners CSS
  // animates (no `border-shape`); let go, it lands in iOS's outline again.
  await fixture(page)
  await glassAt(page, 'regrown', { x: 40, y: 60, width: 200, height: 100 }, { radius: '20px' })
  // Whether it is drawn to a path.
  const shaped = () =>
    page.evaluate(() =>
      document
        .getElementById('regrown')!
        .style.getPropertyValue('border-shape')
        .startsWith('path('),
    )
  await expect.poll(shaped, { timeout: 5000 }).toBe(true)
  await page.evaluate(() => {
    const { emerge } = (window as unknown as { meniscus: typeof import('../src/index.js') })
      .meniscus
    delete document.documentElement.dataset.motion
    const button = document.createElement('button'),
      pane = document.getElementById('regrown')!
    button.style.cssText =
      'position:fixed;z-index:1001;left:40px;top:300px;width:50px;height:50px;border-radius:25px'
    document.body.append(button)
    button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    emerge(pane)
    for (const animation of pane.getAnimations()) {
      animation.pause()
      animation.currentTime = Number(animation.effect!.getComputedTiming().duration) / 2
    }
  })
  await expect.poll(shaped, { timeout: 5000 }).toBe(false)
  const midway = await shaped()
  await page.evaluate(() => {
    for (const animation of document.getElementById('regrown')!.getAnimations()) animation.finish()
  })
  await expect.poll(shaped, { timeout: 5000 }).toBe(true)
  evidence.regrown = { midway, landed: await shaped() }
})

test('3. glass a host animates the corners of, one corner or in its first keyframe alone, is round until they land', async ({
  page,
}) => {
  // Two 200 by 100 glasses of 20px corners, drawn to iOS's outline; then the host animates the
  // first's top left corner alone to 40px, held there (fill: forwards), and the second's corners
  // from 40px back to their own (its last keyframe naming none), tells each as it begins
  // (reshapeGlass) and holds them halfway: each is drawn to the corners CSS animates (no
  // `border-shape`). Let go, the first keeps the shape CSS gives corners unlike, the second lands
  // in iOS's outline again.
  await fixture(page)
  const ids = ['corner', 'early']
  await glassAt(page, 'corner', { x: 40, y: 60, width: 200, height: 100 }, { radius: '20px' })
  await glassAt(page, 'early', { x: 40, y: 200, width: 200, height: 100 }, { radius: '20px' })
  // Whether each is drawn to a path.
  const shaped = () =>
    page.evaluate(
      (ids) =>
        ids.map((id) =>
          document.getElementById(id)!.style.getPropertyValue('border-shape').startsWith('path('),
        ),
      ids,
    )
  await expect.poll(shaped, { timeout: 5000 }).toEqual([true, true])
  await page.evaluate(() => {
    const { reshapeGlass } = (window as unknown as { meniscus: typeof import('../src/index.js') })
      .meniscus
    const animated: [string, Keyframe[]][] = [
      ['corner', [{ borderTopLeftRadius: '20px' }, { borderTopLeftRadius: '40px' }]],
      ['early', [{ borderRadius: '40px' }, {}]],
    ]
    for (const [id, keyframes] of animated) {
      const element = document.getElementById(id)!,
        animation = element.animate(keyframes, { duration: 1000, fill: 'forwards' })
      animation.pause()
      reshapeGlass(element)
      animation.currentTime = 500
    }
  })
  await expect.poll(shaped, { timeout: 5000 }).toEqual([false, false])
  const midway = await shaped()
  await page.evaluate((ids) => {
    for (const id of ids)
      for (const animation of document.getElementById(id)!.getAnimations()) animation.finish()
  }, ids)
  await expect.poll(shaped, { timeout: 5000 }).toEqual([false, true])
  evidence.hostCorners = { midway, landed: await shaped() }
})

test('4. the Mac’s capsule keeps its arc', async ({ page }) => {
  await open(page, 'buttons', { platform: 'macos' })
  const button = page.getByRole('button', { name: 'Capsule' })
  await expect(button).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
  const read = await button.evaluate((element) => {
    const box = element.getBoundingClientRect(),
      r = Math.min(parseFloat(getComputedStyle(element).borderTopLeftRadius), box.height / 2),
      // Just within the arc, 0.3 radii in along its side: outside iOS's shoulder.
      x = box.left + 0.3 * r,
      y = box.top + r - Math.sqrt(r * r - (0.7 * r) ** 2) + 0.15
    return {
      shape: getComputedStyle(element).getPropertyValue('border-shape'),
      hit: element.contains(document.elementFromPoint(x, y)),
    }
  })
  evidence.mac = read
  expect(read).toEqual({ shape: 'none', hit: true })
})

test('5. a capsule a third of a point past a whole one ends on the device pixel it is laid to', async ({
  page,
}) => {
  // Two thirds past: its glass and its path end there (275 device pixels for 91⅔, not 92's 276).
  // One third past, where Chromium lays a backdrop filter over whole points only: both end at the
  // whole point before it, together.
  await fixture(page)
  const read = []
  for (const [k, width] of [91 + 2 / 3, 91 + 1 / 3].entries()) {
    const box = { x: 40, y: 60 + 100 * k, width, height: 50 }
    await glassAt(page, `third${k}`, box, { outside: false })
    const path = await page.evaluate(
        (id) => document.getElementById(id)!.style.getPropertyValue('border-shape'),
        `third${k}`,
      ),
      xs = path
        .match(/-?[\d.]+/g)!
        .map(Number)
        .filter((_, n) => n % 2 === 0),
      rows = await settled(page, { x: 30, y: box.y, width: 120, height: 50 }),
      middle = rows[75]!,
      face = middle.filter((level) => Math.abs(level - 128) > 1).length
    read.push({ width, across: Math.max(...xs), face })
  }
  evidence.thirds = read
  expect(read[0]!.across).toBeCloseTo(91 + 2 / 3, 3)
  expect(read[0]!.face).toBe(275)
  expect(read[1]!.across).toBeCloseTo(91, 3)
  expect(read[1]!.face).toBe(273)
})

test('5. a capsule made longer or shorter takes the outline of its new size', async ({ page }) => {
  await fixture(page)
  const box = { x: 40, y: 60, width: 400, height: 120 },
    r = 60
  await glassAt(page, 'sized', box, { outside: false })
  const read: Record<string, unknown> = {}
  for (const width of [300, 520]) {
    await page.evaluate((width) => {
      document.getElementById('sized')!.style.width = `${width}px`
    }, width)
    // Its new maps laid (the filter its `--refract` names is in the page), and its outline.
    await page.waitForFunction((width) => {
      const element = document.getElementById('sized')!,
        id = element.style.getPropertyValue('--refract').match(/#([^)]+)\)/)?.[1]
      return (
        !!id &&
        !!document.getElementById(id) &&
        element.style.getPropertyValue('border-shape').includes(` ${width} `)
      )
    }, width)
    const { gap, inside } = shoulderPixels(width, box.height, r),
      // The top-right shoulder, read mirrored.
      right = { x: box.x + width - r * 1.6, y: box.y, width: r * 1.6, height: r },
      rows = (await settled(page, right)).map((row) => row.reverse()),
      path = await page.evaluate(() =>
        document.getElementById('sized')!.style.getPropertyValue('border-shape'),
      )
    const numbers = path.match(/-?[\d.]+/g)!.map(Number),
      xs = numbers.filter((_, k) => k % 2 === 0)
    read[width] = {
      across: Math.max(...xs),
      gap: gap.map(([i, j]) => rows[j]![i]!),
      inside: inside.map(([i, j]) => rows[j]![i]!),
    }
    expect(Math.max(...xs)).toBeCloseTo(width, 3)
    for (const [i, j] of gap) expect(Math.abs(rows[j]![i]! - 128)).toBeLessThanOrEqual(1)
    for (const [i, j] of inside) expect(Math.abs(rows[j]![i]! - 128)).toBeGreaterThan(3)
  }
  evidence.resized = read
})

// Each property the element's own style holds, with its priority.
const ownStyle = (page: Page, id: string) =>
  page.evaluate((id) => {
    const style = document.getElementById(id)!.style
    return Object.fromEntries(
      [...style].map((name) => [
        name,
        [style.getPropertyValue(name), style.getPropertyPriority(name)],
      ]),
    )
  }, id)

test('5. on a screen laid out in its own pixels, a third of a point past a whole one is kept', async ({
  baseURL,
}) => {
  // Chromium at the screen's own ratio (not emulating one) lays the page out, and a backdrop
  // filter over it, in device pixels: a capsule 50⅓ tall is 151 of them, its glass and its path.
  const browser = await chromium.launch({ args: ['--force-device-scale-factor=3'] })
  try {
    const page = await browser.newPage({ baseURL, viewport: null, deviceScaleFactor: undefined })
    await fixture(page)
    const box = { x: 40, y: 60, width: 91, height: 50 + 1 / 3 }
    await glassAt(page, 'device', box, { outside: false })
    const ys = (
        await page.evaluate(() =>
          document.getElementById('device')!.style.getPropertyValue('border-shape'),
        )
      )
        .match(/-?[\d.]+/g)!
        .map(Number)
        .filter((_, n) => n % 2 === 1),
      rows = await settled(page, { x: 100, y: 50, width: 1, height: 70 }),
      face = rows.filter(([level]) => Math.abs(level! - 128) > 1).length
    evidence.devicePixels = {
      ratio: await page.evaluate(() => devicePixelRatio),
      down: Math.max(...ys),
      face,
    }
    expect(Math.max(...ys)).toBeCloseTo(50 + 1 / 3, 3)
    expect(face).toBe(151)
  } finally {
    await browser.close()
  }
})

test('5. resized, a capsule shows its old size until its new maps are decoded, then all of the new', async ({
  page,
}) => {
  // Glass sharing a filter and glass with its own, resized while the new maps' images take as
  // long as the test holds them: meanwhile, and after, the filter it names is in the page and laid
  // out for the size its path is drawn to; after, both are the new size.
  await fixture(page)
  const lay = (id: string, y: number, strength: number) =>
    page.evaluate(
      ([id, y, strength]) => {
        const { attachGlass } = (
          window as unknown as { meniscus: typeof import('../src/index.js') }
        ).meniscus
        const element = document.createElement('div')
        element.id = id
        element.dataset.glass = ''
        element.style.cssText = `position:fixed;z-index:1001;left:40px;top:${y}px;width:91px;height:50px;border-radius:25px;backdrop-filter:var(--glass-regular)`
        document.body.append(element)
        attachGlass(element, { material: 'ios.app.button', strength })
      },
      [id, y, strength] as const,
    )
  await lay('shared', 60, 1)
  await lay('own', 160, 0.5)
  for (const id of ['shared', 'own'])
    await expect(page.locator(`#${id}`)).toHaveAttribute('data-refracting', 'true', {
      timeout: 5000,
    })
  const state = () =>
    page.evaluate(() =>
      ['shared', 'own'].map((id) => {
        const element = document.getElementById(id)!,
          name = element.style.getPropertyValue('--refract').match(/#([^)]+)\)/)?.[1],
          filter = name ? document.getElementById(name) : null,
          xs = (element.style.getPropertyValue('border-shape').match(/-?[\d.]+/g) ?? [])
            .map(Number)
            .filter((_, n) => n % 2 === 0)
        return { path: Math.max(...xs), filter: filter && Number(filter.getAttribute('width')) }
      }),
    )
  const release = await holdDecodes(page)
  await page.evaluate(() => {
    for (const id of ['shared', 'own']) {
      const style = document.getElementById(id)!.style
      style.width = '61px'
      style.height = '44px'
    }
  })
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
  const meanwhile = await state()
  await release()
  await expect.poll(state).toEqual([
    { path: 61, filter: 61 },
    { path: 61, filter: 61 },
  ])
  evidence.resizedWhileDecoding = { meanwhile, after: await state() }
  for (const { path, filter } of meanwhile) expect(filter).toBe(path)
})

// An iOS button's capsule at `box`, sharing its filter with any other of its size (or, `own`, of a
// copy of the material, sharing none), without waiting for it to be shown; window[id] its glass.
const capsule = (
  page: Page,
  id: string,
  box: { x: number; y: number; width: number; height: number },
  own = false,
) =>
  page.evaluate(
    ([id, box, own]) => {
      const { attachGlass, materials } = (
        window as unknown as { meniscus: typeof import('../src/index.js') }
      ).meniscus
      const element = document.createElement('div')
      element.id = id
      element.dataset.glass = ''
      element.style.cssText = `position:fixed;z-index:1001;left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px;border-radius:${box.height / 2}px;backdrop-filter:var(--glass-regular)`
      document.body.append(element)
      ;(window as unknown as Record<string, unknown>)[id] = attachGlass(element, {
        material: own ? { ...materials['ios.app.button'] } : 'ios.app.button',
      })
    },
    [id, box, own] as const,
  )
const resizeTo = (page: Page, id: string, width: number, height: number) =>
  page.evaluate(
    ([id, width, height]) =>
      Object.assign(document.getElementById(id)!.style, {
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: `${height / 2}px`,
      }),
    [id, width, height] as const,
  )
const frames = (page: Page, count: number) =>
  page.evaluate(async (count) => {
    for (let k = 0; k < count; k++) await new Promise(requestAnimationFrame)
  }, count)
const refracting = async (page: Page, ...ids: string[]) => {
  for (const id of ids)
    await expect(page.locator(`#${id}`)).toHaveAttribute('data-refracting', 'true', {
      timeout: 5000,
    })
}

test('5. a filter glass shares stays while any of it shows it, one resized and back before shown', async ({
  page,
}) => {
  // Two capsules sharing a filter, the first made shorter and as long again (a frame each) before
  // their maps are first decoded, then disposed: the second still names a filter in the page, and
  // is drawn as it was.
  await fixture(page)
  const release = await holdDecodes(page)
  await capsule(page, 'first', { x: 40, y: 60, width: 93, height: 52 })
  await capsule(page, 'second', { x: 40, y: 160, width: 93, height: 52 })
  for (const [width, height] of [
    [63, 46],
    [93, 52],
  ] as const) {
    await resizeTo(page, 'first', width, height)
    await frames(page, 2)
  }
  await release()
  await refracting(page, 'first', 'second')
  const around = { x: 30, y: 150, width: 113, height: 72 },
    shown = await settled(page, around)
  await page.evaluate(() =>
    (window as unknown as Record<string, { dispose(): void }>).first!.dispose(),
  )
  const named = await page.locator('#second').evaluate((element) => {
    const name = element.style.getPropertyValue('--refract').match(/#([^)]+)\)/)?.[1]
    return !!name && !!document.getElementById(name)
  })
  const left = await settled(page, around)
  let differing = 0
  shown.forEach((row, j) => row.forEach((level, i) => (differing += +(level !== left[j]![i]))))
  evidence.sharedResizedAndBack = { named, differing }
  expect({ named, differing }).toEqual({ named: true, differing: 0 })
})

test('5. glass laid on a filter its maker was resized away from as it bent in bends all the way', async ({
  page,
}) => {
  // A capsule bending in, made shorter as soon as it is shown, and a second of its first size laid
  // while the first's new maps decode (taking the filter the first is leaving): each, settled,
  // bends as far as a capsule of its size with a filter of its own.
  await fixture(page)
  await page.evaluate(() => delete document.documentElement.dataset.motion)
  await capsule(page, 'maker', { x: 40, y: 60, width: 95, height: 54 })
  await refracting(page, 'maker')
  const release = await holdDecodes(page)
  await resizeTo(page, 'maker', 65, 46)
  await frames(page, 2)
  await capsule(page, 'taker', { x: 40, y: 160, width: 95, height: 54 })
  await release()
  await capsule(page, 'long', { x: 200, y: 60, width: 95, height: 54 }, true)
  await capsule(page, 'short', { x: 200, y: 160, width: 65, height: 46 }, true)
  await refracting(page, 'maker', 'taker', 'long', 'short')
  // How far each glass bends: its displacement maps' scales.
  const bends = () =>
    page.evaluate(() =>
      Object.fromEntries(
        ['maker', 'taker', 'long', 'short'].map((id) => {
          const name = document
            .getElementById(id)!
            .style.getPropertyValue('--refract')
            .match(/#([^)]+)\)/)![1]!
          return [
            id,
            [...document.getElementById(name)!.querySelectorAll('feDisplacementMap')]
              .map((node) => node.getAttribute('scale'))
              .join(' '),
          ]
        }),
      ),
    )
  const settledAs = async () => {
    const { maker, taker, long, short } = await bends()
    return { maker: maker === short, taker: taker === long }
  }
  await expect.poll(settledAs, { timeout: 5000 }).toEqual({ maker: true, taker: true })
  evidence.takenAsItsMakerLeft = await bends()
  for (const scales of Object.values(await bends()))
    expect(Math.min(...scales.split(' ').map(Number))).toBeGreaterThan(0)
})

test('5. a capsule’s leaving copy keeps its own cut as the capsule is made shorter', async ({
  page,
}) => {
  // A 144 by 50 capsule of a strength of its own (its filter its own, laid again as it is
  // resized) withdrawn (emerge.ts), its leaving copy held where it starts; the capsule then moved
  // off the copy and made 100 long: the copy's right end shows as it did.
  await fixture(page)
  await page.evaluate(() => {
    const { attachGlass } = (window as unknown as { meniscus: typeof import('../src/index.js') })
      .meniscus
    const element = document.createElement('div')
    element.id = 'withdrawn'
    element.dataset.glass = ''
    element.style.cssText =
      'position:fixed;z-index:1001;left:40px;top:60px;width:144px;height:50px;border-radius:25px;backdrop-filter:var(--glass-regular)'
    document.body.append(element)
    attachGlass(element, { material: 'ios.app.button', strength: 0.8 })
  })
  await refracting(page, 'withdrawn')
  await page.evaluate(() => {
    const { withdraw } = (window as unknown as { meniscus: typeof import('../src/index.js') })
      .meniscus
    delete document.documentElement.dataset.motion
    const pane = document.getElementById('withdrawn')!
    withdraw(pane)
    for (const animation of document
      .querySelector<HTMLElement>('[data-withdrawing]')!
      .getAnimations()) {
      animation.pause()
      animation.currentTime = 0
    }
    pane.style.top = '300px'
  })
  // The copy's right end and the lines outside it.
  const end = { x: 112, y: 54, width: 78, height: 62 },
    before = await settled(page, end)
  await page.evaluate(() => (document.getElementById('withdrawn')!.style.width = '100px'))
  const longest = () =>
    page.evaluate(() =>
      Math.max(
        ...(
          document
            .getElementById('withdrawn')!
            .style.getPropertyValue('border-shape')
            .match(/-?[\d.]+/g) ?? []
        )
          .map(Number)
          .filter((_, n) => n % 2 === 0),
      ),
    )
  await expect.poll(longest, { timeout: 5000 }).toBe(100)
  const after = await settled(page, end)
  let differing = 0
  before.forEach((row, j) => row.forEach((level, i) => (differing += +(level !== after[j]![i]))))
  evidence.leavingCopyCut = { differing }
  expect(differing).toBe(0)
})

test('6. leaving its outline, an iOS capsule gives the element back its own style', async ({
  page,
}) => {
  // Its own shape and layer, one of them important: given back as they were when it is disposed,
  // when transparency is turned off, and when it is made a circle; and disposed, nothing of the
  // glass is left on it or in the page.
  await fixture(page)
  // The svgs filters are laid in: the page's own, and one for each glass's filter (its cut too).
  const filters = () => page.evaluate(() => document.querySelectorAll('svg:has(> filter)').length),
    before = await filters(),
    style = 'border-shape: circle(40%); will-change: opacity !important',
    box = { x: 40, y: 60, width: 300, height: 80 },
    owns = ['border-shape', 'will-change'],
    read: Record<string, unknown> = {}
  const own = async (id: string) => {
    const all = await ownStyle(page, id)
    return Object.fromEntries(owns.map((name) => [name, all[name]]))
  }
  for (const [k, id] of ['disposed', 'opaque', 'circle'].entries()) {
    await glassAt(page, id, { ...box, y: 60 + 100 * k }, { style })
    read[id] = { shaped: await own(id) }
  }
  const unattached = await page.evaluate((style) => {
    const element = document.createElement('div')
    element.style.cssText = style
    return Object.fromEntries(
      [...element.style].map((name) => [
        name,
        [element.style.getPropertyValue(name), element.style.getPropertyPriority(name)],
      ]),
    )
  }, style)
  const all = await ownStyle(page, 'disposed')
  await page.evaluate(() =>
    (window as unknown as Record<string, { dispose(): void }>).disposed!.dispose(),
  )
  read.disposed = { ...(read.disposed as object), left: await own('disposed') }
  const allAfter = await ownStyle(page, 'disposed')
  await page.evaluate(() => (document.documentElement.dataset.opaque = 'true'))
  await expect(page.locator('#opaque')).not.toHaveAttribute('data-refracting', 'true')
  read.opaque = { ...(read.opaque as object), left: await own('opaque') }
  await page.evaluate(() => delete document.documentElement.dataset.opaque)
  await page.evaluate(() => (document.getElementById('circle')!.style.width = '80px'))
  await expect
    .poll(() =>
      page.evaluate(() =>
        document.getElementById('circle')!.style.getPropertyValue('border-shape'),
      ),
    )
    .not.toMatch(/^path\(/)
  read.circle = { ...(read.circle as object), left: await own('circle') }
  evidence.left = { before, read, unattached, all, allAfter }
  for (const id of ['disposed', 'opaque', 'circle']) {
    const { shaped, left } = read[id] as Record<string, Record<string, string[]>>
    expect(shaped!['border-shape']![0]).toMatch(/^path\(/)
    expect(shaped!['will-change']![0]).toMatch(/\btransform\b/)
    expect(left).toEqual({
      'border-shape': unattached['border-shape'],
      'will-change': unattached['will-change'],
    })
  }
  // Disposed, each property of its own as it was before the glass, and nothing else.
  const own0 = Object.fromEntries(
    Object.entries(all).filter(([name]) => !name.startsWith('--') && !owns.includes(name)),
  )
  expect(allAfter).toEqual({ ...own0, ...unattached })
  expect(await filters()).toBe(before + 2)
})

test('7. with the host’s seal on, glass cut to its outline keeps the outline’s partial cover', async ({
  page,
}) => {
  // A capsule and a group of two, over the page and then with the seal the host sets over the
  // window's frost: every device pixel alike, the shoulder's half-covered ones too, but for the
  // seal's own rounding (in linear RGB) of a part-covered pixel, a level at most; sealed after its
  // cut, such a pixel would be made whole.
  await fixture(page)
  await glassAt(page, 'sealed', { x: 40, y: 60, width: 91, height: 50 }, { outside: false })
  await page.evaluate(async () => {
    const { attachGlassGroup } = (
      window as unknown as { meniscus: typeof import('../src/index.js') }
    ).meniscus
    const group = document.createElement('div')
    group.style.cssText = 'position:fixed;z-index:1001;left:40px;top:160px;display:flex;gap:10px'
    group.innerHTML =
      '<div data-glass-shape style="width:60px;height:40px;border-radius:20px"></div>'.repeat(2)
    document.body.append(group)
    attachGlassGroup(group, { material: 'ios.app.button', spacing: 40 })
    while (group.dataset.refracting !== 'true') await new Promise(requestAnimationFrame)
  })
  const boxes = {
    capsule: { x: 30, y: 50, width: 111, height: 70 },
    group: { x: 30, y: 150, width: 150, height: 60 },
  }
  const read: Record<string, { differing: number; most: number }> = {}
  for (const [name, box] of Object.entries(boxes)) {
    const bare = await settled(page, box)
    await page.evaluate(() =>
      document.documentElement.style.setProperty('--seal', 'url(#meniscus-seal)'),
    )
    const sealed = await settled(page, box)
    await page.evaluate(() => document.documentElement.style.removeProperty('--seal'))
    const off = bare.flatMap((row, j) => row.map((level, i) => Math.abs(level - sealed[j]![i]!)))
    read[name] = { differing: off.filter(Boolean).length, most: Math.max(...off) }
  }
  evidence.sealed = read
  expect(Math.max(read.capsule!.most, read.group!.most)).toBeLessThanOrEqual(1)
})

test('7. with the host’s seal on, glass filled with a tone that leaves it part covered is whole', async ({
  page,
}) => {
  // A Mac pane (with no outline of its own) and a capsule (cut to its outline), each filled with a
  // tone whose sums leave it part covered (no curve, no gain), over stripes: with the seal the host
  // sets over the window's frost, nothing of the stripes shows through either's face.
  await fixture(page)
  await page.evaluate(() => {
    const { attachGlass } = (window as unknown as { meniscus: typeof import('../src/index.js') })
      .meniscus
    const ground = document.createElement('div')
    ground.style.cssText =
      'position:fixed;inset:0;z-index:1000;background:repeating-linear-gradient(90deg,#000 0 3px,#fff 3px 6px)'
    document.body.append(ground)
    for (const [id, material, top, height] of [
      ['pane', 'macos.pane', 60, 100],
      ['capsule', 'ios.app.button', 200, 60],
    ] as const) {
      const element = document.createElement('div')
      element.id = id
      element.dataset.glass = ''
      element.style.cssText = `position:fixed;z-index:1001;left:40px;top:${top}px;width:200px;height:${height}px;border-radius:${Math.min(30, height / 2)}px;backdrop-filter:var(--glass-regular)`
      document.body.append(element)
      attachGlass(element, { material }).fill({ curve: [0, 0], gain: 0 })
    }
    document.documentElement.style.setProperty('--seal', 'url(#meniscus-seal)')
  })
  await refracting(page, 'pane', 'capsule')
  const faces = {
    pane: { x: 70, y: 80, width: 140, height: 60 },
    capsule: { x: 80, y: 215, width: 120, height: 30 },
  }
  const spread: Record<string, number> = {}
  for (const [name, box] of Object.entries(faces)) {
    const levels = (await settled(page, box)).flat()
    spread[name] = Math.max(...levels) - Math.min(...levels)
  }
  evidence.sealedTone = spread
  expect(spread).toEqual({ pane: 0, capsule: 0 })
})

/*
 * Along a glass's top (its first seven rows inside, outermost first, its middle the middle
 * column): `full`, how many device pixels about its middle its first row is at least as light as
 * there; `ridge`, for each of the first three rows, how far each way from its middle the lightest
 * of the seven (the outermost of equals) still lies within it.
 */
function lit(rows: number[][]) {
  const width = rows[0]!.length,
    middle = (width - 1) >> 1,
    around = (inside: (i: number) => boolean) => {
      let left = middle,
        right = middle
      if (!inside(middle)) return 0
      while (left > 0 && inside(left - 1)) left--
      while (right < width - 1 && inside(right + 1)) right++
      return right - left + 1
    },
    lightest = rows[0]!.map((_, i) => {
      let row = 0
      for (let j = 1; j < 7; j++) if (rows[j]![i]! > rows[row]![i]!) row = j
      return row
    })
  return {
    full: around((i) => rows[0]![i]! >= rows[0]![middle]!),
    ridge: [1, 2, 3].map((within) => around((i) => lightest[i]! < within) / 2),
  }
}

test('8. a large button is lit along its top and bottom as far as iOS’s, its next rows after it', async ({
  page,
}) => {
  // iOS 27.2's large glass button (91 by 50⅓pt) at 3x over grey 128, read off the native A/B
  // (scripts/native-ab, button.glass.large): its first row full over 43 device pixels along its top
  // and 44 along its bottom, in either appearance; the ridge 26.5, 60.5 and 71.5 pixels each way
  // in the light, 28.5, 61.5 and 71.5 in the dark, top and bottom alike.
  const ios = {
    light: { full: [43, 44], ridge: [26.5, 60.5, 71.5] },
    dark: { full: [43, 44], ridge: [28.5, 61.5, 71.5] },
  }
  const read: Record<string, unknown> = {}
  evidence.lit = read
  for (const theme of ['light', 'dark'] as const) {
    await fixture(page, theme)
    const button = page.getByRole('button', { name: 'Capsule' })
    await expect(button).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
    await button.evaluate((element) =>
      Object.assign(element.style, {
        position: 'fixed',
        left: '40px',
        top: '60px',
        width: '91px',
        minWidth: '0',
        height: '50px',
        minHeight: '50px',
        margin: '0',
        zIndex: '1001',
      }),
    )
    await expect(button).toHaveCSS('border-shape', / 50 /)
    const rows = await settled(page, { x: 40, y: 60, width: 91, height: 50 }),
      top = lit(rows.slice(0, 7)),
      bottom = lit(rows.slice(-7).reverse())
    read[theme] = { top, bottom }
  }
  for (const theme of ['light', 'dark'] as const) {
    const { top, bottom } = read[theme] as Record<'top' | 'bottom', ReturnType<typeof lit>>
    for (const [k, edge] of [top, bottom].entries()) {
      expect(Math.abs(edge.full - ios[theme].full[k]!), `${theme} full`).toBeLessThanOrEqual(3)
      edge.ridge.forEach((half, j) =>
        expect(
          Math.abs(half - ios[theme].ridge[j]!),
          `${theme} ridge ${j + 1}`,
        ).toBeLessThanOrEqual(1),
      )
    }
  }
})

test('8. that light is a capsule button’s own, at 3x', async ({ page, browser }) => {
  // Its glass is its role's but for that light: a capsule button's maps are not those of the
  // role's glass laid on the same border box; a bar's and a round button's are, and a capsule
  // button's on a screen of another ratio. Its maps alone are compared, read once drawn and the
  // same in two reads six frames apart: not how far it has bent in on its spring, nor where its
  // pieces lie (the box, a fraction of a point and all, is laid alike).
  await fixture(page)
  const same = async (page: Page, name: string, role: 'button' | 'group') => {
    const glass = page.getByRole(role, { name })
    await expect(glass).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
    // Its border box and the images of the filter it is drawn through.
    const drawn = () =>
      glass.evaluate((element) => {
        const { width, height } = element.getBoundingClientRect(),
          name = (element as HTMLElement).style.getPropertyValue('--refract').match(/#([^)]+)\)/)
        return JSON.stringify({
          width,
          height,
          maps: [...(document.getElementById(name?.[1] ?? '')?.querySelectorAll('feImage') ?? [])]
            .map((image) => image.getAttribute('href'))
            .join(),
        })
      })
    let last = await drawn()
    await expect
      .poll(
        async () => {
          await frames(page, 6)
          const now = await drawn(),
            steady = now === last
          last = now
          return steady
        },
        { timeout: 10000 },
      )
      .toBe(true)
    const { width, height, maps } = JSON.parse(last) as {
      width: number
      height: number
      maps: string
    }
    // A glass of the role's material laid on that box, and its maps once drawn.
    const meant = await glass.evaluate(
      async (like, [width, height]) => {
        const { attachGlass } = (
          window as unknown as { meniscus: typeof import('../src/index.js') }
        ).meniscus
        const element = document.createElement('div'),
          box = like.getBoundingClientRect()
        element.dataset.glass = ''
        element.style.cssText = `position:fixed;visibility:hidden;left:${box.left}px;top:${box.top}px;box-sizing:border-box;width:${width}px;height:${height}px;border-radius:${getComputedStyle(like).borderTopLeftRadius}`
        document.body.append(element)
        const probe = attachGlass(element, { material: 'ios.app.button' })
        while (element.dataset.refracting !== 'true') await new Promise(requestAnimationFrame)
        const name = element.style.getPropertyValue('--refract').match(/#([^)]+)\)/)![1]!,
          read = [...document.getElementById(name)!.querySelectorAll('feImage')]
            .map((image) => image.getAttribute('href'))
            .join()
        probe.dispose()
        element.remove()
        return read
      },
      [width, height] as const,
    )
    return maps === meant
  }
  const read = {
    capsule: await same(page, 'Capsule', 'button'),
    round: await same(page, 'Add', 'button'),
    bar: await same(page, 'Navigation', 'group'),
    other: false,
  }
  const context = await browser.newContext({ deviceScaleFactor: 2.75 }),
    other = await context.newPage()
  try {
    await open(other, 'buttons', { platform: 'ios' })
    read.other = await same(other, 'Capsule', 'button')
  } finally {
    await context.close()
  }
  evidence.litOwn = read
  expect(read).toEqual({ capsule: false, round: true, bar: true, other: true })
})

test('8. a crest given to a material in place, or swapped, is drawn as it now is', async ({
  page,
}) => {
  // A copy of the app button's material, a 96 by 48 glass of it shown, then its rim given a crest
  // in place and that crest swapped for another: after each change the lens paints, and glass
  // laid then carries, what a copy of the material made then paints and carries; and each change
  // changes what is painted.
  await fixture(page)
  const read = await page.evaluate(async () => {
    const { attachGlass, lens, materials } = (
      window as unknown as { meniscus: typeof import('../src/index.js') }
    ).meniscus
    const { inspect } = window as unknown as {
      inspect: { probe(like: HTMLElement, material: Material): Promise<unknown> }
    }
    const material: Material = {
        ...materials['ios.app.button'],
        rim: { ...materials['ios.app.button'].rim } as Material['rim'],
      },
      shown = document.createElement('div')
    shown.dataset.glass = ''
    shown.style.cssText =
      'position:fixed;z-index:1001;left:40px;top:60px;width:96px;height:48px;border-radius:24px;backdrop-filter:var(--glass-regular)'
    document.body.append(shown)
    attachGlass(shown, { material })
    while (shown.dataset.refracting !== 'true') await new Promise(requestAnimationFrame)
    const maps = (material: Material) =>
      lens(96, 48, 24, material, 'light', undefined)
        .pieces.map((piece) => piece.href)
        .join()
    const lensed: boolean[] = [],
      laid: boolean[] = [],
      painted = [maps(material)]
    for (const level of [10, 20]) {
      const rows = [
        [level, level],
        [level, level],
      ]
      ;(material.rim as { crest?: unknown }).crest = {
        angles: [0, 12],
        depths: [0.3, 3.5],
        rows: [rows, rows],
      }
      const copy = { ...material, rim: { ...material.rim } as Material['rim'] }
      lensed.push(maps(material) === maps(copy))
      laid.push(
        JSON.stringify(await inspect.probe(shown, material)) ===
          JSON.stringify(await inspect.probe(shown, copy)),
      )
      painted.push(maps(copy))
    }
    return { lensed, laid, changed: new Set(painted).size }
  })
  evidence.crestInPlace = read
  expect(read).toEqual({ lensed: [true, true], laid: [true, true], changed: 3 })
})

test('8. a crest of one angle or one depth holds its levels along it', () => {
  // A crest is read between its angles and between its depths; one of a single angle, a single
  // depth or both holds the levels it has: 10, wherever it is drawn in full.
  const level = (angles: number[], depths: number[]) => {
    const rows = angles.map(() => depths.map(() => 10))
    try {
      return crestRim({ angles, depths, rows: [rows, rows] }, 5, 1, false).add
    } catch (error) {
      return String(error)
    }
  }
  const read = [level([0], [0.3, 3.5]), level([0, 12], [0.5]), level([0], [0.5])]
  evidence.singleCrest = read
  expect(read).toEqual([10, 10, 10])
})
