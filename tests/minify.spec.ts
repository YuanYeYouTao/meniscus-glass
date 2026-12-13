import { expect, test, type Page } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { materials } from '../src/materials.js'
import { traced } from './helpers.js'

/*
 * A held lens (`ios.lens`) shows what lies beneath it a little smaller (0.963 about its middle) and
 * pushed outward by its depth (ios.ts, segmentBend), as the dragged selection lens of iOS 26 was
 * measured (a 32pt track under a 44pt capsule appears 26pt tall and centred). Its face reaches
 * past its own box, which a backdrop filter alone does not see. Failure cases, written before the
 * engine:
 *   1. the face mirrors: over a ramp rising rightward under a 142 × 44 capsule, along its middle
 *      from the centre to the rim, what a pixel shows does not lie at c + (p − c)/0.963 − D(d)
 *      (c the centre, D the bend at its depth, outward), within 1.2 pt; near its edge the face
 *      shows the box's inside instead of what lies beyond;
 *   2. the track is not minified: a 32pt band under a 44pt capsule does not appear 26 ± 1 pt tall
 *      and centred within 0.5 pt;
 *   3. the host's look moves: with a veil of its own (white at 0.5) and a shadow, the face over a
 *      flat grey is not the veil laid over the glass (0.5·255 + 0.5·grey, within 2.5
 *      levels), or the shadow below it or the page 3pt outside it differs by more than 1 level from
 *      the same element without glass;
 *   4. layout moves: the element's box is not where it was before it became glass;
 *   5. a stretched lens breaks: a dynamic lens made at 100pt wide and stretched to 142pt does not
 *      keep showing what lies beyond its box (what it shows along its middle turns back), or its
 *      rim is not on its new edge (over a flat grey, the outermost pixel down its side not 15
 *      levels of green below the face: the fringe there is short of blue and green), or anything
 *      is drawn outside it;
 *   6. disposing leaves something behind: the page does not hold the same elements as before, or
 *      the element's own style is not what it was; or a pressed glass given a strength below nothing, then
 *      nothing (a spring past its rest, then at rest), is still marked `data-refracting`;
 *   7. the glass takes the pointer: the point in its middle does not hit the element;
 *   8. a layout shift leaves the glass behind: over a flat grey, once an element in flow is moved
 *      70pt down by the box before it growing, or an absolutely placed one 100pt across by its
 *      containing block widening (it keeps to the right), the rim on its right side is not drawn
 *      (15 levels below its face) where it now is, or the page at its left side's middle where it
 *      was is not the bare grey (within 1);
 *   9. a held lens dragged makes work each frame: over 30 frames, each moving a pressed dynamic
 *      lens 3pt across (its transform) and setting its pressure, as a thumb's spring does, the
 *      page lays out or works out its styles from within a script (a Chromium trace's Layout or
 *      UpdateLayoutTree inside a script's run), or its maps are laid again (any x, y, width or
 *      height written to its filter), or at the start of any frame its glass is not under it as
 *      it was drawn in the frame before (the plate's box less the element's, as at the first);
 *  10. a transformed page leaves the glass behind: over a flat grey, once an element in flow or
 *      an absolutely placed one is glass, an ancestor mirrored (scaleX(−1)) or the element scaled
 *      itself (1.5), and the glass measured again twice without the element moving (its class
 *      set), the rim is not drawn (15 levels below its face) at both its sides, or along the line
 *      through its middle the page beyond it is not the bare grey (within 1).
 * Every number read is written as the test's output (minify.json).
 */
const evidence: Record<string, unknown> = {}
test.afterAll(async () => {
  await writeFile(test.info().outputPath('minify.json'), JSON.stringify(evidence, null, 2) + '\n')
})
test.use({ deviceScaleFactor: 2 })

const x0 = 100,
  y0 = 100,
  m = 0.963
// ios.lens: no blur, no tone of its own, bending outward by depth (ios.ts, segmentBend).
const tone = (level: number) => level
const profile = materials['ios.lens'].bend.profile
const points = profile.law === 'points' ? profile.points : []
const bend = (d: number) => {
  const k = points.findIndex(([depth]) => depth >= d)
  if (k < 0) return 0
  if (k === 0) return points[0]![1]
  const [d0, v0] = points[k - 1]!,
    [d1, v1] = points[k]!
  return v0 + ((v1 - v0) * (d - d0)) / (d1 - d0)
}

async function open(page: Page, query: Record<string, string | number>, dynamic = false) {
  const search = new URLSearchParams(
    Object.entries({ material: 'ios.lens', ...query }).map(([key, value]) => [key, String(value)]),
  )
  if (dynamic) search.set('dynamic', '1')
  await page.goto(`/materials.html?${search}`)
  if (dynamic)
    await page.evaluate(() =>
      (window as unknown as { glass: { setStrength(value: number): void } }).glass.setStrength(1),
    )
  await expect(page.locator('[data-glass]')).toHaveAttribute('data-refracting', 'true', {
    timeout: 5000,
  })
  await page.waitForTimeout(150)
}

// The page's pixels around the glass, read at the device's own; `at` takes CSS px.
const clip = { x: x0 - 20, y: y0 - 20, width: 200, height: 90 }
async function pixels(page: Page, area = clip) {
  const png = await page.screenshot({ clip: area, scale: 'device' })
  const { scale, data, width } = await page.evaluate(
    async (src) => {
      const image = new Image()
      image.src = src
      await image.decode()
      const canvas = new OffscreenCanvas(image.width, image.height),
        context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      return {
        scale: devicePixelRatio,
        width: image.width,
        data: [...context.getImageData(0, 0, image.width, image.height).data],
      }
    },
    `data:image/png;base64,${png.toString('base64')}`,
  )
  return (x: number, y: number) => {
    const k = (Math.floor((y - area.y) * scale) * width + Math.floor((x - area.x) * scale)) * 4
    return data[k + 1]!
  }
}

// Along the middle of a capsule `w` wide over a ramp rising rightward from its left edge: where
// each device pixel from the centre to the rim samples (pt from the left edge), and where it should.
async function across(page: Page, w: number, h: number, base: number, slope: number) {
  const at = await pixels(page),
    centre = w / 2,
    read: [number, number, number][] = []
  for (let p = centre + 0.25; p < w; p += 0.5) {
    const d = w - p
    // Not where the rim and its dark line lie.
    if (d < 1.6) continue
    const shown = (at(x0 + p, y0 + h / 2) - base) / slope
    read.push([p, shown, centre + (p - centre) / m - bend(d)])
  }
  return read
}

// The bend as iOS 27.2's held lens was read (scripts/native-ab, over fringes): the table itself,
// which the cases below read their expectations from.
test('0. the bend is the one measured', () => {
  for (const [depth, pushed] of [
    [2.5, -2.26],
    [4.833, -3.39],
    [8.167, -2.49],
    [15.167, -1.22],
    [22, 0],
  ] as const)
    expect(bend(depth), `${depth}pt in`).toBeCloseTo(pushed, 2)
})

test('1. the face shows what lies beyond the box, minified, up to the band', async ({ page }) => {
  const base = 20,
    slope = 1.4
  await open(page, { w: 142, h: 44, r: 22, backdrop: 'ramp', axis: 'x', base, slope })
  const read = await across(page, 142, 44, base, slope)
  evidence['face across'] = read
  for (const [p, shown, meant] of read)
    expect(Math.abs(shown - meant), `at ${p.toFixed(2)}pt`).toBeLessThanOrEqual(1.2)
})

test('2. a 32pt track under a 44pt lens appears 26pt tall and centred', async ({ page }) => {
  const low = 40,
    high = 200
  await open(page, { w: 142, h: 44, r: 22, backdrop: 'track', height: 32, low, high })
  const at = await pixels(page),
    half = tone((low + high) / 2)
  // Where the column through the middle crosses half way, read straight between device pixels.
  const levels = Array.from({ length: 88 }, (_, j) => at(x0 + 71, y0 + (j + 0.5) / 2))
  const crossings: number[] = []
  for (let j = 4; j < 83; j++) {
    const a = levels[j]!,
      b = levels[j + 1]!
    if ((a - half) * (b - half) < 0) crossings.push((j + 0.5 + (half - a) / (b - a)) / 2)
  }
  evidence.track = { crossings, levels }
  expect(crossings).toHaveLength(2)
  const [top, bottom] = crossings as [number, number]
  expect(Math.abs(bottom - top - 26), 'height').toBeLessThanOrEqual(1)
  expect(Math.abs((top + bottom) / 2 - 22), 'centre').toBeLessThanOrEqual(0.5)
})

test("3. the element's own veil and shadow stay as they were", async ({ page }) => {
  const grey = 100
  await open(page, { w: 142, h: 44, r: 22, backdrop: 'flat', grey })
  await page.evaluate(() => {
    const element = document.querySelector<HTMLElement>('[data-glass]')!
    element.style.background = 'rgb(255 255 255 / 0.5)'
    element.style.boxShadow = '0 4px 6px rgb(0 0 0 / 0.6)'
  })
  await page.waitForTimeout(100)
  const glass = await pixels(page)
  await page.evaluate(() => (window as unknown as { glass: { dispose(): void } }).glass.dispose())
  await page.waitForTimeout(100)
  const bare = await pixels(page)
  const points = { below: [x0 + 71, y0 + 44 + 3], left: [x0 - 3, y0 + 22] } as const
  const around = Object.fromEntries(
    Object.entries(points).map(([name, [x, y]]) => [name, [glass(x, y), bare(x, y)]]),
  )
  const face = glass(x0 + 71, y0 + 22),
    meant = 0.5 * 255 + 0.5 * tone(grey)
  evidence.look = { face, meant, around }
  expect(Math.abs(face - meant)).toBeLessThanOrEqual(2.5)
  for (const [name, [withGlass, without]] of Object.entries(around))
    expect(Math.abs(withGlass! - without!), name).toBeLessThanOrEqual(1)
})

test('4. its box stays where it was', async ({ page }) => {
  await open(page, { w: 142, h: 44, r: 22 })
  const boxes = await page.evaluate(async () => {
    const { attachGlass } = (window as unknown as { meniscus: typeof import('../src/index.js') })
      .meniscus
    const element = document.createElement('div')
    element.dataset.glass = ''
    element.style.cssText = 'left:400px;top:400px;width:142px;height:44px;border-radius:22px'
    document.body.append(element)
    const before = element.getBoundingClientRect().toJSON()
    attachGlass(element, { material: 'ios.lens' })
    while (element.dataset.refracting !== 'true') await new Promise(requestAnimationFrame)
    return { before, after: element.getBoundingClientRect().toJSON() }
  })
  evidence.boxes = boxes
  expect(boxes.after).toEqual(boxes.before)
})

test('5. made at 100pt and stretched to 142pt, it still shows what lies beyond', async ({
  page,
}) => {
  const base = 20,
    slope = 1.4
  await open(page, { w: 100, h: 44, r: 22, backdrop: 'ramp', axis: 'x', base, slope }, true)
  await page.evaluate(() => {
    document.querySelector<HTMLElement>('[data-glass]')!.style.width = '142px'
  })
  await page.waitForTimeout(200)
  const read = await across(page, 142, 44, base, slope),
    at = await pixels(page)
  // Each pixel shows what lies further out than the one before it.
  const face = read
  const turns = face.filter(([, shown], k) => k > 0 && shown < face[k - 1]![1] - 1)
  const outside = at(x0 + 142 + 3, y0 + 22) - (base + slope * (142 + 3))
  // The rim, over a flat grey (the ramp's bright end would clip it at white).
  await page.evaluate(() => {
    document.querySelector('canvas')!.remove()
    document.body.style.background = 'rgb(100 100 100)'
  })
  await page.waitForTimeout(100)
  const flat = await pixels(page),
    rim = flat(x0 + 142 - 0.25, y0 + 22) - flat(x0 + 142 - 6, y0 + 22)
  evidence.stretched = { read, rim, outside }
  expect(turns, 'what the face shows turns back').toEqual([])
  expect(face.at(-1)![1], 'reaches past the box').toBeGreaterThan(142)
  expect(rim, 'the rim on the new edge').toBeLessThanOrEqual(-15)
  expect(Math.abs(outside), 'nothing outside').toBeLessThanOrEqual(1)
})

test('6. disposing leaves the page and the element as they were', async ({ page }) => {
  await open(page, { w: 142, h: 44, r: 22 })
  const read = await page.evaluate(async () => {
    const { attachGlass } = (window as unknown as { meniscus: typeof import('../src/index.js') })
      .meniscus
    const element = document.createElement('div')
    element.dataset.glass = ''
    element.style.cssText = 'left:400px;top:400px;width:142px;height:44px;border-radius:22px'
    document.body.append(element)
    const before = { elements: document.querySelectorAll('*').length, style: element.style.cssText }
    const glass = attachGlass(element, { material: 'ios.lens' })
    while (element.dataset.refracting !== 'true') await new Promise(requestAnimationFrame)
    const attached = document.querySelectorAll('*').length
    glass.dispose()
    return {
      before,
      attached,
      after: { elements: document.querySelectorAll('*').length, style: element.style.cssText },
    }
  })
  evidence.dispose = read
  expect(read.after).toEqual(read.before)
})

test('6. a strength that dips below nothing still lets a pressed glass go quiet', async ({
  page,
}) => {
  await open(page, { w: 142, h: 44, r: 22 })
  const left = await page.evaluate(async () => {
    const { attachGlass } = (window as unknown as { meniscus: typeof import('../src/index.js') })
      .meniscus
    const element = document.createElement('div')
    element.dataset.glass = ''
    element.style.cssText = 'left:400px;top:400px;width:142px;height:44px;border-radius:22px'
    document.body.append(element)
    const glass = attachGlass(element, { material: 'ios.lockSheet', dynamic: true })
    glass.setStrength(1)
    while (element.dataset.refracting !== 'true') await new Promise(requestAnimationFrame)
    // A spring past its rest (the lock sheet's, #13), then at rest.
    glass.setStrength(-0.004)
    glass.setStrength(0)
    for (let k = 0; k < 3; k++) await new Promise(requestAnimationFrame)
    return element.dataset.refracting
  })
  expect(left, 'data-refracting once at rest').toBeUndefined()
})

test('7. the point in its middle hits the element', async ({ page }) => {
  await open(page, { w: 142, h: 44, r: 22 })
  const hit = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x!, y!) === document.querySelector('[data-glass]'),
    [x0 + 71, y0 + 22],
  )
  expect(hit).toBe(true)
})

for (const flow of ['in flow', 'absolutely placed'] as const)
  test(`8. a layout shift moves its glass with it (${flow})`, async ({ page }) => {
    const grey = 100
    await open(page, { w: 142, h: 44, r: 22, backdrop: 'flat', grey })
    // Where its right side's middle was and is, once the page around it has moved it.
    const moved = await page.evaluate(async (flow) => {
      const { attachGlass } = (window as unknown as { meniscus: typeof import('../src/index.js') })
        .meniscus
      const frame = () => new Promise(requestAnimationFrame)
      const host = document.createElement('div'),
        spacer = document.createElement('div'),
        element = document.createElement('div')
      host.style.cssText = 'position:absolute;left:400px;top:300px;width:300px;height:200px'
      spacer.style.height = '20px'
      element.dataset.glass = ''
      element.style.cssText =
        flow === 'in flow'
          ? 'position:relative;width:142px;height:44px;border-radius:22px'
          : 'position:absolute;right:20px;top:40px;width:142px;height:44px;border-radius:22px'
      host.append(spacer, element)
      document.body.append(host)
      attachGlass(element, { material: 'ios.lens' })
      while (element.dataset.refracting !== 'true') await frame()
      const side = () => {
        const box = element.getBoundingClientRect()
        return { left: box.left, right: box.right, y: box.top + box.height / 2 }
      }
      const before = side()
      if (flow === 'in flow') spacer.style.height = '90px'
      else host.style.width = '400px'
      for (let k = 0; k < 3; k++) await frame()
      return { before, after: side() }
    }, flow)
    await page.waitForTimeout(100)
    const area = { x: 380, y: 280, width: 440, height: 240 },
      at = await pixels(page, area),
      { before, after } = moved
    const rim = at(after.right - 0.25, after.y) - at(after.right - 30, after.y),
      left = at(before.left + 0.25, before.y)
    evidence[`shift/${flow}`] = { moved, rim, left }
    expect(rim, 'the rim where it is').toBeLessThanOrEqual(-15)
    expect(Math.abs(left - grey), 'nothing where it was').toBeLessThanOrEqual(1)
  })

test('9. dragged, it neither forces a layout nor lays its maps again each frame', async ({
  page,
  browser,
}) => {
  await open(page, { w: 142, h: 44, r: 22 }, true)
  const { result, layout, style } = await traced(browser, page, () =>
    page.evaluate(async () => {
      const element = document.querySelector<HTMLElement>('[data-glass]')!,
        plate = document.querySelector<HTMLElement>('[data-glass-plate]')!,
        { glass } = window as unknown as { glass: { setStrength(value: number): void } }
      let written = 0
      new MutationObserver((records) => (written += records.length)).observe(document.body, {
        subtree: true,
        attributes: true,
        attributeFilter: ['x', 'y', 'width', 'height'],
      })
      const offsets: number[][] = []
      for (let k = 1; k <= 30; k++)
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => {
            const a = plate.getBoundingClientRect(),
              b = element.getBoundingClientRect()
            offsets.push([a.left - b.left, a.top - b.top, a.width - b.width, a.height - b.height])
            element.style.transform = `translateX(${3 * k}px)`
            glass.setStrength(1 - k / 100)
            resolve()
          }),
        )
      await new Promise(requestAnimationFrame)
      return { written, offsets }
    }),
  )
  const { written, offsets } = result as { written: number; offsets: number[][] }
  evidence.drag = { written, layout, style, offsets }
  expect(layout.forced + style.forced, 'forced layouts and style updates').toBe(0)
  expect(written, 'maps laid again').toBe(0)
  for (const offset of offsets)
    offset.forEach((value, k) =>
      expect(Math.abs(value - offsets[0]![k]!)).toBeLessThanOrEqual(0.02),
    )
})

for (const flow of ['in flow', 'absolutely placed'] as const)
  for (const transform of ['a mirrored ancestor', 'scaled itself'] as const)
    test(`10. under ${transform}, its glass stays on it (${flow})`, async ({ page }) => {
      const grey = 100
      await open(page, { w: 142, h: 44, r: 22, backdrop: 'flat', grey })
      // Its box as drawn once transformed and measured again twice, and the plate's less it.
      const drawn = await page.evaluate(
        async ([flow, transform]) => {
          const { attachGlass } = (
            window as unknown as { meniscus: typeof import('../src/index.js') }
          ).meniscus
          const frames = async (n: number) => {
            for (let k = 0; k < n; k++) await new Promise(requestAnimationFrame)
          }
          const host = document.createElement('div'),
            spacer = document.createElement('div'),
            element = document.createElement('div')
          host.style.cssText = 'position:absolute;left:400px;top:300px;width:300px;height:200px'
          spacer.style.height = '20px'
          element.style.cssText =
            flow === 'in flow'
              ? 'position:relative;width:142px;height:44px;border-radius:22px'
              : 'position:absolute;right:20px;top:40px;width:142px;height:44px;border-radius:22px'
          host.append(spacer, element)
          document.body.append(host)
          attachGlass(element, { material: 'ios.lens' })
          while (element.dataset.refracting !== 'true') await frames(1)
          await frames(3)
          if (transform === 'a mirrored ancestor') host.style.transform = 'scaleX(-1)'
          else element.style.scale = '1.5'
          await frames(3)
          for (const name of ['marked', 'marked again']) {
            element.className = name
            await frames(3)
          }
          const box = element.getBoundingClientRect(),
            plate = host.querySelector('[data-glass-plate]')!.getBoundingClientRect()
          return {
            left: box.left,
            right: box.right,
            y: box.top + box.height / 2,
            plate: [plate.left - box.left, plate.top - box.top, plate.right - box.right],
          }
        },
        [flow, transform] as const,
      )
      await page.waitForTimeout(100)
      const at = await pixels(page, { x: 0, y: 200, width: 1100, height: 400 }),
        // The darkest of its outer 3pt (scaled, its rim is wider), less its face 30pt in.
        rim = (edge: number, inward: number) =>
          Math.min(
            ...[0.25, 0.75, 1.25, 1.75, 2.25, 2.75].map((d) => at(edge + inward * d, drawn.y)),
          ) - at(edge + inward * 30, drawn.y),
        rims = [rim(drawn.left, 1), rim(drawn.right, -1)],
        beyond: number[] = []
      // Clear of the face's reach past its box (the plate's margin, ios.lens's pad).
      for (let x = 0.25; x < 1100; x += 0.5)
        if (x < drawn.left - 10 || x > drawn.right + 10) beyond.push(at(x, drawn.y) - grey)
      const worst = beyond.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0)
      evidence[`transformed/${transform}/${flow}`] = { drawn, rims, worst }
      expect(
        rims[0],
        `the rim at its left (plate less its box ${drawn.plate})`,
      ).toBeLessThanOrEqual(-15)
      expect(
        rims[1],
        `the rim at its right (plate less its box ${drawn.plate})`,
      ).toBeLessThanOrEqual(-15)
      expect(Math.abs(worst), 'the page beyond it').toBeLessThanOrEqual(1)
    })
