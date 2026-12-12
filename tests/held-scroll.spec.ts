import { expect, test, type Locator, type Page } from '@playwright/test'
import { open, pixel } from './helpers.js'

/*
 * A held thumb's lens and the shadow it casts reach past its control (#18): what they draw there
 * is drawn, not laid out. On the components page's `edge` case a slider and a switch lie against
 * the foot of a scroller with nothing to scroll, the switch against its end too; the scroller its
 * own, or the page. Failure cases, written before the code:
 *   1. held, a thumb gives the scroller something to scroll: at some frame from before the press
 *      until it has settled after it is let go, the scroller scrolls past its own width or height;
 *   2. the shadow is cut at the control's box: over grey 128 on the `chosen` case, below a held
 *      switch or slider and its lens nothing is more than 3 levels darker than the grey.
 */
const box = async (locator: Locator) => (await locator.boundingBox())!
const thumbOf = (page: Page, control: 'switch' | 'slider') =>
  control === 'switch'
    ? page
        .getByRole('switch', { name: 'Switch', exact: true })
        .locator('.meniscus-glass-toggle-thumb')
    : page.getByRole('slider', { name: 'Level' }).locator('.meniscus-glass-slider-thumb')

for (const scroller of ['own', 'page'] as const)
  for (const control of ['switch', 'slider'] as const)
    test(`a held ${control} adds nothing to what its scroller scrolls (${scroller})`, async ({
      page,
    }) => {
      await open(page, 'edge', {
        platform: 'ios',
        extra: scroller === 'page' ? 'scroller=page' : undefined,
      })
      await page.waitForTimeout(600)
      // How far it scrolls across and down each frame, from before the press until it has settled.
      await page.evaluate((own) => {
        const element = own
          ? document.querySelector<HTMLElement>('[data-testid="scroller"]')!
          : document.scrollingElement!
        const scrolls: string[] = []
        Object.assign(window, { scrolls })
        const read = () => {
          scrolls.push(
            `${element.scrollWidth - element.clientWidth}, ${element.scrollHeight - element.clientHeight}`,
          )
          requestAnimationFrame(read)
        }
        read()
      }, scroller === 'own')
      const thumb = thumbOf(page, control),
        rest = await box(thumb)
      await page.mouse.move(rest.x + rest.width / 2, rest.y + rest.height / 2)
      // Frames read so far: each stretch (before the press, held, let go) must add some.
      const read = () =>
        page.evaluate(() => (window as unknown as { scrolls: string[] }).scrolls.length)
      const before = await read()
      await page.mouse.down()
      await expect(thumb).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
      await page.waitForTimeout(900)
      const held = await read()
      await page.mouse.up()
      await expect(thumb).not.toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
      await page.waitForTimeout(300)
      const frames = await page.evaluate(() => (window as unknown as { scrolls: string[] }).scrolls)
      expect(before, 'frames read before the press').toBeGreaterThan(0)
      expect(held, 'frames read while held').toBeGreaterThan(before)
      expect(frames.length, 'frames read once let go').toBeGreaterThan(held)
      expect([...new Set(frames)], 'how far it scrolls across and down, each frame').toEqual([
        '0, 0',
      ])
    })

for (const control of ['switch', 'slider'] as const)
  test(`a held ${control}'s shadow is drawn past its box`, async ({ page }) => {
    await open(page, 'chosen', { platform: 'ios', theme: 'dark', extra: 'grey=128' })
    await page.waitForTimeout(600)
    const thumb = thumbOf(page, control),
      host = await box(thumb.locator('..')),
      rest = await box(thumb)
    await page.mouse.move(rest.x + 6, rest.y + rest.height / 2)
    await page.mouse.down()
    await expect(thumb).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
    await page.waitForTimeout(900)
    // Read below both the control and the lens, clear of the line the lens draws outside it.
    const lens = await box(thumb),
      x = lens.x + lens.width - lens.height / 2,
      bottom = Math.max(host.y + host.height, lens.y + lens.height),
      dark: number[] = []
    for (let y = Math.ceil(bottom) + 2; y < bottom + 16; y++) {
      const [r, g, b] = await pixel(page, x, y)
      dark.push(128 - (r! + g! + b!) / 3)
    }
    await page.mouse.up()
    expect(
      Math.max(...dark),
      `below the ${control} ${dark.map((v) => v.toFixed(0))}`,
    ).toBeGreaterThan(3)
  })
