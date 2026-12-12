import { expect, test, type Locator, type Page } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { expectRole, open, pixel } from './helpers.js'

/*
 * What else Yuki Desktop needs to draw its menus, palette, sheets, sidebar and settings with the
 * package's components alone (demo/components cases anchored, many, regions, shell, forms).
 * Failure cases, written before the code:
 *  15. a Menu is not in the top layer: opened from a button in a card of glass that clips (a
 *      backdrop root), it is not an open popover, a point of it past the card is not the menu
 *      (clipped), or its glass there leaves the page untouched; it is not the `menu` glass;
 *      it is not anchored to its trigger (its top left not at the trigger's bottom left, a few
 *      points below, or narrower than the trigger), or the trigger moving leaves it behind;
 *      opening does not focus its first item; Escape does not close it, or the focus does not go
 *      back to the trigger; Tab does not close it and move on past the trigger; a press on the
 *      trigger while it is open closes it and opens it again (a host that toggles), or a menu its
 *      host removes does not shrink away (no withdrawing copy); a press outside does not close it
 *      and call onClose;
 *  16. a plated glass in a Menu (`ios.switch.lens`, which lightens what it shows) is not drawn on a plate within it in the top layer:
 *      no plate inside it, the plate not covering it or carrying no filter, the page untouched
 *      within it, or the plate not moving with it when the trigger moves;
 *  17. a Palette does not pass on what its field and its root take: the field's `readOnly` does
 *      not stop typing, its `aria-describedby` or ref is not the input's, the host's onKeyDown is
 *      not called first (a key it takes still moves the active result); `data-*` and ref are not
 *      the root's; with hundreds of results, not every result is an option with an id (so the
 *      keys can reach any), results far below the fold are drawn in full (their icons made) or
 *      laid out (their batch not `content-visibility: auto`); ArrowUp from the first does not
 *      reach the last, scroll it into view and draw its icon and shortcut; a press outside a
 *      modal palette does not call onClose;
 *  18. a Sheet's regions are not laid out: without a label it is not named by its header's
 *      heading, nor described by its description; the header, body and footer do not pass on
 *      className, `data-*` and ref; on the Mac the heading is not at the start, inset as the
 *      footer's last button is from the end, the buttons are not on one row at the end with the
 *      main one (last) rightmost; with a long body the sheet is taller than the window, or the
 *      header or footer scrolls away with the body; on iOS the heading is not centred between
 *      what lies at its start and end, or the footer's buttons are not stacked across its width
 *      with the main one on top;
 *  19. a Sidebar does not collapse, float or resize: closed, it is shown or its rows take the
 *      focus; floating (`overlay`), it does not lie over the content, a press outside or Escape
 *      within it does not close it (calling onOpenChange(false)) and give the focus back to the
 *      toggle (named by `aria-controls`), a press on that toggle closes it and opens it again, a
 *      row chosen leaves it open; the Splitter is not a focusable vertical separator with its
 *      value, bounds and name, does not pass on className, `data-*` and ref, a drag of 40px does
 *      not widen the sidebar by 40, a drag past its most does not stop there, the arrows do not
 *      step by 4, Home and End do not go to the bounds, a double click does not reset it;
 *  20. the settings controls are missing: a Checkbox is not a checkbox named by its text, a press
 *      on its text does not toggle it, its ref, `data-*` are not the input's, className and style
 *      not its wrapper's, checked it is not filled with the accent, disabled it is not at 0.4; a
 *      Disclosure is not a native details whose summary shows and toggles (a click, Enter) what
 *      it holds, calling onToggle, with className, `data-*` and ref passed on; a SettingsGroup is
 *      not a region named by its heading; a SettingsRow is not a group named by its label and
 *      described by its description, its control not at the row's end on the label's line, rows
 *      not parted by a line; a Banner is not a status with its icon, text and action in its tone;
 *      an EmptyState has no heading, icon, text or action, or is not centred.
 * The numbers read are written as the test's output (gaps2.json).
 */
const evidence: Record<string, unknown> = {}
test.afterAll(async () => {
  await writeFile(test.info().outputPath('gaps2.json'), JSON.stringify(evidence, null, 2) + '\n')
})
const log = (page: Page) => page.getByTestId('log')
const box = async (locator: Locator) => (await locator.boundingBox())!
const colourOf = (page: Page, css: string) =>
  page.evaluate((css) => {
    const element = document.createElement('i')
    element.style.color = css
    document.body.append(element)
    const colour = getComputedStyle(element).color
    element.remove()
    return colour
  }, css)
const token = (page: Page, name: string) =>
  page.evaluate((name) => getComputedStyle(document.body).getPropertyValue(name).trim(), name)
// The box of an element's text, not of the element.
const textBox = (locator: Locator) =>
  locator.evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    const { left, right, top, bottom } = range.getBoundingClientRect()
    return { left, right, top, bottom }
  })

test('15. a menu lies in the top layer, anchored to its trigger', async ({ page }) => {
  await open(page, 'anchored', { platform: 'macos', extra: 'rgb=40,160,90' })
  const trigger = page.getByRole('button', { name: 'Switcher' })
  const card = await box(page.getByTestId('clip')),
    t = await box(trigger)
  const probe = { x: t.x + 20, y: card.y + card.height + 30 }
  const raw = await pixel(page, probe.x, probe.y)
  await trigger.click()
  const menu = page.getByRole('menu', { name: 'Switcher' })
  await expect(menu.getByRole('menuitem', { name: 'Yuki' })).toBeFocused()
  await expectRole(menu, 'menu', 'macos')
  const state = await menu.evaluate(
    (element, { x, y }) => ({
      top: element.matches(':popover-open'),
      hit: document.elementFromPoint(x, y)?.closest('[role="menu"]') === element,
    }),
    probe,
  )
  const drawn = await pixel(page, probe.x, probe.y)
  const m = await box(menu)
  evidence.menu = { raw, drawn, state, trigger: t, menu: m }
  expect(state).toEqual({ top: true, hit: true })
  expect(drawn).not.toEqual(raw)
  expect(Math.abs(m.x - t.x)).toBeLessThan(1)
  expect(m.y - (t.y + t.height)).toBeGreaterThanOrEqual(0)
  expect(m.y - (t.y + t.height)).toBeLessThan(10)
  expect(m.width).toBeGreaterThanOrEqual(t.width - 0.5)
  // The trigger moves; the menu goes with it.
  await trigger.evaluate((element) => (element.style.marginLeft = '60px'))
  await expect.poll(async () => Math.round((await box(menu)).x - (await box(trigger)).x)).toBe(0)
  // Keys: along the items; Escape closes, the focus back on the trigger.
  await page.keyboard.press('ArrowDown')
  await expect(menu.getByRole('menuitem', { name: 'Alma' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await expect(log(page)).toHaveText('closed')
  // Tab closes it and moves on past the trigger.
  await trigger.press('Enter')
  await expect(menu.getByRole('menuitem', { name: 'Yuki' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(menu).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'After' })).toBeFocused()
  // A press on the trigger is its host's: toggled shut, it stays shut and shrinks away.
  await trigger.click()
  await expect(menu).toBeVisible()
  await page.evaluate(() => (document.querySelector('output')!.textContent = ''))
  await expect(page.locator('[data-withdrawing]')).toHaveCount(0)
  await trigger.click()
  await expect(page.locator('[data-withdrawing]')).toHaveCount(1)
  await page.waitForTimeout(400)
  await expect(menu).toHaveCount(0)
  // A press outside closes it.
  await trigger.click()
  await expect(menu).toBeVisible()
  await page.mouse.click(900, 600)
  await expect(menu).toHaveCount(0)
  await expect(log(page)).toHaveText('closed')
})

test('16. a plated glass in a menu is drawn on a plate within it, and moves with it', async ({
  page,
}) => {
  await open(page, 'anchored', { platform: 'macos', extra: 'rgb=40,160,90&menu=ios.switch.lens' })
  const trigger = page.getByRole('button', { name: 'Switcher' })
  const card = await box(page.getByTestId('clip')),
    t = await box(trigger)
  const probe = { x: t.x + 100, y: card.y + card.height + 30 }
  const raw = await pixel(page, probe.x, probe.y)
  await trigger.click()
  const menu = page.getByRole('menu', { name: 'Switcher' })
  await expect(menu).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
  await page.waitForTimeout(800)
  const drawn = await pixel(page, probe.x, probe.y)
  const cover = () =>
    menu.evaluate((element) => {
      const plate = element.querySelector<HTMLElement>(':scope > [data-glass-plate]'),
        a = plate?.getBoundingClientRect(),
        b = element.getBoundingClientRect()
      return {
        inside: !!plate,
        within:
          !!a && a.left <= b.left && a.top <= b.top && a.right >= b.right && a.bottom >= b.bottom,
        filter: plate?.style.backdropFilter ?? '',
      }
    })
  const before = await cover()
  await trigger.evaluate((element) => (element.style.marginLeft = '60px'))
  await page.waitForTimeout(300)
  const after = await cover()
  evidence.plate = { raw, drawn, before, after }
  expect(drawn).not.toEqual(raw)
  expect(before).toMatchObject({ inside: true, within: true })
  expect(before.filter).toContain('url(')
  expect(after).toMatchObject({ inside: true, within: true })
})

test('17. a palette passes on what its field and root take, and draws only what is near', async ({
  page,
}) => {
  await open(page, 'many', { platform: 'macos' })
  const palette = page.getByRole('dialog', { name: 'Search' })
  await expect(palette).toHaveAttribute('data-testid', 'many')
  await expect(palette).toHaveAttribute('data-ref', 'DIALOG')
  const input = palette.getByRole('combobox', { name: 'Search' })
  await expect(input).toBeFocused()
  await expect(input).toHaveAttribute('data-ref', 'input')
  await expect(input).toHaveAccessibleDescription('Only what is loaded')
  const options = palette.getByRole('option')
  await expect(options).toHaveCount(600)
  const lazy = await palette.evaluate((element) => {
    const all = [...element.querySelectorAll<HTMLElement>('[role="option"]')]
    return {
      ids: all.every((option) => option.id && document.getElementById(option.id) === option),
      first: all[0]!.querySelectorAll('svg').length,
      far: all.slice(100).filter((option) => option.querySelector('svg, kbd')).length,
      skipped: getComputedStyle(all.at(-1)!.parentElement!).contentVisibility,
    }
  })
  evidence.lazy = lazy
  expect(lazy).toEqual({ ids: true, first: 1, far: 0, skipped: 'auto' })
  const active = () =>
    input.evaluate(
      (element) =>
        document.getElementById(element.getAttribute('aria-activedescendant')!)?.dataset.id,
    )
  // A key the host takes is not the palette's.
  await page.keyboard.press('Alt+ArrowDown')
  expect(await active()).toBe('message-0')
  await page.keyboard.press('ArrowUp')
  expect(await active()).toBe('command-99')
  const last = options.last()
  await expect(last.locator('svg')).toHaveCount(1)
  await expect(last.locator('kbd')).toHaveText('↩')
  const shown = await palette.getByRole('listbox').evaluate((element) => {
    const option = element.querySelector<HTMLElement>('[aria-selected="true"]')!,
      a = option.getBoundingClientRect(),
      b = element.getBoundingClientRect()
    // While the palette still swells in (emerge), its scale leaves the edges a hair apart.
    return a.top >= b.top - 0.01 && a.bottom <= b.bottom + 0.01
  })
  expect(shown).toBe(true)
  await page.keyboard.press('Enter')
  await expect(log(page)).toHaveText('run:command-99')
  // A press outside the modal palette closes it.
  await page.mouse.click(8, 8)
  await expect(log(page)).toHaveText('closed')
})

test('17b. a busy palette field is read only', async ({ page }) => {
  await open(page, 'many', { platform: 'macos', extra: 'busy=1' })
  const input = page.getByRole('combobox', { name: 'Search' })
  await expect(input).toHaveAttribute('readonly', '')
  await page.keyboard.type('xyz')
  await expect(input).toHaveValue('')
})

for (const platform of ['macos', 'ios'] as const)
  test(`18. a sheet laid out in its header, body and footer (${platform})`, async ({ page }) => {
    await open(page, 'regions', { platform, extra: 'long=1' })
    await page.getByRole('button', { name: 'Rename' }).click()
    const sheet = page.getByRole('dialog', { name: 'Rename character' })
    await expect(sheet).toBeVisible()
    await expect(sheet).toHaveAccessibleDescription('The new name shows everywhere it is used.')
    const header = sheet.getByTestId('header'),
      body = sheet.getByTestId('body'),
      footer = sheet.getByTestId('footer')
    await expect(header).toHaveClass(/\bmine\b/)
    for (const [region, name] of [
      [header, 'header'],
      [body, 'body'],
      [footer, 'footer'],
    ] as const)
      await expect(region).toHaveAttribute('data-ref', name)
    await page.waitForTimeout(800)
    const heading = sheet.getByRole('heading', { name: 'Rename character' })
    const s = await box(sheet),
      h = await box(header),
      f = await box(footer),
      text = await textBox(heading),
      cancel = await box(footer.getByRole('button', { name: 'Cancel' })),
      save = await box(footer.getByRole('button', { name: 'Save' }))
    const scrolls = await body.evaluate((element) => element.scrollHeight > element.clientHeight)
    const viewport = page.viewportSize()!
    evidence[`sheet/${platform}`] = { s, h, f, text, cancel, save, scrolls }
    expect(scrolls).toBe(true)
    expect(s.height).toBeLessThanOrEqual(viewport.height - 32 + 0.5)
    expect(h.y).toBeGreaterThanOrEqual(s.y - 0.5)
    expect(f.y + f.height).toBeLessThanOrEqual(s.y + s.height + 0.5)
    if (platform === 'macos') {
      expect(Math.abs(text.left - s.x - (s.x + s.width - (save.x + save.width)))).toBeLessThan(1)
      expect(Math.abs(cancel.y - save.y)).toBeLessThan(1)
      expect(save.x).toBeGreaterThan(cancel.x + cancel.width)
    } else {
      const centre = (text.left + text.right) / 2
      expect(Math.abs(centre - (s.x + s.width / 2))).toBeLessThan(1)
      const start = await box(header.getByRole('button', { name: 'Cancel' })),
        end = await box(header.getByRole('button', { name: 'Done' }))
      expect(start.x + start.width).toBeLessThan(text.left)
      expect(end.x).toBeGreaterThan(text.right)
      expect(Math.abs(start.y - end.y)).toBeLessThan(1)
      expect(save.y + save.height).toBeLessThanOrEqual(cancel.y)
      expect(Math.abs(save.width - cancel.width)).toBeLessThan(1)
      expect(save.width).toBeGreaterThan(f.width * 0.8)
    }
  })

test('19. a sidebar collapses, resizes and floats over the content', async ({ page }) => {
  await open(page, 'shell', { platform: 'macos' })
  const sidebar = page.getByRole('navigation', { name: 'Places' })
  await expect(sidebar).toHaveAttribute('data-ref', 'sidebar')
  await expect(sidebar).toHaveAttribute('data-testid', 'sidebar')
  const splitter = page.getByRole('separator', { name: 'Resize sidebar' })
  await expect(splitter).toHaveAttribute('aria-orientation', 'vertical')
  await expect(splitter).toHaveAttribute('aria-valuenow', '240')
  await expect(splitter).toHaveAttribute('aria-valuemin', '180')
  await expect(splitter).toHaveAttribute('aria-valuemax', '320')
  await expect(splitter).toHaveAttribute('tabindex', '0')
  await expect(splitter).toHaveClass(/\bmine\b/)
  await expect(splitter).toHaveAttribute('data-ref', 'splitter')
  const width = async () => (await box(sidebar)).width
  const drag = async (dx: number) => {
    const b = await box(splitter)
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
    await page.mouse.down()
    await page.mouse.move(b.x + b.width / 2 + dx / 2, b.y + b.height / 2)
    await page.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2)
    await page.mouse.up()
  }
  await drag(40)
  await expect(log(page)).toHaveText('width:280')
  expect(await width()).toBeCloseTo(280, 0)
  await drag(200)
  await expect(log(page)).toHaveText('width:320')
  await splitter.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(log(page)).toHaveText('width:316')
  await page.keyboard.press('Home')
  await expect(log(page)).toHaveText('width:180')
  await page.keyboard.press('End')
  await expect(log(page)).toHaveText('width:320')
  await splitter.dblclick()
  await expect(log(page)).toHaveText('reset')
  expect(await width()).toBeCloseTo(240, 0)
  // Collapsed: not shown, its rows out of reach.
  const toggle = page.getByRole('button', { name: 'Sidebar' })
  await toggle.click()
  await expect(sidebar).toBeHidden()
  // Hidden, it is not found by its role: read it by its test id.
  expect(
    await page.getByTestId('sidebar').evaluate((element) => (element as HTMLElement).inert),
  ).toBe(true)
  await toggle.click()
  await expect(sidebar).toBeVisible()
})

test('19b. a floating sidebar lies over the content and closes as a popover does', async ({
  page,
}) => {
  await open(page, 'shell', { platform: 'macos', extra: 'overlay=1' })
  const sidebar = page.getByRole('navigation', { name: 'Places' })
  const toggle = page.getByRole('button', { name: 'Sidebar' })
  await expect(sidebar).toBeVisible()
  const side = await box(sidebar),
    content = await box(page.getByTestId('content'))
  const shadow = await sidebar.evaluate((element) => getComputedStyle(element).boxShadow)
  evidence.overlay = { side, content, shadow }
  expect(content.x).toBeLessThan(side.x + 1)
  expect(shadow).not.toBe('none')
  // A press outside closes it.
  await page.mouse.click(700, 300)
  await expect(sidebar).toBeHidden()
  await expect(log(page)).toHaveText('open:false')
  // The toggle is its host's: pressed while it is open, it closes once.
  await toggle.click()
  await expect(sidebar).toBeVisible()
  await toggle.click()
  await page.waitForTimeout(300)
  await expect(sidebar).toBeHidden()
  // Escape within it closes it, the focus back on the toggle.
  await toggle.click()
  await sidebar.getByRole('button', { name: 'Home' }).focus()
  await page.evaluate(() => (document.querySelector('output')!.textContent = ''))
  await page.keyboard.press('Escape')
  await expect(sidebar).toBeHidden()
  await expect(log(page)).toHaveText('open:false')
  await expect(toggle).toBeFocused()
  // A row chosen closes it.
  await toggle.click()
  await page.evaluate(() => (document.querySelector('output')!.textContent = ''))
  await sidebar.getByRole('button', { name: 'Documents' }).click()
  await expect(sidebar).toBeHidden()
  await expect(log(page)).toHaveText('open:false')
})

test('20. checkboxes, a disclosure, settings rows, a banner and an empty state', async ({
  page,
}) => {
  await open(page, 'forms', { platform: 'macos' })
  const accent = await colourOf(page, await token(page, '--accent'))
  // Checkbox.
  const fast = page.getByRole('checkbox', { name: 'Fast' })
  await expect(fast).toBeChecked()
  await expect(fast).toHaveAttribute('data-testid', 'fast')
  await expect(fast).toHaveAttribute('data-ref', 'check')
  const wrapper = fast.locator('xpath=..')
  await expect(wrapper).toHaveClass(/\bmine\b/)
  await expect(wrapper).toHaveCSS('margin-right', '4px')
  expect(await fast.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(accent)
  await page.getByText('Deep', { exact: true }).click()
  await expect(log(page)).toHaveText('models:fast,deep')
  await expect(page.getByRole('checkbox', { name: 'Deep' })).toBeChecked()
  const off = page.getByRole('checkbox', { name: 'Unavailable' })
  await expect(off).toBeDisabled()
  expect(
    await off.evaluate((element) => Number(getComputedStyle(element.parentElement!).opacity)),
  ).toBeCloseTo(0.4, 5)
  // Disclosure.
  const details = page.getByTestId('advanced')
  expect(await details.evaluate((element) => element.tagName)).toBe('DETAILS')
  await expect(details).toHaveClass(/\bmine\b/)
  await expect(details).toHaveAttribute('data-ref', 'details')
  const inside = page.getByText('Only what most people never change.')
  await expect(inside).toBeHidden()
  const summary = details.locator('summary')
  await expect(summary).toHaveText('Advanced')
  await summary.click()
  await expect(inside).toBeVisible()
  await expect(log(page)).toHaveText('advanced:true')
  await summary.press('Enter')
  await expect(inside).toBeHidden()
  await expect(log(page)).toHaveText('advanced:false')
  // Settings.
  const group = page.getByRole('region', { name: 'General' })
  await expect(group).toHaveAttribute('data-testid', 'group')
  await expect(group.getByText('How the app starts.')).toBeVisible()
  const row = group.getByRole('group', { name: 'Models' })
  await expect(row).toHaveAccessibleDescription('The ones offered.')
  await expect(row).toHaveAttribute('data-ref', 'row')
  const login = group.getByRole('group', { name: 'Launch at login' })
  const r = await box(login),
    control = await box(login.getByRole('switch')),
    label = await textBox(login.getByText('Launch at login', { exact: true }))
  evidence.row = { r, control, label }
  expect(r.x + r.width - (control.x + control.width)).toBeLessThan(20)
  expect(label.left).toBeLessThan(control.x)
  expect(Math.abs((label.top + label.bottom) / 2 - (control.y + control.height / 2))).toBeLessThan(
    12,
  )
  const line = await row.evaluate((element) => {
    const before = getComputedStyle(element, '::before')
    return { content: before.content, border: before.borderTopWidth }
  })
  expect(line.content).not.toBe('none')
  expect(line.border).not.toBe('0px')
  // Banner.
  const banner = page.getByTestId('banner')
  await expect(banner).toHaveAttribute('role', 'status')
  await expect(banner.locator('svg').first()).toBeVisible()
  await expect(banner.getByRole('button', { name: 'Retry' })).toBeVisible()
  await expect(banner).toHaveCSS('color', 'rgb(200, 40, 40)')
  // Empty state.
  const empty = page.getByTestId('empty')
  const heading = empty.getByRole('heading', { name: 'No files yet' })
  await expect(heading).toBeVisible()
  await expect(empty.locator('svg')).toHaveCount(1)
  await expect(empty.getByText('Files Yuki makes or receives appear here.')).toBeVisible()
  const e = await box(empty),
    t = await textBox(heading)
  expect(Math.abs((t.left + t.right) / 2 - (e.x + e.width / 2))).toBeLessThan(1)
  await empty.getByRole('button', { name: 'Upload' }).click()
  await expect(log(page)).toHaveText('upload')
})
