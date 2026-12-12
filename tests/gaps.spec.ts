import { expect, test, type Locator, type Page } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { colourless } from '../src/material.js'
import { materials } from '../src/materials.js'
import { carried, expectRole, open, pixel } from './helpers.js'

/*
 * What Yuki Desktop needs of the components to be drawn with nothing of its own (demo/components
 * cases variants, inputs, select, panels, pills, richmenu, commands, sidebar, roles). Failure
 * cases, written before the code:
 *   1. a Button does not pass on what a button takes: `aria-label` does not name it,
 *      `aria-pressed` does not select it (on the Mac its face the accent, its content the text's
 *      colour), its ref is not the <button>,
 *      a className given replaces the package's, or `data-*` is dropped;
 *   2. a variant is not drawn as the platform draws it (scripts/native-ab): primary is not the
 *      accent as the prominent glass shows it (within 8 levels of it) under a white label (the
 *      Mac's a vibrant white, 225 or more in each channel); destructive is not the `control`
 *      glass passing none of its backdrop's colour (colourless) under a label in the danger colour
 *      drawn on glass (`--destructive-glass`: iOS's red on glass); plain is glass or has a fill, or its
 *      label is not the label colour (on the Mac the text's at 0.85, AppKit's labelColor);
 *      bordered prominent is glass, or not the accent under a white label; secondary is not the
 *      `control` glass;
 *   3. a size is not the platform's: small, regular and large are not 24, 28 and 36 tall on the
 *      Mac, 34, 44 and 50 on iOS;
 *   4. loading does not hold it: the button is not disabled and `aria-busy`, it shows no spinner,
 *      or a click reaches onClick;
 *   5. a long label is cut: in a column narrower than it, a capsule's label does not wrap (the
 *      button no taller than one line, wider than the column, or its text overflowing);
 *   6. a TextField does not pass on what an input takes: no placeholder, `autoFocus` does not
 *      focus it, onKeyDown does not see Enter, an uncontrolled value typed is not read through its
 *      ref, `aria-label` does not name it, className is not on its frame, or with no role it is
 *      glass;
 *   7. a TextArea is not a growing field: not a multi-line textbox, given the `field` role not
 *      that glass, three
 *      lines typed do not make it (and its glass) taller, past its most it does not stop growing
 *      and scroll; what lies at its start and end is not there, or a press on the field's glass
 *      beside the text presses a button there instead of focusing the text;
 *   8. a Select is not a native pop-up: not a combobox named by its `aria-label` with its options,
 *      choosing an option does not reach onChange, no chevron is drawn (hidden from assistive
 *      technology); it is not the platform's (scripts/native-ab): it is glass, the Mac's is not on
 *      the bordered fill 24 tall or its label is not the label colour (the text's at 0.85), iOS's
 *      has a fill or its label is not the accent; disabled it is not disabled, or it fades whole:
 *      the Mac's fill is not lighter (black at 0.04) under the tertiary label (the text's at 0.26),
 *      iOS's label is not grey; given a role it is not that glass, or disabled its content is not
 *      at 0.4;
 *   9. a Sheet is not a modal dialog: not a <dialog> shown modal in the top layer; the page
 *      behind takes a press; the focus is not within it; Escape does not close it and call
 *      onClose, or the focus does not go back to what opened it; it is not its role's (on the Mac
 *      no glass but the window's face); a pixel within it is the page's untouched; what lies
 *      outside it on the Mac is not veiled as macOS 27's window is under a sheet (measured by the
 *      native A/B, scripts/native-ab: each channel 0.4 of itself plus 0.6 of 180, within a level;
 *      Yuki Desktop's before left it untouched);
 *  10. a plate does not follow into the top layer: a Sheet of a plated glass (`ios.lens`, a face
 *      that shows past its box) shows the page untouched within it, or its plate does not cover
 *      it;
 *  11. a Tooltip is one line: long text does not wrap within a bounded width;
 *  12. a Menu cannot hold Desktop's rows: a group is not a group named by its heading; an item's
 *      icon, secondary text or shortcut is missing; a checked item is not a `menuitemradio`
 *      with `aria-checked`; opening the menu does not focus its first item (as the Mac's, which
 *      fills its first when the keys open it; Yuki Desktop's before focused the checked one);
 *      arrow keys stop on a heading, a separator or a disabled item; Enter on an item does not
 *      choose it and close the menu; className and `data-*` are not passed on;
 *  13. a Palette cannot hold Desktop's results: results are not in groups named by their
 *      headings; an option lacks its icon, detail or shortcut; ArrowDown does not move the active
 *      option across groups and wrap; the active option is not scrolled into view; Enter while
 *      text is being composed (IME) chooses; onSelect is not given the key event (⌘Enter not
 *      told from Enter); no results shows no status; modal, it is not a dialog in the top layer or
 *      Escape does not call onClose;
 *  14. a Sidebar cannot hold Desktop's rows: a group is not named by its heading; a collapsible
 *      group's heading is not a button with `aria-expanded`, or collapsing it does not hide its
 *      rows; arrow keys do not move the focus along the shown rows; a row does not pass on what a
 *      button takes (`title`, `data-*`, its ref).
 * The numbers read are written as the test's output (gaps.json).
 */
const evidence: Record<string, unknown> = {}
test.afterAll(async () => {
  await writeFile(test.info().outputPath('gaps.json'), JSON.stringify(evidence, null, 2) + '\n')
})
const platforms = ['ios', 'macos'] as const
const log = (page: Page) => page.getByTestId('log')
const opacity = (locator: Locator) =>
  locator.evaluate((element) => Number(getComputedStyle(element).opacity))
const colourOf = (page: Page, css: string) =>
  page.evaluate((css) => {
    const element = document.createElement('i')
    element.style.color = css
    document.body.append(element)
    const colour = getComputedStyle(element).color
    element.remove()
    return colour
  }, css)
const levels = (page: Page, css: string) =>
  page.evaluate((css) => {
    const context = document.createElement('canvas').getContext('2d')!
    context.fillStyle = css
    context.fillRect(0, 0, 1, 1)
    return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)]
  }, css)
const token = (page: Page, name: string) =>
  page.evaluate((name) => getComputedStyle(document.body).getPropertyValue(name).trim(), name)

test('1–5. a button passes on what a button takes; variants, sizes, loading, wrapping', async ({
  page,
}) => {
  await open(page, 'variants', { platform: 'macos' })
  const read: Record<string, unknown> = {}
  // 1.
  const bold = page.getByRole('button', { name: 'Bold' })
  await expect(bold).toHaveAttribute('aria-pressed', 'true')
  await expect(bold).toHaveAttribute('data-ref', 'button')
  await expect(bold).toHaveAttribute('data-testid', 'bold')
  await expect(bold).toHaveClass(/\bmine\b/)
  await expect(bold).toHaveClass(/\bmeniscus-glass-button\b/)
  const selected = page.getByRole('button', { name: 'Pinned' })
  await expect(selected).toHaveAttribute('aria-pressed', 'true')
  expect(await selected.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
    await colourOf(page, await token(page, '--accent')),
  )
  expect(
    await selected
      .locator('> *')
      .first()
      .evaluate((element) => getComputedStyle(element).color),
  ).toBe(await colourOf(page, await token(page, '--text-primary')))

  // 2.
  await expectRole(page.getByRole('button', { name: 'Cancel' }), 'control', 'macos')
  const background = (name: string) =>
    page
      .getByRole('button', { name, exact: true })
      .evaluate((element) => getComputedStyle(element).backgroundColor)
  read.primary = await background('Save')
  read.destructive = await background('Delete')
  const colour = (name: string) =>
    page
      .getByRole('button', { name, exact: true })
      .evaluate((element) => getComputedStyle(element).color)
  const accent = await levels(page, await token(page, '--accent')),
    face = await levels(page, read.primary as string)
  expect(Math.max(...face.map((level, k) => Math.abs(level - accent[k]!)))).toBeLessThanOrEqual(8)
  expect(Math.min(...(await levels(page, await colour('Save'))))).toBeGreaterThanOrEqual(225)
  const destructive = page.getByRole('button', { name: 'Delete', exact: true })
  await expect(destructive).toHaveAttribute('data-role', 'control')
  const neutral = await carried(destructive, colourless(materials['macos.button']))
  expect(neutral.shown).toEqual(neutral.meant)
  expect(read.destructive).toBe('rgba(0, 0, 0, 0)')
  expect(await colour('Delete')).toBe(
    await colourOf(page, await token(page, '--destructive-glass')),
  )
  const plain = page.getByRole('button', { name: 'Learn more' })
  await expect(plain).not.toHaveAttribute('data-glass')
  expect(await plain.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
    'rgba(0, 0, 0, 0)',
  )
  expect(await colour('Learn more')).toBe(
    await colourOf(page, 'color-mix(in srgb, currentColor 85%, transparent)'),
  )
  const confirm = page.getByRole('button', { name: 'Confirm' })
  await expect(confirm).not.toHaveAttribute('data-glass')
  expect(await background('Confirm')).toBe(await colourOf(page, await token(page, '--accent')))
  expect(await colour('Confirm')).toBe(await colourOf(page, await token(page, '--accent-on')))

  // 3.
  for (const platform of platforms) {
    await open(page, 'variants', { platform })
    const heights = []
    for (const name of ['Small', 'Regular', 'Large'])
      heights.push((await page.getByRole('button', { name }).boundingBox())!.height)
    read[`sizes/${platform}`] = heights
    expect(heights).toEqual(platform === 'macos' ? [24, 28, 36] : [34, 44, 50])
  }

  // 4.
  await open(page, 'variants', { platform: 'macos' })
  const saving = page.getByRole('button', { name: 'Saving' })
  await expect(saving).toBeDisabled()
  await expect(saving).toHaveAttribute('aria-busy', 'true')
  await expect(saving.locator('.meniscus-glass-spinner')).toHaveCount(1)
  await saving.click({ force: true })
  await expect(log(page)).toHaveText('')

  // 5.
  const long = page.getByTestId('long'),
    column = (await page.getByTestId('narrow').boundingBox())!
  const box = (await long.boundingBox())!
  const overflow = await long.evaluate((element) => element.scrollWidth - element.clientWidth)
  read.wrapped = { box, column, overflow }
  expect(box.height).toBeGreaterThan(40)
  expect(box.width).toBeLessThanOrEqual(column.width)
  expect(overflow).toBe(0)
  evidence.buttons = read
})

test('6–7. text fields pass on what an input takes; a text area grows', async ({ page }) => {
  await open(page, 'inputs', { platform: 'macos' })
  const read: Record<string, unknown> = {}
  // 6.
  const title = page.getByRole('textbox', { name: 'Title' })
  await expect(title).toHaveAttribute('placeholder', 'Untitled')
  await expect(title).toBeFocused()
  await page.keyboard.type('Hello')
  await page.keyboard.press('Enter')
  await expect(log(page)).toHaveText('enter:Hello')
  await expect(page.getByTestId('read')).toHaveText('', { timeout: 100 })
  await page.getByRole('button', { name: 'Read' }).click()
  await expect(page.getByTestId('read')).toHaveText('Hello')
  const wrapper = page.locator('.mine')
  await expect(wrapper).toHaveClass(/\bmeniscus-glass-field\b/)
  await expect(wrapper).not.toHaveAttribute('data-glass')

  // 7.
  const message = page.getByRole('textbox', { name: 'Message' })
  expect(await message.evaluate((element) => element.tagName)).toBe('TEXTAREA')
  const field = page.locator('.composer')
  await expectRole(field, 'field', 'macos')
  const before = (await field.boundingBox())!.height
  await message.click()
  await page.keyboard.type('one')
  await page.keyboard.press('Shift+Enter')
  await page.keyboard.type('two')
  await page.keyboard.press('Shift+Enter')
  await page.keyboard.type('three')
  await page.waitForTimeout(300)
  const after = (await field.boundingBox())!.height
  read.grew = { before, after }
  expect(after).toBeGreaterThan(before + 30)
  // Its glass is made again for the taller field.
  const made = await field.evaluate((element) => {
    const id = element.style.getPropertyValue('--refract').match(/#([^)]+)\)/)?.[1]
    return document
      .getElementById(id!)
      ?.closest('svg')
      ?.innerHTML.includes(`height="${(element as HTMLElement).offsetHeight}"`)
  })
  expect(made).toBe(true)
  for (let k = 0; k < 12; k++) {
    await page.keyboard.press('Shift+Enter')
    await page.keyboard.type(`line ${k}`)
  }
  await page.waitForTimeout(300)
  const most = await message.evaluate((element) => ({
    height: element.clientHeight,
    scroll: element.scrollHeight,
  }))
  read.most = most
  expect(most.scroll).toBeGreaterThan(most.height)
  await page.keyboard.press('Enter')
  await expect(log(page)).toHaveText(/^send:one\ntwo\nthree/)
  await expect(field.getByRole('button', { name: 'Attach' })).toBeVisible()
  await expect(field.getByRole('button', { name: 'Send' })).toBeVisible()
  // A press on the field's glass, not on a button, focuses the text.
  await page.getByRole('button', { name: 'Read' }).focus()
  const box = (await field.boundingBox())!,
    attach = (await field.getByRole('button', { name: 'Attach' }).boundingBox())!
  await page.mouse.click(attach.x + attach.width + 3, box.y + box.height - 4)
  await expect(message).toBeFocused()
  await expect(log(page)).not.toHaveText('attach')
  evidence.inputs = read
})

for (const platform of platforms)
  test(`8. a select is a native pop-up, the platform's (${platform})`, async ({ page }) => {
    await open(page, 'select', { platform })
    const model = page.getByRole('combobox', { name: 'Model' })
    await expect(model.locator('option')).toHaveText(['Fast', 'Deep', 'Mini'])
    await model.selectOption('deep')
    await expect(log(page)).toHaveText('model:deep')
    const wrapper = page.locator('.mine'),
      locked = page.locator('.locked')
    await expect(wrapper.locator('svg[aria-hidden="true"]')).toHaveCount(1)
    const look = (locator: Locator) =>
      locator.evaluate((element) => {
        const style = getComputedStyle(element)
        return {
          glass: element.hasAttribute('data-glass'),
          backdrop: style.backdropFilter,
          fill: style.backgroundColor,
          colour: style.color,
          height: element.getBoundingClientRect().height,
          opacity: Number(style.opacity),
        }
      })
    const read = { mine: await look(wrapper), locked: await look(locked) }
    evidence[`select/${platform}`] = read
    expect(read.mine).toMatchObject({ glass: false, backdrop: 'none', opacity: 1 })
    await expect(page.getByRole('combobox', { name: 'Locked' })).toBeDisabled()
    if (platform === 'macos') {
      expect(read.mine.fill).toBe(await colourOf(page, await token(page, '--fill-bordered')))
      expect(read.mine.height).toBe(24)
      expect(read.mine.colour).toBe(
        await colourOf(page, 'color-mix(in srgb, currentColor 85%, transparent)'),
      )
      expect(read.locked).toMatchObject({
        opacity: 1,
        fill: 'rgba(0, 0, 0, 0.04)',
        colour: await colourOf(page, 'color-mix(in srgb, currentColor 26%, transparent)'),
      })
    } else {
      expect(read.mine.fill).toBe('rgba(0, 0, 0, 0)')
      // The accent as the pop-up takes it (iOS's own).
      const accent = await wrapper.evaluate((element) =>
        getComputedStyle(element).getPropertyValue('--accent').trim(),
      )
      expect(read.mine.colour).toBe(await colourOf(page, accent))
      expect(read.locked).toMatchObject({ opacity: 1, colour: 'rgba(60, 60, 67, 0.3)' })
    }
    // Given a role, that glass, its content at 0.4 disabled.
    await expectRole(page.locator('.glassy'), 'control', platform)
    expect(await opacity(page.getByRole('combobox', { name: 'On glass' }))).toBeCloseTo(0.4, 5)
  })

test('9. a sheet is a modal dialog in the top layer over the veiled window', async ({ page }) => {
  await open(page, 'panels', { platform: 'macos', extra: 'rgb=40,160,90' })
  const opener = page.getByRole('button', { name: 'Open sheet' })
  const centre = { x: 360 + 210, y: 80 + 60 }
  const raw = await pixel(page, centre.x, centre.y),
    outside = await pixel(page, 40, 400)
  await opener.click()
  const sheet = page.getByRole('dialog', { name: 'Sheet' })
  await expect(sheet).toBeVisible()
  const state = await sheet.evaluate((element) => ({
    tag: element.tagName,
    modal: element.matches(':modal'),
    focus: element.contains(document.activeElement),
    backdrop: getComputedStyle(element).backdropFilter,
  }))
  expect(state).toMatchObject({ tag: 'DIALOG', modal: true, focus: true })
  await expectRole(sheet, 'sheet', 'macos')
  // The page behind takes no press.
  await page.getByRole('button', { name: 'Behind' }).click({ force: true, timeout: 1000 })
  await expect(log(page)).toHaveText('')
  const drawn = await pixel(page, centre.x, centre.y),
    beside = await pixel(page, 40, 400)
  evidence.sheet = { state, raw, drawn, outside, beside }
  expect(drawn).not.toEqual(raw)
  for (const [k, level] of outside.entries())
    expect(Math.abs(beside[k]! - (0.4 * level + 0.6 * 180))).toBeLessThanOrEqual(1)
  await page.keyboard.press('Escape')
  await expect(sheet).toHaveCount(0)
  await expect(log(page)).toHaveText('sheet closed')
  await expect(opener).toBeFocused()
})

test('10. a plated glass in the top layer is drawn on a plate there', async ({ page }) => {
  await open(page, 'panels', { platform: 'macos', extra: 'rgb=40,160,90&sheet=ios.switch.lens' })
  const centre = { x: 360 + 210, y: 80 + 60 }
  const raw = await pixel(page, centre.x, centre.y)
  await page.getByRole('button', { name: 'Open sheet' }).click()
  const sheet = page.getByRole('dialog', { name: 'Sheet' })
  await expect(sheet).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
  await page.waitForTimeout(800)
  const drawn = await pixel(page, centre.x, centre.y)
  const cover = await sheet.evaluate((element) => {
    const plate = document.querySelector<HTMLElement>('[data-glass-plate]')!,
      a = plate.getBoundingClientRect(),
      b = element.getBoundingClientRect()
    return {
      within: a.left <= b.left && a.top <= b.top && a.right >= b.right && a.bottom >= b.bottom,
      filter: plate.style.backdropFilter,
    }
  })
  evidence.plate = { raw, drawn, cover }
  expect(drawn).not.toEqual(raw)
  expect(cover.within).toBe(true)
  expect(cover.filter).toContain('url(')
})

test('11. a long tooltip wraps within a bounded width', async ({ page }) => {
  await open(page, 'pills', { platform: 'macos' })
  await page.getByRole('button', { name: 'Help' }).hover()
  const tip = page.getByRole('tooltip').filter({ hasText: 'longer description' })
  await expect(tip).toBeVisible()
  const box = (await tip.boundingBox())!
  evidence.tooltip = box
  expect(box.width).toBeLessThanOrEqual(300)
  expect(box.height).toBeGreaterThan(30)
})

test('12. a menu holds groups, icons, details, shortcuts and a checked item', async ({ page }) => {
  await open(page, 'richmenu', { platform: 'macos' })
  await page.getByRole('button', { name: 'Characters' }).click()
  const menu = page.getByRole('menu', { name: 'Characters' })
  await expect(menu).toHaveAttribute('data-testid', 'rich')
  await expect(menu).toHaveClass(/\bmenu\b/)
  await expect(menu.getByRole('group', { name: 'Characters' })).toBeVisible()
  await expect(menu.getByRole('group', { name: 'Actions' })).toBeVisible()
  const yuki = menu.getByRole('menuitemradio', { name: /Yuki/ })
  await expect(yuki).toHaveAttribute('aria-checked', 'true')
  await expect(yuki).toBeFocused()
  await expect(yuki.locator('svg')).toHaveCount(2) // its icon and its check
  await expect(yuki).toContainText('Online')
  await expect(menu.getByRole('menuitemradio', { name: /Alma/ })).toHaveAttribute(
    'aria-checked',
    'false',
  )
  await expect(menu.getByRole('menuitem', { name: /New character/ }).locator('kbd')).toHaveText(
    '⌘N',
  )
  const focused = () =>
    page.evaluate(() => document.activeElement?.textContent?.replace(/\s+/g, ' ').trim())
  const path = []
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp']) {
    await page.keyboard.press(key)
    path.push(await focused())
  }
  evidence.menu = path
  expect(path).toEqual(['AlmaAway', 'New character⌘N', 'About', 'YukiOnline', 'About'])
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('Enter')
  await expect(log(page)).toHaveText('character:alma')
  await expect(menu).toHaveCount(0)
})

test('13. a palette holds groups of rich results, keys, IME and a modal dialog', async ({
  page,
}) => {
  await open(page, 'commands', { platform: 'macos' })
  const palette = page.getByRole('dialog', { name: 'Commands' })
  const state = await palette.evaluate((element) => ({
    tag: element.tagName,
    modal: element.matches(':modal'),
  }))
  expect(state).toEqual({ tag: 'DIALOG', modal: true })
  const input = palette.getByRole('combobox', { name: 'Commands' })
  await expect(input).toBeFocused()
  const list = palette.getByRole('listbox')
  await expect(list.getByRole('group', { name: 'Messages' })).toBeVisible()
  await expect(list.getByRole('group', { name: 'Commands' })).toBeVisible()
  const first = list.getByRole('option').first()
  await expect(first).toHaveAttribute('aria-selected', 'true')
  await expect(first.locator('svg')).toHaveCount(1)
  await expect(first).toContainText('Yesterday')
  await expect(first.locator('kbd')).toHaveText('↩')
  const active = () =>
    input.evaluate(
      (element) =>
        document.getElementById(element.getAttribute('aria-activedescendant')!)?.dataset.id,
    )
  for (let k = 0; k < 3; k++) await page.keyboard.press('ArrowDown')
  expect(await active()).toBe('message-3')
  await page.keyboard.press('ArrowDown')
  expect(await active()).toBe('command-0')
  // Up past the first wraps to the last, far down a list that scrolls, brought into view.
  for (let k = 0; k < 5; k++) await page.keyboard.press('ArrowUp')
  expect(await active()).toBe('command-15')
  const shown = await list.evaluate((element) => {
    const option = element.querySelector<HTMLElement>('[aria-selected="true"]')!,
      a = option.getBoundingClientRect(),
      b = element.getBoundingClientRect()
    return {
      scrolls: element.scrollHeight > element.clientHeight,
      // Read while it still swells in, the scale leaves the bottoms a ten-millionth apart.
      within: a.top >= b.top - 0.01 && a.bottom <= b.bottom + 0.01,
    }
  })
  expect(shown).toEqual({ scrolls: true, within: true })
  // Enter while composing does not choose.
  await input.evaluate((element) =>
    element.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }),
    ),
  )
  await expect(log(page)).toHaveText('')
  await page.keyboard.press('ControlOrMeta+Enter')
  await expect(log(page)).toHaveText('run:command-15:staged')
  await page.keyboard.press('Enter')
  await expect(log(page)).toHaveText('run:command-15')
  await input.fill('zzz')
  await expect(palette.getByRole('status')).toHaveText('No results')
  await page.keyboard.press('Escape')
  await expect(log(page)).toHaveText('closed')
})

test('14. a sidebar holds groups that collapse; arrow keys move along its rows', async ({
  page,
}) => {
  await open(page, 'sidebar', { platform: 'macos' })
  const sidebar = page.getByRole('navigation', { name: 'Places' })
  await expect(sidebar.getByRole('group', { name: 'Favourites' })).toBeVisible()
  await expect(sidebar.getByRole('group', { name: 'Locations' })).toBeVisible()
  const home = sidebar.getByRole('button', { name: 'Home' })
  await expect(home).toHaveAttribute('aria-current', 'page')
  await expect(home).toHaveAttribute('title', 'Your home folder')
  await expect(home).toHaveAttribute('data-ref', 'row')
  const heading = sidebar.getByRole('button', { name: 'Locations' })
  await expect(heading).toHaveAttribute('aria-expanded', 'true')
  await home.focus()
  const path = []
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'End', 'Home', 'ArrowUp']) {
    await page.keyboard.press(key)
    path.push(await page.evaluate(() => document.activeElement?.textContent))
  }
  expect(path).toEqual(['Documents', 'Photos', 'Desktop', 'Downloads', 'Home', 'Downloads'])
  await heading.click()
  await expect(heading).toHaveAttribute('aria-expanded', 'false')
  await expect(sidebar.getByRole('button', { name: 'Desktop' })).toBeHidden()
  await home.focus()
  await page.keyboard.press('End')
  expect(await page.evaluate(() => document.activeElement?.textContent)).toBe('Photos')
  evidence.sidebar = path
})
