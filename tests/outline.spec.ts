import { expect, test, type Page } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import type { Material } from '../src/material.js'
import { outline, reach } from '../src/outline.js'
import { open } from './helpers.js'

/*
 * iOS's glass capsule turns its corners continuously (outline.ts; measured against iOS 27.2 at 3x:
 * scripts/native-ab, issue #20), and draws all of itself to that outline: its glass, the lines
 * outside it and where it is hit. Failure cases:
 *   1. the outline is not iOS's: a capsule's side bends from other than 1.52866 radii from its end,
 *      or its shoulder leaves the measured curve (its points, read off iOS's glass) by more than a
 *      thousandth of a radius; a side as long as its radius is not a circle's half; a side between
 *      the two is not between them; a corner of no radius is not square;
 *   2. an iOS glass capsule is drawn to the circle's arc: where the arc and iOS's outline are more
 *      than three quarters of a device pixel apart, over flat grey its glass shows inside iOS's
 *      outline, or its own outside it (a material with no lines outside: the grey within a level;
 *      the button's own: its line, darker than the grey), or the button is hit outside it; or its
 *      lines darken its shoulder (dark, where none lies along its top: its outermost row, partly
 *      covered, more than 3 levels off the same glass's with no lines);
 *   3. a circle is drawn otherwise than it was: an iOS glass circle's pixels differ from those of
 *      the same glass with round corners, or it is given a shape of its own;
 *   4. the Mac's capsule leaves its arc: it is given a shape, or is not hit just within the arc;
 *   5. a capsule made longer or shorter keeps the outline of the size it was;
 *   6. disposing leaves anything: the element's own style is not as it was, or a filter stays.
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
type Change = { outside?: false; corner?: false }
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
      element.style.cssText = `position:fixed;z-index:1001;left:${box.x}px;top:${box.y}px;width:${box.width}px;height:${box.height}px;border-radius:${Math.min(box.width, box.height) / 2}px;backdrop-filter:var(--glass-regular)`
      document.body.append(element)
      ;(window as unknown as Record<string, unknown>)[id] = attachGlass(element, { material })
    },
    [id, box, change] as const,
  )
  await expect(page.locator(`#${id}`)).toHaveAttribute('data-refracting', 'true', {
    timeout: 5000,
  })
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
  await page.waitForTimeout(300)
  const { gap, inside } = shoulderPixels(box.width, box.height, r)
  const corner = { x: box.x, y: box.y, width: r * 1.6, height: r }
  const bare = await greens(page, corner),
    lined = await greens(page, { ...corner, y: 260 })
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
  await open(page, 'buttons', { platform: 'ios' })
  const button = page.getByRole('button', { name: 'Capsule' })
  await expect(button).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
  const drawn = await button.evaluate((element) => ({
    shape: getComputedStyle(element).getPropertyValue('border-shape'),
    press: getComputedStyle(element, '::after').getPropertyValue('border-shape'),
    width: element.getBoundingClientRect().width,
    height: element.getBoundingClientRect().height,
  }))
  evidence.button = drawn
  expect(drawn.shape).toMatch(/^path\(/)
  expect(drawn.press).toBe(drawn.shape)
})

test('2. its lines lie down its sides, not over its shoulders', async ({ page }) => {
  // Dark, the button draws no line along its top: its shoulder's outermost row, partly covered,
  // reads as it does with no lines at all.
  await fixture(page, 'dark')
  const box = { x: 40, y: 60, width: 400, height: 120 },
    r = 60
  await glassAt(page, 'bare', box, { outside: false })
  await glassAt(page, 'lined', { ...box, y: 260 })
  await page.waitForTimeout(300)
  const corner = { x: box.x, y: box.y, width: r * 1.6, height: r }
  const bare = await greens(page, corner),
    lined = await greens(page, { ...corner, y: 260 })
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

test('3. an iOS glass circle is drawn as it was', async ({ page }) => {
  await fixture(page)
  const box = { x: 40, y: 60, width: 120, height: 120 }
  await glassAt(page, 'circle', box)
  await glassAt(page, 'round', { ...box, x: 240 }, { corner: false })
  await page.waitForTimeout(300)
  const shape = await page.evaluate(() =>
    getComputedStyle(document.getElementById('circle')!).getPropertyValue('border-shape'),
  )
  const circle = await greens(page, box),
    round = await greens(page, { ...box, x: 240 })
  let differing = 0
  circle.forEach((row, j) => row.forEach((level, i) => (differing += +(level !== round[j]![i]))))
  evidence.circle = { shape, differing }
  expect(shape).toBe('none')
  expect(differing).toBe(0)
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
    await page.waitForTimeout(200)
    const { gap, inside } = shoulderPixels(width, box.height, r),
      // The top-right shoulder, read mirrored.
      right = { x: box.x + width - r * 1.6, y: box.y, width: r * 1.6, height: r },
      rows = (await greens(page, right)).map((row) => row.reverse()),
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

test('6. disposing an iOS capsule leaves the element and the page as they were', async ({
  page,
}) => {
  await fixture(page)
  const before = await page.evaluate(() => document.querySelectorAll('filter').length)
  await glassAt(page, 'gone', { x: 40, y: 60, width: 300, height: 80 })
  const after = await page.evaluate(() => {
    const element = document.getElementById('gone')!,
      shaped = getComputedStyle(element).getPropertyValue('border-shape'),
      own = element.getAttribute('style')
    ;(window as unknown as Record<string, { dispose(): void }>).gone!.dispose()
    return {
      shaped,
      own,
      style: element.getAttribute('style'),
      shape: getComputedStyle(element).getPropertyValue('border-shape'),
      filters: document.querySelectorAll('filter').length,
    }
  })
  evidence.disposed = { before, ...after }
  expect(after.shaped).toMatch(/^path\(/)
  expect(after.style).toBe(
    'position: fixed; z-index: 1001; left: 40px; top: 60px; width: 300px; height: 80px; border-radius: 40px; backdrop-filter: var(--glass-regular);',
  )
  expect(after.shape).toBe('none')
  expect(after.filters).toBe(before)
})
