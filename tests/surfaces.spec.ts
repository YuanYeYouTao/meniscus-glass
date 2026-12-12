import { expect, test, type Locator, type Page } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { carried, expectRole, open, pixel, slowFrames } from './helpers.js'

/*
 * The surfaces of docs/controls.md §2 (src/react), each alone on the components page, on both
 * platforms. Failure cases, written before the surfaces:
 *   1. a card, a flat card or a notification is not its glass (`card`, `card.flat`,
 *      `notification`: on macOS the banner, its hairline or shadow outside); a notification is not
 *      an article named by its title, or its title, time and body are not in it;
 *   2. a sheet is not a modal dialog of the `sheet` role (on the Mac no glass, the window's opaque
 *      face, as macOS 27's is); it does not grow out of the button that opened it (its first frame
 *      is not that button's box); Escape does not close it, or the focus does not return to the
 *      button;
 *   3. a popover is not a dialog of the `menu` glass, or is modal; a press outside does not close
 *      it;
 *   4. a Dock is not the `dock` glass, not a toolbar, or arrow keys do not move along its items;
 *   5. a folder's tile is not a button of the `folder` glass that says whether it is open; opened,
 *      the panel is not a dialog of the `folder.open` glass over a `scrim.folder` scrim; the panel
 *      or the scrim lies inside the tile, or the panel inside the scrim (glass in glass sees
 *      nothing); the panel does not grow out of the tile; Escape or a press on the scrim does not
 *      close it;
 *   6. Control Center: a module is not the `module` glass, a round button not `module.button`, a
 *      capsule not `module.capsule`; a press does not switch a button (`aria-pressed`); on, its
 *      face is not white (Y about 250) keeping half the backdrop's colour (over a blue-grey the red
 *      channel 0.5 of its distance below the luminance under 250, within 3 levels), and off it is
 *      not its glass again; a slider is not a vertical slider whose fill is opaque white (247 or
 *      more) up to its value, or keys and drags do not move it;
 *   7. the lock sheet: on iOS it is glass at rest (it is the `lock.sheet` glass only while pushed
 *      up), or pushed up it does not follow the finger or is not that glass; let go past a third
 *      of its height it does not leave and unlock, let go before it does not come back; on macOS
 *      it is never glass; with its frames about 150ms apart (a runner that composites that slowly
 *      under its full-screen glass, as CI's does at times), let go past a third it does not
 *      unlock within 1.5 s (its spring settles in 0.75 s of the clock); let go before a third with
 *      its next frames late (the first 450ms after, the next 900ms after that: the first finds it
 *      just past rest, the next at rest), back at rest it is still glass;
 *   8. a scrim is not its glass on iOS (each of the four), or is glass on macOS; closed, it is
 *      still shown or takes presses;
 *   9. a pill is not the `pill` glass; page dots are not named for the page shown, or the current
 *      dot is not brighter than the others; a tooltip is not shown on hover and on focus as a
 *      `tooltip` of the `pill` glass describing its trigger, or stays after the pointer leaves, the
 *      focus goes or Escape;
 *  10. a Control Center button switched on or off becomes glass anew: in any of the 40 frames
 *      after either press its glass is not the filter it had before, is not refracting, or bends
 *      less than it did (it bends in again, or shows the colour alone while new maps load).
 * The numbers read are written as the test's output (surfaces.json), with screenshots.
 */
const evidence: Record<string, unknown> = {}
test.afterAll(async () => {
  await writeFile(test.info().outputPath('surfaces.json'), JSON.stringify(evidence, null, 2) + '\n')
})
const platforms = ['ios', 'macos'] as const
const log = (page: Page) => page.getByTestId('log')
const shot = (page: Page, name: string) =>
  page.screenshot({ path: test.info().outputPath(`${name}.png`) })

// The box a pane's first frame shows (emerge's keyframes) against the box it lands in.
async function firstFrame(pane: Locator) {
  const frame = await pane.evaluate((element) => {
    const keyframes = element
      .getAnimations()
      .map((animation) => (animation.effect as KeyframeEffect).getKeyframes())
      .find((frames) => frames.some((frame) => 'transform' in frame))!
    return String(keyframes[0]!.transform)
  })
  await pane.page().waitForTimeout(900)
  const landed = (await pane.boundingBox())!
  const [tx, ty, sx, sy] = frame.match(/-?[\d.]+(e-?\d+)?/g)!.map(Number)
  return {
    x: landed.x + tx!,
    y: landed.y + ty!,
    width: landed.width * sx!,
    height: landed.height * sy!,
  }
}
const near = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
  Math.max(
    Math.abs(a.x - b.x),
    Math.abs(a.y - b.y),
    Math.abs(a.width - b.width),
    Math.abs(a.height - b.height),
  )

for (const platform of platforms)
  test(`1. cards and a notification (${platform})`, async ({ page }) => {
    await open(page, 'cards', { platform })
    await page.waitForTimeout(1000)
    await shot(page, `cards-${platform}`)
    await expectRole(page.getByTestId('card'), 'card', platform, undefined, 0)
    await expectRole(page.getByTestId('flat'), 'card.flat', platform, undefined, 0)
    const note = page.getByRole('article', { name: 'Messages from Ada' })
    await expectRole(note, 'notification', platform, evidence, 0)
    await expect(note).toContainText('now')
    await expect(note).toContainText('The glass arrived')
  })

for (const platform of platforms)
  test(`2–3. a sheet and a popover (${platform})`, async ({ page }) => {
    await open(page, 'panels', { platform })
    const opener = page.getByRole('button', { name: 'Open sheet' })
    await opener.click()
    const sheet = page.getByRole('dialog', { name: 'Sheet' })
    expect(await sheet.evaluate((element) => element.matches(':modal'))).toBe(true)
    const from = (await opener.boundingBox())!,
      first = await firstFrame(sheet)
    evidence[`sheet/${platform}`] = { button: from, first }
    expect(near(first, from)).toBeLessThanOrEqual(1)
    await expectRole(sheet, 'sheet', platform, undefined, 0)
    await shot(page, `sheet-${platform}`)
    await page.keyboard.press('Escape')
    await expect(sheet).toHaveCount(0)
    await expect(opener).toBeFocused()

    await page.getByRole('button', { name: 'Open popover' }).click()
    const popover = page.getByRole('dialog', { name: 'Popover' })
    await expect(popover).not.toHaveAttribute('aria-modal')
    await expectRole(popover, 'menu', platform)
    await page.mouse.click(900, 600)
    await expect(popover).toHaveCount(0)
  })

for (const platform of platforms)
  test(`4. a Dock (${platform})`, async ({ page }) => {
    await open(page, 'dock', { platform })
    const dock = page.getByRole('toolbar', { name: 'Dock' })
    await expectRole(dock, 'dock', platform)
    await dock.getByRole('button', { name: 'Mail' }).focus()
    await page.keyboard.press('ArrowRight')
    await expect(dock.getByRole('button', { name: 'Music' })).toBeFocused()
    await page.keyboard.press('End')
    await expect(dock.getByRole('button', { name: 'Photos' })).toBeFocused()
    await shot(page, `dock-${platform}`)
  })

for (const platform of platforms)
  test(`5. a folder (${platform})`, async ({ page }) => {
    await open(page, 'folder', { platform })
    const tile = page.getByRole('button', { name: 'Utilities' })
    await expect(tile).toHaveAttribute('aria-expanded', 'false')
    await expectRole(tile, 'folder', platform)
    await tile.click()
    const panel = page.getByRole('dialog', { name: 'Utilities' })
    await expect(tile).toHaveAttribute('aria-expanded', 'true')
    const from = (await tile.boundingBox())!,
      first = await firstFrame(panel)
    evidence[`folder/${platform}`] = { tile: from, first }
    expect(near(first, from)).toBeLessThanOrEqual(1)
    await expectRole(panel, 'folder.open', platform, undefined, 0)
    const scrim = page.locator('[data-role="scrim.folder"]')
    await expectRole(scrim, 'scrim.folder', platform, undefined, 0)
    // Siblings, not one inside another.
    const nested = await page.evaluate(() => {
      const [tile, panel, scrim] = [
        '[data-role="folder"]',
        '[role="dialog"]',
        '[data-role="scrim.folder"]',
      ].map((selector) => document.querySelector(selector)!)
      return [tile!.contains(panel!), tile!.contains(scrim!), scrim!.contains(panel!)]
    })
    expect(nested).toEqual([false, false, false])
    await shot(page, `folder-${platform}`)
    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)
    await expect(tile).toBeFocused()
    await tile.click()
    await page.waitForTimeout(400)
    await page.mouse.click(8, 700)
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

for (const platform of platforms)
  test(`6. Control Center (${platform})`, async ({ page }) => {
    await open(page, 'controlcenter', { platform, extra: 'rgb=110,140,170' })
    await expectRole(page.getByTestId('module'), 'module', platform)
    const wifi = page.getByRole('button', { name: 'Wi-Fi' }),
      focus = page.getByRole('button', { name: 'Focus' })
    await expectRole(wifi, 'module.button', platform, undefined, 0)
    await expectRole(focus, 'module.capsule', platform, undefined, 0)
    await shot(page, `controlcenter-off-${platform}`)
    // By keys: the pointer would turn the rims' light (tilt.ts, tests/motion.spec.ts).
    await wifi.press('Space')
    await expect(wifi).toHaveAttribute('aria-pressed', 'true')
    await expect(wifi).toHaveAttribute('data-refracting', 'true')
    await page.waitForTimeout(900)
    const box = (await wifi.boundingBox())!
    // Beside the glyph, inside the rim.
    const face = await pixel(page, box.x + box.width * 0.25, box.y + box.height * 0.5)
    const y = 0.2126 * 110 + 0.7152 * 140 + 0.0722 * 170
    evidence[`on/${platform}`] = {
      face,
      meant: [250 + 0.5 * (110 - y), 250 + 0.5 * (140 - y), 255],
    }
    expect(Math.abs(face[0]! - (250 + 0.5 * (110 - y)))).toBeLessThanOrEqual(3)
    expect(Math.abs(face[1]! - (250 + 0.5 * (140 - y)))).toBeLessThanOrEqual(3)
    expect(face[2]).toBeGreaterThanOrEqual(252)
    await shot(page, `controlcenter-on-${platform}`)
    await wifi.press('Space')
    await expect(wifi).toHaveAttribute('aria-pressed', 'false')
    await expectRole(wifi, 'module.button', platform)

    const slider = page.getByRole('slider', { name: 'Brightness' })
    await expect(slider).toHaveAttribute('aria-orientation', 'vertical')
    await expectRole(slider, 'module', platform, undefined, 0)
    await expect(slider).toHaveAttribute('aria-valuenow', '50')
    const track = (await slider.boundingBox())!
    // Halfway up the filled half, the fill is opaque white.
    const fill = await pixel(page, track.x + track.width / 2, track.y + track.height * 0.75)
    for (const level of fill) expect(level).toBeGreaterThanOrEqual(247)
    await slider.focus()
    await page.keyboard.press('ArrowUp')
    await expect(slider).toHaveAttribute('aria-valuenow', '55')
    await page.mouse.move(track.x + track.width / 2, track.y + track.height * 0.6)
    await page.mouse.down()
    await page.mouse.move(
      track.x + track.width / 2,
      track.y + track.height * 0.6 - track.height / 4,
      {
        steps: 5,
      },
    )
    await page.mouse.up()
    const moved = Number(await slider.getAttribute('aria-valuenow'))
    evidence[`slider/${platform}`] = { fill, moved }
    expect(moved).toBeCloseTo(80, -1)
  })

for (const platform of platforms)
  test(`7. the lock sheet (${platform})`, async ({ page }) => {
    await open(page, 'locksheet', { platform })
    const sheet = page.getByRole('region', { name: 'Lock screen' }),
      glass = sheet.locator('> [data-role="lock.sheet"]')
    await expect(glass).not.toHaveAttribute('data-refracting')
    const box = (await sheet.boundingBox())!
    const x = box.x + box.width / 2,
      y = box.y + box.height - 40
    // Pushed up a fifth, it follows; let go, it comes back.
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y - box.height / 5, { steps: 8 })
    const followed = (await sheet.boundingBox())!.y - box.y
    if (platform === 'ios') {
      const lens = await carried(glass, 'ios.lockSheet', { images: false, settle: 100 })
      expect(lens.shown.filter).toBe(lens.meant.filter)
      await shot(page, 'locksheet-pushed-ios')
    } else await expect(glass).not.toHaveAttribute('data-glass')
    await page.mouse.up()
    await expect.poll(async () => (await sheet.boundingBox())!.y, { timeout: 6000 }).toBe(box.y)
    await expect(glass).not.toHaveAttribute('data-refracting', { timeout: 3000 })
    // Past a third, it leaves and unlocks.
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y - box.height / 2, { steps: 10 })
    await page.mouse.up()
    await expect(log(page)).toHaveText('unlocked', { timeout: 3000 })
    evidence[`lock/${platform}`] = { followed, height: box.height }
    expect(Math.abs(followed + box.height / 5)).toBeLessThanOrEqual(2)
  })

test('7. the lock sheet unlocks on the clock when its frames come slowly (ios)', async ({
  page,
}) => {
  await open(page, 'locksheet', { platform: 'ios' })
  const sheet = page.getByRole('region', { name: 'Lock screen' })
  const box = (await sheet.boundingBox())!
  const x = box.x + box.width / 2,
    y = box.y + box.height - 40
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y - box.height / 2, { steps: 10 })
  await slowFrames(page, 145)
  const start = Date.now()
  await page.mouse.up()
  await expect(log(page)).toHaveText('unlocked', { timeout: 1500 })
  evidence['lock/slow'] = { unlocked: Date.now() - start }
})

test('7. the lock sheet stops being glass when its frames come late (ios)', async ({ page }) => {
  await open(page, 'locksheet', { platform: 'ios' })
  const sheet = page.getByRole('region', { name: 'Lock screen' }),
    glass = sheet.locator('> [data-role="lock.sheet"]')
  const box = (await sheet.boundingBox())!
  const x = box.x + box.width / 2,
    y = box.y + box.height - 40
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y - box.height / 5, { steps: 8 })
  await expect(glass).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
  // Let go, the next frame comes 450ms later and the one after it 900ms after that (held after
  // the sheet's own pointerup, added at the press, has set its spring going).
  await page.evaluate(() => {
    const hold = (ms: number) => {
      const until = performance.now() + ms
      while (performance.now() < until);
    }
    addEventListener(
      'pointerup',
      () => {
        hold(450)
        requestAnimationFrame(() => hold(900))
      },
      { once: true },
    )
  })
  await page.mouse.up()
  await expect.poll(async () => (await sheet.boundingBox())!.y, { timeout: 6000 }).toBe(box.y)
  await expect(glass).not.toHaveAttribute('data-refracting', { timeout: 3000 })
})

for (const platform of platforms)
  test(`8. scrims (${platform})`, async ({ page }) => {
    await open(page, 'scrims', { platform })
    for (const role of [
      'scrim.notifications',
      'scrim.controls',
      'scrim.folder',
      'scrim.wallpaper',
    ] as const)
      await expectRole(page.getByTestId(role), role, platform, evidence, 0)
    await page.getByRole('button', { name: 'Close scrims' }).click()
    const closed = page.getByTestId('scrim.controls')
    await expect(closed).toBeHidden({ timeout: 5000 })
    expect(await closed.evaluate((element) => getComputedStyle(element).pointerEvents)).toBe('none')
  })

for (const platform of platforms)
  test(`9. a pill, page dots and a tooltip (${platform})`, async ({ page }) => {
    await open(page, 'pills', { platform })
    await expectRole(page.getByTestId('pill'), 'pill', platform)
    const dots = page.getByRole('img', { name: 'Page 2 of 4' })
    await expectRole(dots, 'pill', platform, undefined, 0)
    const fills = await dots
      .locator('> span')
      .evaluateAll((spans) =>
        spans.map((span) => [
          span.getAttribute('aria-current'),
          Number(getComputedStyle(span).opacity),
        ]),
      )
    evidence[`dots/${platform}`] = fills
    const current = fills.find(([current]) => current)!,
      others = fills.filter(([current]) => !current)
    for (const other of others) expect(current[1]!).toBeGreaterThan(other[1] as number)
    const trigger = page.getByRole('button', { name: 'Share' })
    await trigger.hover()
    const tooltip = page.getByRole('tooltip')
    await expect(tooltip).toHaveText('Share this page')
    await expect(trigger).toHaveAccessibleDescription('Share this page')
    await expectRole(tooltip, 'pill', platform)
    await shot(page, `pills-${platform}`)
    await page.mouse.move(900, 600)
    await expect(tooltip).toBeHidden()
    await trigger.focus()
    await expect(tooltip).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(tooltip).toBeHidden()
  })

for (const platform of platforms)
  test(`10. switching a Control Center button keeps its glass (${platform})`, async ({ page }) => {
    await open(page, 'controlcenter', { platform, extra: 'rgb=110,140,170' })
    const wifi = page.getByRole('button', { name: 'Wi-Fi' })
    await expect(wifi).toHaveAttribute('data-refracting', 'true')
    await page.waitForTimeout(900)
    // Its filter, whether it refracts and how strongly it bends, at every frame after a press.
    const frames = (pressed: boolean) =>
      wifi.evaluate(async (element, pressed) => {
        const read = () => {
          const refract = element.style.getPropertyValue('--refract'),
            filter = refract && document.querySelector(refract.slice(4, -1))
          return {
            refract,
            refracting: element.dataset.refracting,
            scale: filter && filter.querySelector('feDisplacementMap')?.getAttribute('scale'),
          }
        }
        const before = read(),
          seen = []
        ;(element as HTMLButtonElement).click()
        for (let k = 0; k < 40; k++) {
          await new Promise(requestAnimationFrame)
          seen.push(read())
        }
        return {
          before,
          pressed: element.getAttribute('aria-pressed') === String(pressed),
          changed: seen.filter((frame) => JSON.stringify(frame) !== JSON.stringify(before)),
        }
      }, pressed)
    const on = await frames(true),
      off = await frames(false)
    evidence[`switch/${platform}`] = { on, off }
    for (const switched of [on, off]) {
      expect(switched.pressed).toBe(true)
      expect(Number(switched.before.scale)).toBeGreaterThan(0)
      expect(switched.changed).toEqual([])
    }
  })
