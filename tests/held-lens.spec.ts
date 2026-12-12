import { expect, test, type Locator, type Page } from '@playwright/test'
import { normalized, profile } from '../src/material.js'
import { materials } from '../src/materials.js'
import { roles } from '../src/roles.js'
import { open, pixel } from './helpers.js'

/*
 * A held switch's and a held slider's lens against the platform's own pixels (the native A/B's 3x
 * captures, iOS 27.2: scripts/native-ab), on the components page's `chosen` case over grey 128.
 * Failure cases, written before the code:
 *   1. a held switch washes its track out: through its lens's lower half the green track (52, 199,
 *      89) is not (61, 209, 99) within 4 levels a channel (the platform lifts each channel alike;
 *      white laid over it at 0.1 gives (70, 202, 103));
 *   2. a held slider's face is not the platform's: over grey 128 its lower half is not 141 within 3;
 *   3. a held slider's track does not flare where it meets the lens's end: within 3pt inside the
 *      end the fill nowhere stands more than 3pt taller than the track (the platform's stands 8pt
 *      taller), or 5pt inside it still stands more than 2.5pt taller;
 *   4. the track runs round the lens's rim: 1pt inside its end, 12pt above the track's middle, the
 *      lens shows the fill's blue;
 *   5. a bend given as points is not read as given (none given or one pulling outward too): between two points it is not the straight
 *      line, its reach is not the last point's depth, or the most it bends is not the largest
 *      point (a map scaled by the bend at the edge, which may be nothing, flattens the lens);
 *   6. a switch's thumb held does not carry its own role and material (`thumb.switch`,
 *      `ios.switch.lens`), or a segmented control's no longer carries `thumb`'s.
 *   7. the shadow a held switch's lens casts is cut off at a line: beside the lens it comes on at
 *      once, not by degrees down its side as the platform's does.
 */
const box = async (locator: Locator) => (await locator.boundingBox())!
const held = async (page: Page, thumb: Locator, at: { x: number; y: number }) => {
  await page.mouse.move(at.x, at.y)
  await page.mouse.down()
  await expect(thumb).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
  await page.waitForTimeout(900)
  return box(thumb)
}
const near = (a: number[], b: number[], by: number) => a.every((v, k) => Math.abs(v - b[k]!) <= by)

test('1. a held switch keeps its track’s colour, lifted', async ({ page }) => {
  await open(page, 'chosen', { platform: 'ios', extra: 'grey=128&on=true' })
  await page.waitForTimeout(600)
  const toggle = page.getByRole('switch', { name: 'Switch', exact: true }),
    thumb = toggle.locator('.meniscus-glass-toggle-thumb'),
    rest = await box(thumb),
    track = await box(toggle)
  expect(await pixel(page, track.x + 8, track.y + track.height / 2), 'the track').toEqual([
    52, 199, 89,
  ])
  // Held by its outer end, read over the track clear of the glow under the pointer.
  const lens = await held(page, thumb, { x: rest.x + rest.width - 6, y: rest.y + rest.height / 2 }),
    face = await pixel(page, lens.x + 16, lens.y + lens.height / 2 + 5)
  await page.mouse.up()
  expect(near(face, [61, 209, 99], 4), `through the lens ${face}`).toBe(true)
})

// The shadow beside a held switch's lens comes on by degrees down its side, as the platform's
// does (over grey 128, 3pt out: nothing above 0.3 of the way down, deepest 0.7 down); cut off at a
// line it came on at once, a point taking it from nothing to its deepest.
test('7. the shadow beside a held switch has no edge across it', async ({ page }) => {
  await open(page, 'chosen', { platform: 'ios', theme: 'dark', extra: 'grey=128&on=true' })
  await page.waitForTimeout(600)
  const thumb = page
      .getByRole('switch', { name: 'Switch', exact: true })
      .locator('.meniscus-glass-toggle-thumb'),
    rest = await box(thumb)
  const lens = await held(page, thumb, { x: rest.x + rest.width - 6, y: rest.y + rest.height / 2 })
  const dark: number[] = []
  for (let y = 0; y <= lens.height + 8; y++) {
    const [r, g, b] = await pixel(page, lens.x + lens.width + 3, lens.y + y)
    dark.push(128 - (r! + g! + b!) / 3)
  }
  await page.mouse.up()
  const deepest = Math.max(...dark),
    steps = dark.slice(1).map((v, k) => Math.abs(v - dark[k]!))
  expect(deepest, `beside the lens ${dark.map((v) => v.toFixed(0))}`).toBeGreaterThan(3)
  expect(Math.max(...steps), `a point's step, of ${deepest.toFixed(1)}`).toBeLessThanOrEqual(
    deepest * 0.4,
  )
  expect(
    Math.max(...dark.slice(0, Math.round(lens.height * 0.25))),
    'above a quarter down',
  ).toBeLessThan(1)
})

test('2–4. a held slider’s face, and its track flaring into the lens’s end', async ({ page }) => {
  await open(page, 'chosen', { platform: 'ios', extra: 'grey=128' })
  await page.waitForTimeout(600)
  const slider = page.getByRole('slider', { name: 'Level' }),
    thumb = slider.locator('.meniscus-glass-slider-thumb'),
    rest = await box(thumb)
  const lens = await held(page, thumb, { x: rest.x + rest.width - 6, y: rest.y + rest.height / 2 }),
    middle = lens.y + lens.height / 2
  const shot = await page.screenshot({
    clip: { x: lens.x - 8, y: lens.y - 2, width: 24, height: lens.height + 4 },
  })
  const face = await pixel(page, lens.x + lens.width / 2 + 6, lens.y + lens.height - 10)
  const read = await page.evaluate(
    async ({ data, top, mid }) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      const scale = image.width / 24
      const blue = (x: number, y: number) => {
        const [r, , b] = context.getImageData(Math.round(x * scale), Math.round(y * scale), 1, 1)
          .data as unknown as number[]
        return b! - r! > 70
      }
      // How tall the fill stands (pt) in the column `x` points right of the clip's left.
      const tall = (x: number) => {
        let count = 0
        for (let y = 0; y < image.height; y++) if (blue(x, y / scale)) count++
        return count / scale
      }
      return {
        track: tall(2),
        end: Math.max(tall(8 + 0.5), tall(8 + 1.5), tall(8 + 2.5)),
        within: tall(8 + 5),
        rim: blue(8 + 1, mid - top - 12),
      }
    },
    { data: shot.toString('base64'), top: lens.y - 2, mid: middle },
  )
  await page.mouse.up()
  test.info().annotations.push({ type: 'read', description: JSON.stringify({ face, ...read }) })
  expect(near(face, [141, 141, 141], 3), `the face ${face}`).toBe(true)
  expect(read.end - read.track, `at its end ${read.end}, the track ${read.track}`).toBeGreaterThan(
    3,
  )
  expect(read.within - read.track, `5pt in ${read.within}`).toBeLessThanOrEqual(2.5)
  expect(read.rim, 'the fill round the rim').toBe(false)
})

test('5. a bend given as points', () => {
  const law = profile({
    law: 'points',
    points: [
      [0, 0],
      [1, 10],
      [3, 2],
      [4, 0],
    ],
  })
  expect(law.bend(0, 19, 19)).toBe(0)
  expect(law.bend(0.5, 19, 19)).toBe(5)
  expect(law.bend(2, 19, 19)).toBe(6)
  expect(law.bend(5, 19, 19)).toBe(0)
  expect(law.reach(19, 19)).toBe(4)
  expect(law.most(19, 19)).toBe(10)
  // None given, none bent; one that pulls outward scales its map by how far.
  const none = profile({ law: 'points', points: [] })
  expect([none.bend(1, 19, 19), none.reach(19, 19), none.most(19, 19)]).toEqual([0, 0, 0])
  const outward = profile({
    law: 'points',
    points: [
      [0, 0],
      [1, -8],
      [2, 0],
    ],
  })
  expect(outward.most(19, 19)).toBe(8)
  // A lens with no width scales its map by nothing, not by 0/0.
  expect(profile(normalized(0)).most(19, 19)).toBe(0)
  // The laws there were scale their maps as before: by the bend at the edge.
  for (const material of Object.values(materials)) {
    const bend = 'bend' in material ? material.bend : undefined
    if (!bend || bend.profile.law === 'points') continue
    expect(profile(bend.profile).most(20, 20)).toBe(profile(bend.profile).bend(0, 20, 20))
  }
})

test('6. a switch’s thumb and a segmented control’s carry their own lenses', async ({ page }) => {
  expect(roles['thumb.switch']).toEqual({ ios: 'ios.switch.lens', macos: 'ios.switch.lens' })
  expect(roles.thumb).toEqual({ ios: 'ios.lens', macos: 'ios.lens' })
  await open(page, 'chosen', { platform: 'ios', extra: 'grey=128' })
  await expect(
    page.getByRole('switch', { name: 'Switch', exact: true }).locator('[data-glass]'),
  ).toHaveAttribute('data-role', 'thumb.switch')
})
