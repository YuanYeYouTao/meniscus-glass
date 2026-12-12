import { expect, test, type Page } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { rimShade } from '../src/lens.js'

/*
 * Shape fusion (SwiftUI's GlassEffectContainer(spacing:)): the members of a glass group declare
 * shapes and one plate behind them is their glass, painted from the smooth minimum of their
 * distance fields, k = spacing / 4 (demo/fusion.ts: two 64 × 44 capsules, spacing 40, the macOS
 * Dock's glass, light). Failure cases, written before the engine:
 *   1. a lone member is not the glass it would be alone: two members a spacing and more apart
 *      differ from the same two as lone attachGlass glass by more than 2 levels at any pixel (rim
 *      included) off the device pixel their outline crosses, or by more than 24 on it (their maps
 *      are the same; there the coverage image and Chromium's rounded clip anti-alias the edge
 *      differently, up to 11 levels over the grey and 20 over the ramp), over a flat grey (the
 *      Dock's table rim, the platter's lift rim) and over a ramp;
 *   2. they bulge too early, or not at all: at a gap of 0.55 of the spacing the gap's middle is not
 *      the bare backdrop (flat grey 21, within 1 level), or 2pt out from each facing side is not
 *      glass (at least 10 levels above the grey), or 1.5pt out from a far side is not bare;
 *   3. no bridge: at a gap of 0.3 of the spacing the gap's middle is not the glass's face (the
 *      Dock's tone of the grey within 2.5 levels);
 *   4. glass outside the merged outline: 3pt outside the analytic smooth-minimum outline, along the
 *      bridge's top and bottom, the page is not the bare grey within 1 level;
 *   5. the rim breaks on the bridge or seams: along the bridge's top outline (where it faces within
 *      30° of up) the outermost wholly covered device pixel is not the Dock's rim at the field's
 *      angle and depth there ((1 − mix)·face + added, over mid grey) within 4 levels, or along two
 *      rows across both members and the bridge adjacent device pixels step by more than 6;
 *   6. the bridge bends the wrong way: over a ramp, what each pixel down the bridge shows differs
 *      from where the field sends it (depth −d/|∇d|, along the normal of the field, D of the
 *      material) by more than 1pt;
 *   7. a split leaves islands: over the spring's frames of a split the coverage's connected parts
 *      run 1 … 1 then 2 … 2: never 0 or 3, never back to 1 (and a merge, 2 then 1);
 *   8. the glass and its members go out of step: at any frame of a split the shapes the plate shows
 *      differ from the members' drawn boxes by more than 0.5pt, or a frame waits more than 50ms
 *      (a map painted while it plays);
 *   9. a member's content is filtered: the device pixels its opaque label wholly covers differ from
 *      the same pixels once the group is disposed (text drawn in greyscale, as the Mac draws it:
 *      Chromium on Linux draws text in a layer over glass in greyscale and in the page's own layer
 *      by subpixel, which tells layers apart, not filters);
 *  10. the plate takes the pointer: the middle of a bridge does not hit the group's own element,
 *      or a member's middle does not hit the member;
 *  11. it degrades wrong: with `data-opaque="true"` the plate keeps a backdrop filter; without GPU
 *      compositing it still displaces, or loses its tone or its outline (the bridge's middle not
 *      the face, 3pt outside not bare); with reduced motion a move does not land at once;
 *  12. disposing leaves something: the page's elements, the group's and the members' own style
 *      are not what they were before it was attached;
 *  13. React: `<GlassGroup spacing material>` does not join two members a third of its spacing
 *      apart, or leaves a plate or a filter once unmounted;
 *  14. a static group paints again: the same shapes, spacing, material and theme paint a second
 *      map;
 *  15. a group's map depends on which material was painted before it: on a fresh page the maps of
 *      `macos.control`, `macos.pane` and `macos.dock` (their rims' widths and reach differ) for the
 *      same shapes and spacing differ from the maps the same material gives once the others have
 *      been painted first, or, once the page is shown at 1x, from the map a page opened at 1x
 *      paints;
 *  16. a layout shift leaves the glass behind: over a flat grey, once a group in flow is moved 60pt
 *      down by the box before it growing, or an absolutely placed one 100pt across by its
 *      containing block widening (it keeps to the right), its first member's middle is not the
 *      Dock's face of the grey (within 2.5) where it now is, or not the bare grey (within 1)
 *      where it was;
 *  17. a rim table's own bottom rows (RimTable.below) reach a straight side: at a level normal the
 *      four quadrants a lone glass writes are not lit alike (a fused glass writes the first).
 * Every number read is written as the test's output (fusion.json).
 */
const evidence: Record<string, unknown> = {}
test.afterAll(async () => {
  await writeFile(test.info().outputPath('fusion.json'), JSON.stringify(evidence, null, 2) + '\n')
})
// Text in greyscale, as on the Mac (9).
test.use({ deviceScaleFactor: 2, launchOptions: { args: ['--disable-lcd-text'] } })

const x0 = 100,
  y0 = 100,
  w = 64,
  h = 44,
  r = 22,
  spacing = 40,
  k = spacing / 4
// The light Dock's tone of a grey, and its lens.
const dock = (level: number) => 48.4 + 0.695 * level
const lens = (d: number) => (d >= 13 ? 0 : 25.5 * (Math.exp(-d / 4) - Math.exp(-13 / 4)))

// The field, as the design states it: each capsule's distance, joined by the normalised quadratic
// smooth minimum.
interface Box {
  x: number
  y: number
  w: number
  h: number
}
const boxes = (gap: number): Box[] => [
  { x: x0, y: y0, w, h },
  { x: x0 + w + gap, y: y0, w, h },
]
const rounded = (px: number, py: number, box: Box) => {
  const qx = Math.abs(px - (box.x + box.w / 2)) - box.w / 2 + r,
    qy = Math.abs(py - (box.y + box.h / 2)) - box.h / 2 + r
  return (qx > 0 && qy > 0 ? Math.hypot(qx, qy) : Math.max(qx, qy)) - r
}
const smin = (a: number, b: number) => {
  const t = Math.max(4 * k - Math.abs(a - b), 0) / (4 * k)
  return Math.min(a, b) - t * t * k
}
const field = (gap: number) => (px: number, py: number) =>
  boxes(gap)
    .map((box) => rounded(px, py, box))
    .reduce(smin)
// Where the outline crosses the column `px`, above the middle (bisected).
const top = (gap: number, px: number) => {
  const d = field(gap)
  let inside = y0 + h / 2,
    outside = y0 - 10
  for (let step = 0; step < 40; step++) {
    const middle = (inside + outside) / 2
    if (d(px, middle) < 0) inside = middle
    else outside = middle
  }
  return (inside + outside) / 2
}

const middle = (gap: number) => x0 + w + gap / 2

async function open(page: Page, query: Record<string, string | number>) {
  const search = new URLSearchParams(
    Object.entries({ spacing, w, h, r, x: x0, y: y0, ...query }).map(([key, value]) => [
      key,
      String(value),
    ]),
  )
  await page.goto(`/fusion.html?${search}`)
  const glass = query.scene === 'singles' ? '[data-glass]' : '#group'
  await expect(page.locator(glass).first()).toHaveAttribute('data-refracting', 'true', {
    timeout: 5000,
  })
  for (const element of await page.locator(glass).all())
    await expect(element).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
  await page.waitForTimeout(200)
}

// The page's pixels around the group, read at the device's own; `at` takes CSS px.
const clip = { x: x0 - 20, y: y0 - 20, width: 2 * w + 48 + 40, height: h + 40 }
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
  const at = (x: number, y: number) =>
    data[(Math.floor((y - area.y) * scale) * width + Math.floor((x - area.x) * scale)) * 4 + 1]!
  return { at, data, width, scale }
}

for (const [material, backdrop] of [
  ['macos.dock', { backdrop: 'flat', grey: 128 }],
  ['ios.platter', { backdrop: 'flat', grey: 128 }],
  ['macos.dock', { backdrop: 'ramp', base: 20, slope: 3 }],
] as const)
  test(`1. ${material} over ${backdrop.backdrop}: lone members are lone glass`, async ({
    page,
  }) => {
    const query = { material, gap: 48, ...backdrop }
    await open(page, { ...query, scene: 'singles' })
    const alone = await pixels(page)
    await open(page, { ...query, scene: 'group' })
    const grouped = await pixels(page)
    // Each device pixel's distance from the members' outline, in device pixels.
    const d = field(query.gap)
    let most = 0,
      edge = 0
    grouped.data.forEach((value, index) => {
      if (index % 4 !== 1) return
      const step = Math.abs(value - alone.data[index]!),
        k = (index - 1) / 4,
        x = clip.x + ((k % grouped.width) + 0.5) / grouped.scale,
        y = clip.y + (Math.floor(k / grouped.width) + 0.5) / grouped.scale
      if (Math.abs(d(x, y)) * grouped.scale < 1) edge = Math.max(edge, step)
      else most = Math.max(most, step)
    })
    evidence[`alone ${material} ${backdrop.backdrop}`] = { most, edge }
    expect(most).toBeLessThanOrEqual(2)
    expect(edge).toBeLessThanOrEqual(24)
  })

test('2. at 0.55 of the spacing the facing sides bulge and the gap stays open', async ({
  page,
}) => {
  const gap = 0.55 * spacing,
    grey = 21
  await open(page, { gap, backdrop: 'flat', grey })
  const { at } = await pixels(page),
    row = y0 + h / 2
  const read = {
    gap: at(middle(gap), row),
    facing: [at(x0 + w + 2, row), at(x0 + w + gap - 2, row)],
    far: [at(x0 - 1.5, row), at(x0 + 2 * w + gap + 1.5, row)],
  }
  evidence.bulge = read
  expect(Math.abs(read.gap - grey), 'the gap').toBeLessThanOrEqual(1)
  for (const level of read.facing) expect(level - grey, 'facing').toBeGreaterThanOrEqual(10)
  for (const level of read.far) expect(Math.abs(level - grey), 'far').toBeLessThanOrEqual(1)
})

test('3. at 0.3 of the spacing they join', async ({ page }) => {
  const gap = 0.3 * spacing,
    grey = 21
  await open(page, { gap, backdrop: 'flat', grey })
  const { at } = await pixels(page)
  const level = at(middle(gap), y0 + h / 2)
  evidence.bridge = { level, meant: dock(grey) }
  expect(Math.abs(level - dock(grey))).toBeLessThanOrEqual(2.5)
})

test('4. nothing outside the merged outline', async ({ page }) => {
  const gap = 0.3 * spacing,
    grey = 21
  await open(page, { gap, backdrop: 'flat', grey })
  const { at } = await pixels(page),
    read: number[][] = []
  for (let px = x0 + w - 6; px <= x0 + w + gap + 6; px += 2) {
    const above = top(gap, px),
      below = 2 * (y0 + h / 2) - above
    read.push([px, above, at(px, above - 3), at(px, below + 3)])
  }
  evidence.outside = read
  for (const [px, , over, under] of read) {
    expect(Math.abs(over! - grey), `above ${px}`).toBeLessThanOrEqual(1)
    expect(Math.abs(under! - grey), `below ${px}`).toBeLessThanOrEqual(1)
  }
})

test('5. the rim runs over the bridge, without a seam', async ({ page }) => {
  const gap = 0.3 * spacing,
    grey = 128
  await open(page, { gap, backdrop: 'flat', grey })
  const { at } = await pixels(page),
    d = field(gap),
    face = dock(grey),
    points: number[][] = []
  for (let px = x0 + w - 6; px <= x0 + w + gap + 6; px += 1) {
    // The device pixel the outline crosses, then the first wholly inside it, at its centre.
    const outer = (Math.floor(top(gap, px) * 2) + 1.5) / 2,
      cx = px + 0.25,
      e = 1e-3,
      gx = (d(cx + e, outer) - d(cx - e, outer)) / (2 * e),
      gy = (d(cx, outer + e) - d(cx, outer - e)) / (2 * e)
    const angle = Math.atan2(Math.abs(gx), Math.abs(gy)),
      depth = -d(cx, outer) / Math.hypot(gx, gy)
    // A pixel whose centre lies less than half a device pixel inside is not wholly covered.
    if (angle > Math.PI / 6 || depth < 0.25) continue
    points.push([px, angle, depth, at(px, outer)])
  }
  const rim = await page.evaluate(
    ([points, face]) => {
      const { dockRim } = (window as unknown as { meniscus: typeof import('../src/index.js') })
        .meniscus
      return points!.map(([px, angle, depth, level]) => {
        const { mix, add } = dockRim('light', angle!, depth!)
        return [px!, (angle! * 180) / Math.PI, depth!, level!, (1 - mix) * (face as number) + add]
      })
    },
    [points, face] as const,
  )
  const seams: number[][] = []
  for (const row of [y0 + h / 2, y0 + 12])
    for (let px = x0 + 30; px < x0 + 2 * w + gap - 30; px += 0.5) {
      const step = Math.abs(at(px + 0.5, row) - at(px, row))
      if (step > 6) seams.push([px, row, step])
    }
  evidence.rim = { rim, seams }
  expect(rim.length).toBeGreaterThan(8)
  for (const [px, , , level, meant] of rim)
    expect(Math.abs(level! - meant!), `at ${px}`).toBeLessThanOrEqual(4)
  expect(seams).toEqual([])
})

test('6. down the bridge, each pixel shows where the field sends it', async ({ page }) => {
  const gap = 0.3 * spacing,
    base = 20,
    slope = 3
  await open(page, { gap, backdrop: 'ramp', base, slope })
  const { at } = await pixels(page),
    d = field(gap),
    read: number[][] = []
  for (const px of [middle(gap) - 4, middle(gap), middle(gap) + 4]) {
    const edge = top(gap, px)
    for (let py = Math.ceil(edge * 2) / 2 + 0.25; py < y0 + h / 2; py += 0.5) {
      const e = 1e-3,
        gx = (d(px + e, py) - d(px - e, py)) / (2 * e),
        gy = (d(px, py + e) - d(px, py - e)) / (2 * e),
        length = Math.hypot(gx, gy),
        depth = -d(px, py) / length
      // Past the rim, within the lens.
      if (depth < 5 || depth >= 13) continue
      const meant = py - (lens(depth) * gy) / length,
        level = (at(px, py) - 48.4) / 0.695,
        shown = y0 + (level - base) / slope
      read.push([px, py, depth, -d(px, py), shown, meant])
    }
  }
  evidence.bend = read
  expect(read.length).toBeGreaterThan(6)
  for (const [px, py, , , shown, meant] of read)
    expect(Math.abs(shown! - meant!), `at ${px}, ${py}`).toBeLessThanOrEqual(1)
})

// The connected parts of each frame's coverage (alpha at least half) as the page paints it.
const parts = (page: Page, from: number, to: number) =>
  page.evaluate(
    async ([from, to, x0, y0, w, h, r, spacing]) => {
      const { fuse, materials, sampleSpring, springs } = (
        window as unknown as { meniscus: typeof import('../src/index.js') }
      ).meniscus
      const counts: number[] = []
      for (const { value } of sampleSpring(springs.emerge)) {
        const shift = from! + (to! - from!) * value
        const fused = fuse(
          [
            { x: x0!, y: y0!, width: w!, height: h!, radius: r! },
            { x: x0! + w! + 0.6 * spacing! + shift, y: y0!, width: w!, height: h!, radius: r! },
          ],
          spacing!,
          materials['macos.dock'],
          'light',
          undefined,
        )
        const image = new Image()
        image.src = fused.cut.pieces[0]!.href
        await image.decode()
        const canvas = new OffscreenCanvas(image.width, image.height),
          context = canvas.getContext('2d')!
        context.drawImage(image, 0, 0)
        const alpha = context.getImageData(0, 0, image.width, image.height).data,
          seen = new Uint8Array(image.width * image.height)
        let count = 0
        for (let start = 0; start < seen.length; start++) {
          if (seen[start] || alpha[start * 4 + 3]! < 128) continue
          count++
          const stack = [start]
          seen[start] = 1
          while (stack.length) {
            const at = stack.pop()!,
              i = at % image.width,
              j = (at - i) / image.width
            for (const [di, dj] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ] as const) {
              const ni = i + di,
                nj = j + dj,
                next = nj * image.width + ni
              if (ni < 0 || nj < 0 || ni >= image.width || nj >= image.height) continue
              if (seen[next] || alpha[next * 4 + 3]! < 128) continue
              seen[next] = 1
              stack.push(next)
            }
          }
        }
        counts.push(count)
      }
      return counts
    },
    [from, to, x0, y0, w, h, r, spacing],
  )

test('7. a split parts once, a merge joins once, without islands', async ({ page }) => {
  await open(page, { gap: 0.6 * spacing })
  const split = await parts(page, -40, 0),
    merge = await parts(page, 0, -40)
  evidence.parts = { split, merge }
  const runs = (counts: number[]) =>
    counts.filter((count, index) => index === 0 || count !== counts[index - 1])
  expect(runs(split)).toEqual([1, 2])
  expect(runs(merge)).toEqual([2, 1])
})

test('8. a split plays its glass and its members in step', async ({ page }) => {
  await open(page, { gap: 0.6 * spacing, motion: 'normal' })
  const read = await page.evaluate(async () => {
    const { group, members } = window as unknown as {
      group: import('../src/index.js').GlassGroup
      members: HTMLElement[]
    }
    const element = document.getElementById('group')!
    const frames: { step: number; apart: number }[] = []
    let playing = true,
      last = performance.now()
    const started = performance.now()
    const watch = () => {
      const origin = element.getBoundingClientRect()
      const drawn = members.map((member) => {
        const box = member.getBoundingClientRect()
        return [box.left - origin.left, box.top - origin.top, box.width, box.height]
      })
      const shown = group.shapes.map((shape) => [shape.x, shape.y, shape.width, shape.height])
      const apart = Math.max(
        ...drawn.flatMap((box, index) =>
          box.map((value, k) => Math.abs(value - shown[index]![k]!)),
        ),
      )
      const now = performance.now()
      frames.push({ step: now - last, apart })
      last = now
      if (playing) requestAnimationFrame(watch)
    }
    const moving = group.move([
      { element: members[1]!, from: { x: -40, y: 0 }, to: { x: 0, y: 0 } },
    ])
    const before = performance.now() - started
    requestAnimationFrame(watch)
    await moving
    playing = false
    return { before, frames }
  })
  evidence.inStep = read
  expect(read.frames.length).toBeGreaterThan(10)
  for (const { apart } of read.frames) expect(apart).toBeLessThanOrEqual(0.5)
  for (const { step } of read.frames.slice(1)) expect(step).toBeLessThanOrEqual(50)
})

test("9. a member's label is not filtered", async ({ page }) => {
  await open(page, { gap: 0.3 * spacing, backdrop: 'picture', label: 1 })
  const box = (await page.locator('.label').boundingBox())!
  // The device pixels the label wholly covers, read from a shot of the whole glass: a shot clipped
  // to the label alone is drawn without the glass, even glass laid over it.
  const label = async () => {
    const { data, width, scale } = await pixels(page)
    const left = Math.ceil((box.x - clip.x) * scale),
      right = Math.floor((box.x + box.width - clip.x) * scale),
      read: number[] = []
    for (
      let row = Math.ceil((box.y - clip.y) * scale);
      row < Math.floor((box.y + box.height - clip.y) * scale);
      row++
    )
      read.push(...data.slice((row * width + left) * 4, (row * width + right) * 4))
    return read
  }
  const withGlass = await label()
  await page.evaluate(() => (window as unknown as { group: { dispose(): void } }).group.dispose())
  await page.waitForTimeout(100)
  const without = await label()
  const differing = withGlass.filter((value, index) => value !== without[index]).length
  evidence.label = { box, values: withGlass.length, differing }
  expect(differing).toBe(0)
})

test('10. the bridge passes the pointer through; a member takes it', async ({ page }) => {
  const gap = 0.3 * spacing
  await open(page, { gap })
  const hits = await page.evaluate(
    ([bridge, member, row]) => {
      const group = document.getElementById('group')!,
        members = (window as unknown as { members: HTMLElement[] }).members
      return {
        bridge: document.elementFromPoint(bridge!, row!) === group,
        member: members[0]!.contains(document.elementFromPoint(member!, row!)),
      }
    },
    [middle(gap), x0 + w / 2, y0 + h / 2],
  )
  expect(hits).toEqual({ bridge: true, member: true })
})

test('11. without transparency, without GPU compositing, without motion', async ({ page }) => {
  const gap = 0.3 * spacing,
    grey = 21
  await open(page, { gap })
  await page.evaluate(() => document.documentElement.setAttribute('data-opaque', 'true'))
  await page.waitForTimeout(100)
  const opaque = await page.evaluate(
    () => getComputedStyle(document.querySelector('[data-glass-plate]')!).backdropFilter,
  )
  await open(page, { gap, backdrop: 'flat', grey, gpu: 'false' })
  const displacements = await page.evaluate(() => {
    const id = document
      .querySelector<HTMLElement>('[data-glass-plate]')!
      .style.getPropertyValue('--refract')
      .match(/#([^)]+)\)/)![1]!
    return document.getElementById(id)!.querySelectorAll('feDisplacementMap').length
  })
  const { at } = await pixels(page)
  const flat = {
    face: at(middle(gap), y0 + h / 2),
    outside: at(middle(gap), top(gap, middle(gap)) - 3),
  }
  await open(page, { gap: 0.6 * spacing })
  const landed = await page.evaluate(async () => {
    const { group, members } = window as unknown as {
      group: import('../src/index.js').GlassGroup
      members: HTMLElement[]
    }
    const before = members[1]!.getBoundingClientRect().left,
      started = performance.now()
    await group.move([{ element: members[1]!, from: { x: -40, y: 0 }, to: { x: 0, y: 0 } }])
    return {
      took: performance.now() - started,
      moved: members[1]!.getBoundingClientRect().left - before,
    }
  })
  evidence.degrade = { opaque, displacements, flat, landed }
  expect(opaque).toBe('none')
  expect(displacements).toBe(0)
  expect(Math.abs(flat.face - dock(grey))).toBeLessThanOrEqual(2.5)
  expect(Math.abs(flat.outside - grey)).toBeLessThanOrEqual(1)
  expect(landed.took).toBeLessThanOrEqual(50)
  expect(Math.abs(landed.moved)).toBeLessThanOrEqual(0.01)
})

test('12. disposing leaves the page as it was', async ({ page }) => {
  await open(page, { gap: 0.3 * spacing })
  const read = await page.evaluate(async () => {
    const { attachGlassGroup } = (
      window as unknown as { meniscus: typeof import('../src/index.js') }
    ).meniscus
    const group = document.createElement('div')
    group.style.cssText = 'position:absolute;left:300px;top:400px;display:flex;gap:10px'
    group.innerHTML =
      '<div data-glass-shape style="width:60px;height:40px;border-radius:20px"></div>'.repeat(2)
    document.body.append(group)
    const styles = () =>
      [group, ...group.children].map((element) => element.getAttribute('style')).join('\n')
    const before = { elements: document.querySelectorAll('*').length, styles: styles() }
    const glass = attachGlassGroup(group, { material: 'macos.dock', spacing: 40 })
    while (group.dataset.refracting !== 'true') await new Promise(requestAnimationFrame)
    glass.dispose()
    return {
      before,
      after: { elements: document.querySelectorAll('*').length, styles: styles() },
      marked: group.dataset.refracting ?? null,
    }
  })
  evidence.dispose = read
  expect(read.after).toEqual(read.before)
  expect(read.marked).toBeNull()
})

test('13. React: a GlassGroup joins its members and leaves nothing behind', async ({ page }) => {
  const gap = 0.3 * spacing,
    grey = 21
  await open(page, { gap, backdrop: 'flat', grey, scene: 'react' })
  const { at } = await pixels(page)
  const level = at(middle(gap), y0 + h / 2)
  const left = await page.evaluate(() => {
    ;(window as unknown as { unmount(): void }).unmount()
    return {
      plates: document.querySelectorAll('[data-glass-plate]').length,
      filters: [...document.querySelectorAll('filter')].filter((filter) =>
        /^meniscus-glass-\d+$/.test(filter.id),
      ).length,
    }
  })
  evidence.react = { level, left }
  expect(Math.abs(level - dock(grey))).toBeLessThanOrEqual(2.5)
  expect(left).toEqual({ plates: 0, filters: 0 })
})

test('14. the same group paints its map once', async ({ page }) => {
  await open(page, { gap: 0.3 * spacing })
  const same = await page.evaluate(() => {
    const { fuse, materials } = (
      window as unknown as { meniscus: typeof import('../src/index.js') }
    ).meniscus
    const shapes = [
      { x: 0, y: 0, width: 64, height: 44, radius: 22 },
      { x: 76, y: 0, width: 64, height: 44, radius: 22 },
    ]
    const a = fuse(shapes, 40, materials['macos.dock'], 'light', undefined),
      b = fuse(
        shapes.map((shape) => ({ ...shape })),
        40,
        materials['macos.dock'],
        'light',
        undefined,
      ),
      c = fuse(shapes, 20, materials['macos.dock'], 'light', undefined)
    return { same: a === b, other: a !== c }
  })
  expect(same).toEqual({ same: true, other: true })
})

test("15. a group's map is its own material's, whatever was painted before it", async ({
  page,
  browser,
}) => {
  const ids = ['macos.control', 'macos.pane', 'macos.dock'] as const
  // Each material's map and coverage, painted after the materials listed before it.
  const paint = (on: Page, order: readonly string[]) =>
    on.evaluate((order) => {
      const { fuse, materials } = (
        window as unknown as { meniscus: typeof import('../src/index.js') }
      ).meniscus
      const shapes = [
        { x: 0, y: 1, width: 64, height: 44, radius: 22 },
        { x: 76, y: 1, width: 64, height: 44, radius: 22 },
      ]
      return Object.fromEntries(
        order.map((id) => {
          const fused = fuse(shapes, 40, materials[id as 'macos.dock'], 'light', undefined)
          return [id, [fused.pieces[0]!.href, fused.cut.pieces[0]!.href]]
        }),
      )
    }, order)
  const alone: Record<string, string[] | undefined> = {}
  for (const id of ids) {
    await open(page, { gap: 0.3 * spacing })
    alone[id] = (await paint(page, [id]))[id]
  }
  await open(page, { gap: 0.3 * spacing })
  const after = await paint(page, ids)
  // And once the page is shown at 1x (a window moved to another display), as a page opened there.
  await (
    await page.context().newCDPSession(page)
  ).send('Emulation.setDeviceMetricsOverride', {
    width: 1100,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  })
  const moved = await paint(page, ['macos.control'])
  const there = await browser.newPage({ deviceScaleFactor: 1 })
  await open(there, { gap: 0.3 * spacing })
  const opened = await paint(there, ['macos.control'])
  await there.close()
  evidence.order = {
    after: Object.fromEntries(ids.map((id) => [id, after[id]![0] === alone[id]![0]])),
    moved: moved['macos.control']![0] === opened['macos.control']![0],
  }
  for (const id of ids) expect(after[id], id).toEqual(alone[id])
  expect(moved, 'at 1x').toEqual(opened)
})

for (const flow of ['in flow', 'absolutely placed'] as const)
  test(`16. a layout shift moves the group's glass with it (${flow})`, async ({ page }) => {
    const grey = 21
    await open(page, { gap: 2 * spacing, backdrop: 'flat', grey })
    // Its first member's middle, before and once the page around it has moved it.
    const moved = await page.evaluate(async (flow) => {
      const { attachGlassGroup } = (
        window as unknown as { meniscus: typeof import('../src/index.js') }
      ).meniscus
      const frame = () => new Promise(requestAnimationFrame)
      const host = document.createElement('div'),
        spacer = document.createElement('div'),
        group = document.createElement('div')
      host.style.cssText = 'position:absolute;left:500px;top:300px;width:300px;height:200px'
      spacer.style.height = '30px'
      group.style.cssText =
        flow === 'in flow'
          ? 'position:relative;display:flex;gap:12px'
          : 'position:absolute;right:20px;top:40px;display:flex;gap:12px'
      for (let k = 0; k < 2; k++) {
        const member = document.createElement('div')
        member.dataset.glassShape = ''
        member.style.cssText = 'width:64px;height:44px;border-radius:22px'
        group.append(member)
      }
      host.append(spacer, group)
      document.body.append(host)
      attachGlassGroup(group, { material: 'macos.dock', spacing: 40 })
      while (group.dataset.refracting !== 'true') await frame()
      const middle = () => {
        const box = group.firstElementChild!.getBoundingClientRect()
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
      }
      const before = middle()
      if (flow === 'in flow') spacer.style.height = '90px'
      else host.style.width = '400px'
      for (let k = 0; k < 3; k++) await frame()
      return { before, after: middle() }
    }, flow)
    await page.waitForTimeout(100)
    const { at } = await pixels(page, { x: 480, y: 280, width: 440, height: 240 }),
      { before, after } = moved
    const face = at(after.x, after.y),
      left = at(before.x, before.y)
    evidence[`shift/${flow}`] = { moved, face, left }
    expect(Math.abs(face - dock(grey)), 'the glass where it is').toBeLessThanOrEqual(2.5)
    expect(Math.abs(left - grey), 'nothing where it was').toBeLessThanOrEqual(1)
  })

test('17. a table rim with a bottom of its own lights a straight side alike alone and fused', () => {
  // Its top unlit, its bottom lit at every angle: a side's normal lies level, in neither half.
  const table = {
    depths: [0.5],
    fade: 1,
    rows: [[[0, 0]], [[0, 0]]],
    below: [[[0.2, 50]], [[0.2, 50]]],
  } as const
  const { blue, alpha } = rimShade(
    { mode: 'table', width: 'pixel', table },
    table,
    { band: 0.5, tail: 1 },
    0.25,
    -1,
    0,
    1,
  )
  // A lone glass writes all four quadrants (lens.ts), a fused one the first alone (fuse.ts).
  expect(new Set(blue).size, `blue ${blue}`).toBe(1)
  expect(new Set(alpha).size, `alpha ${alpha}`).toBe(1)
})
