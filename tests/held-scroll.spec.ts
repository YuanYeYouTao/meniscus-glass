import { expect, test, type Locator, type Page } from '@playwright/test'
import { open, pixel } from './helpers.js'

/*
 * A held thumb's lens and the shadow it casts reach past its control (#18), and a glass laid on a
 * plate (plate.ts) has the plate reach past it on every side as far as its face shows (#21): what
 * they draw there is drawn, not laid out. On the components page's `edge` case they lie against
 * the foot of a scroller with nothing to scroll: a slider and a switch, the switch against its end
 * too; a segmented control, its last segment chosen; a bare glass of `ios.lens` and a glass group
 * of one capsule; each of the last three against its end. The scroller its own, or the page.
 * Failure cases, written before the code:
 *   1. held, a thumb gives the scroller something to scroll: at some frame from before the press
 *      until it has settled after it is let go, the scroller scrolls past its own width or height;
 *   2. the shadow is cut at the control's box: over grey 128 on the `chosen` case, below a held
 *      switch or slider and its lens nothing is more than 3 levels darker than the grey;
 *   3. a plated glass gives the scroller something to scroll: at some frame from the scroller's
 *      mounting until it has been glass for 30 frames, the scroller scrolls past its own width or
 *      height;
 *   4. a segmented control leaves the baseline of the text beside it (the `inline` case: in a line
 *      of text and in a row lined up by baseline, the text the size of its labels), at rest or
 *      either of them held: the foot of a label's glyphs and of the text's differ.
 */
const box = async (locator: Locator) => (await locator.boundingBox())!
const thumbOf = (page: Page, control: 'switch' | 'slider' | 'segmented control') =>
  control === 'switch'
    ? page
        .getByRole('switch', { name: 'Switch', exact: true })
        .locator('.meniscus-glass-toggle-thumb')
    : control === 'slider'
      ? page.getByRole('slider', { name: 'Level' }).locator('.meniscus-glass-slider-thumb')
      : page.getByRole('tablist', { name: 'View' }).locator('.meniscus-glass-segment-thumb')

// How far the scroller scrolls across and down, read each frame from once it is mounted on.
const record = async (page: Page, scroller: 'own' | 'page') => {
  await page.getByTestId('scroller').waitFor()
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
}
const recorded = (page: Page) =>
  page.evaluate(() => (window as unknown as { scrolls: string[] }).scrolls)

for (const scroller of ['own', 'page'] as const)
  for (const control of ['switch', 'slider', 'segmented control'] as const)
    test(`a held ${control} adds nothing to what its scroller scrolls (${scroller})`, async ({
      page,
    }) => {
      const extra = [
        scroller === 'page' && 'scroller=page',
        control === 'segmented control' && 'edge=segment',
      ].filter(Boolean)
      await open(page, 'edge', { platform: 'ios', extra: extra.join('&') || undefined })
      await page.waitForTimeout(600)
      await record(page, scroller)
      const thumb = thumbOf(page, control),
        rest = await box(thumb)
      await page.mouse.move(rest.x + rest.width / 2, rest.y + rest.height / 2)
      // Frames read so far: each stretch (before the press, held, let go) must add some.
      const read = async () => (await recorded(page)).length
      const before = await read()
      await page.mouse.down()
      await expect(thumb).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
      await page.waitForTimeout(900)
      const held = await read()
      await page.mouse.up()
      await expect(thumb).not.toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
      await page.waitForTimeout(300)
      const frames = await recorded(page)
      expect(before, 'frames read before the press').toBeGreaterThan(0)
      expect(held, 'frames read while held').toBeGreaterThan(before)
      expect(frames.length, 'frames read once let go').toBeGreaterThan(held)
      expect([...new Set(frames)], 'how far it scrolls across and down, each frame').toEqual([
        '0, 0',
      ])
    })

for (const scroller of ['own', 'page'] as const)
  for (const glass of ['lens', 'group'] as const)
    test(`a plated glass (${glass}) adds nothing to what its scroller scrolls (${scroller})`, async ({
      page,
    }) => {
      await open(page, 'edge', {
        extra: [`edge=${glass}`, scroller === 'page' && 'scroller=page'].filter(Boolean).join('&'),
      })
      await record(page, scroller)
      await expect(page.getByTestId(glass)).toHaveAttribute('data-refracting', 'true', {
        timeout: 5000,
      })
      // 30 frames once it is glass, however far apart they come.
      const ready = (await recorded(page)).length
      await expect
        .poll(async () => (await recorded(page)).length, { timeout: 10_000 })
        .toBeGreaterThanOrEqual(ready + 30)
      const frames = await recorded(page)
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

for (const platform of ['ios', 'macos'] as const)
  test(`a segmented control stands on the baseline of the text beside it (${platform})`, async ({
    page,
  }) => {
    await open(page, 'inline', { platform })
    await page.waitForTimeout(300)
    // The foot of the text's glyphs before it and of its label "Day", in a line and in a row.
    const feet = () =>
      page.evaluate(() =>
        ['line', 'row'].map((id) => {
          const host = document.querySelector(`[data-testid="${id}"]`)!,
            text = document.createTreeWalker(host, NodeFilter.SHOW_TEXT).nextNode()!,
            label = [...host.querySelectorAll('button')].find((b) => b.textContent === 'Day')!
          const foot = (node: Node) => {
            const range = document.createRange()
            range.selectNodeContents(node)
            return range.getBoundingClientRect().bottom
          }
          return `${id}: ${foot(label) - foot(text)}`
        }),
      )
    expect(await feet(), 'at rest').toEqual(['line: 0', 'row: 0'])
    for (const held of ['In line', 'In row']) {
      const thumb = page
          .getByRole('tablist', { name: held })
          .locator('.meniscus-glass-segment-thumb'),
        rest = await box(thumb)
      await page.mouse.move(rest.x + rest.width / 2, rest.y + rest.height / 2)
      await page.mouse.down()
      await expect(thumb).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
      await page.waitForTimeout(600)
      expect(await feet(), `${held} held`).toEqual(['line: 0', 'row: 0'])
      await page.mouse.up()
      await expect(thumb).not.toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
    }
  })
