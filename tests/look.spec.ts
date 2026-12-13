import { expect, test, type Locator, type Page } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { open } from './helpers.js'

/*
 * How the controls look together (demo/components case look: every control in each of its states
 * over the picture), against macOS and what Yuki Desktop drew before it took the package (v0.1.1).
 * Failure cases, written before the code:
 *   1. a plain button is more than its label (SwiftUI's `.plain`, measured: scripts/native-ab):
 *      it is glass, has a backdrop filter or a fill, or its label is not the label colour (the
 *      text's at 0.85, AppKit's labelColor); drawn on another glass (a composer's attach button)
 *      it gets a fill or a filter of its own;
 *   2. an unchecked checkbox is see-through: its box is not opaque (white light, dark grey dark)
 *      or has no visible edge; disabled, the box is not still opaque under the label's 0.4;
 *   3. a button's size is not the platform's (measured: scripts/native-ab): small, regular and
 *      large are not 24, 28 and 36 tall on the Mac (34, 44 and 50 on iOS); the Mac's small is not
 *      a rounded rectangle with a 5pt corner, its regular not a capsule, its large's corner not 17
 *      (AppKit's continuous corner, 17.7 as read, short of a capsule's 18); its label is not 12,
 *      14 and 18 in from its ends on the Mac ((h − 10) / 2 on iOS), or not one size (13 on the Mac,
 *      17 on iOS); a one-character label makes it narrower than 1.6 times its height;
 *   4. a text field is not the platform's (measured: scripts/native-ab): a TextField, SearchField
 *      or TextArea on its own (or in a settings row) has a backdrop filter, or its fill and edge
 *      are not the platform's (the Mac's white at 0.86, black at 0.69 dark, under a hairline just
 *      outside it; iOS's white, black dark, under a line inside its edge; iOS's search field the
 *      tertiary fill, no edge); a text field is not 24 tall with a 6.25 corner on the Mac (the
 *      platform's continuous one: 6.5 by its area, a circle of 6 by its pixels; 34 and 5 on iOS),
 *      a search field not a capsule as tall; on the Mac its text is not the label colour (the
 *      text's at 0.85, as AppKit's is); disabled, it does not fade whole to 0.4; a
 *      field given the `field` role (a composer) is not that glass, draws a focus ring, or its
 *      text area is filled; a large text area is not a composer's 46 tall, 14pt on 22pt lines,
 *      its corner 26 and 7 in from its edge;
 *   5. a disabled switch does not fade as iOS's does (measured: scripts/native-ab; the Mac's
 *      chosen from iOS's look: docs/controls.md): on either platform the whole switch is not at
 *      0.5, its track as strong as an enabled one's;
 *   6. a settings group is not the platform's (measured: scripts/native-ab): on the Mac its rows
 *      are not a wash of black at 0.03 (white dark) with a 12pt corner, or its heading is not 13
 *      bold; on iOS they are not opaque, white (dark (28, 28, 30)), with a 26pt corner, or its
 *      heading is not 17 semibold; on either they have an edge. Its controls are not the
 *      platform's in a form: a switch in it is not the one outside it (the Mac's 54 by 24, its
 *      thumb 32 by 20, 2 in at either end of its travel; iOS's 63 by 28, its thumb 37 by 24: the
 *      Mac's iOS's at the Mac's density, with no small one); on the Mac its pop-up button keeps
 *      the bordered fill, or has no 20pt circle of that fill 3 in from its end behind its
 *      chevrons, or is not 24 tall; on iOS its pop-up button draws a circle;
 *   7. a disabled control does not fade as the rest do: what it shows (a button's or a stepper
 *      half's content, a segmented control's items and selection, its selection's glass too when
 *      it is disabled while held, a checkbox, a field) is not at 0.4 in all (a switch fades as
 *      iOS's does: 5); the Mac's disabled slider is not at 0.5 whole
 *      as iOS's is (its look iOS's), its fill the accent still; its disabled pop-up button fades,
 *      or its label is not the tertiary label (the text's at 0.26, AppKit's:
 *      scripts/native-ab);
 *   8. a row of regular controls is not the platform's (measured: scripts/native-ab): side by
 *      side on the Mac, a button is not 28 tall, a pop-up button, a text field and a stepper not
 *      24 (AppKit's regular size), the stepper not 20 wide, or the pop-up button's label and the
 *      field's text not 12.5 and 6 in from their start;
 *   9. a focus ring differs from control to control: focused from the keyboard, a button, a
 *      switch, a segment, a checkbox, a select, a text field and a slider do not all draw the same
 *      3pt ring of the accent at 55%.
 * The numbers read are written as the test's output (look.json).
 */
const evidence: Record<string, unknown> = {}
test.afterAll(async () => {
  await writeFile(test.info().outputPath('look.json'), JSON.stringify(evidence, null, 2) + '\n')
})
const themes = ['light', 'dark'] as const
const platforms = ['macos', 'ios'] as const

// A CSS colour as 8-bit RGBA, alpha 0–1.
const rgba = (page: Page, css: string) =>
  page.evaluate((css) => {
    const context = new OffscreenCanvas(1, 1).getContext('2d')!
    context.fillStyle = css
    context.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
    return [r!, g!, b!, Math.round((a! / 255) * 100) / 100]
  }, css)
const style = (locator: Locator) =>
  locator.evaluate((element) => {
    const s = getComputedStyle(element)
    return {
      background: s.backgroundColor,
      backdrop: s.backdropFilter,
      border: s.borderTopWidth,
      borderColour: s.borderTopColor,
      shadow: s.boxShadow,
      opacity: Number(s.opacity),
      height: (element as HTMLElement).getBoundingClientRect().height,
      width: (element as HTMLElement).getBoundingClientRect().width,
      paddingLeft: parseFloat(s.paddingLeft),
      paddingRight: parseFloat(s.paddingRight),
      paddingTop: parseFloat(s.paddingTop),
      radius: parseFloat(s.borderTopLeftRadius),
      fontSize: parseFloat(s.fontSize),
      fontWeight: Number(s.fontWeight),
      lineHeight: s.lineHeight,
      colour: s.color,
      outline: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`,
    }
  })
// What reaches the screen of an element: its opacity and every ancestor's, multiplied.
const shown = (locator: Locator) =>
  locator.evaluate((element) => {
    let opacity = 1
    for (let node: Element | null = element; node; node = node.parentElement)
      opacity *= Number(getComputedStyle(node).opacity)
    return Math.round(opacity * 1000) / 1000
  })
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const field = (page: Page, name: string) =>
  page.locator('.meniscus-glass-field').filter({ has: page.getByLabel(name, { exact: true }) })
// An opaque field's fill: white light; a dark grey (each channel 30–60) dark.
const opaqueFill = (theme: 'light' | 'dark', [r, g, b, a]: number[]) =>
  a === 1 &&
  (theme === 'light' ? r! + g! + b! === 765 : [r, g, b].every((c) => c! >= 30 && c! <= 60))
// A visible edge: a line at least 1px wide, at least 0.15 opaque (a border, or a ring drawn by a
// box shadow).
const edged = async (
  page: Page,
  read: { border: string; borderColour: string; shadow: string },
) => {
  if (parseFloat(read.border) >= 1) return (await rgba(page, read.borderColour))[3]! >= 0.15
  const ring = read.shadow.match(/^(rgba?\([^)]*\)|color\([^)]*\)) 0px 0px 0px (\d+(?:\.\d+)?)px/)
  return !!ring && Number(ring[2]) >= 1 && (await rgba(page, ring[1]!))[3]! >= 0.15
}

for (const theme of themes)
  test(`1. a plain button is its label alone (${theme})`, async ({ page }) => {
    await open(page, 'look', { platform: 'macos', theme })
    await page.waitForTimeout(800)
    const read: Record<string, unknown> = {}
    const text = await page.evaluate(() => getComputedStyle(document.body).color),
      label = await rgba(page, `color-mix(in srgb, ${text} 85%, transparent)`)
    for (const name of ['Learn more', 'Learn off', 'Add']) {
      const plain = button(page, name),
        look = await style(plain)
      read[name] = { glass: await plain.getAttribute('data-glass'), ...look }
      await expect(plain, name).not.toHaveAttribute('data-glass')
      expect(look.backdrop, name).toBe('none')
      expect((await rgba(page, look.background))[3], `${name}: no fill`).toBe(0)
      expect(await rgba(page, look.colour), name).toEqual(label)
    }
    // On a composer's glass, its label alone.
    const attach = field(page, 'Prompt').getByRole('button', { name: 'Attach' }),
      on = await style(attach)
    read.attach = on
    await expect(attach).not.toHaveAttribute('data-glass')
    expect(on.backdrop).toBe('none')
    expect((await rgba(page, on.background))[3]).toBe(0)
    evidence[`plain/${theme}`] = read
  })

for (const theme of themes)
  test(`2. a checkbox is an opaque box with an edge (${theme})`, async ({ page }) => {
    await open(page, 'look', { platform: 'macos', theme })
    const read: Record<string, unknown> = {}
    for (const name of ['Unchecked', 'Unavailable']) {
      const box = page.getByRole('checkbox', { name }),
        look = await style(box),
        fill = await rgba(page, look.background)
      read[name] = { ...look, fill, label: await shown(box.locator('xpath=..')) }
      expect(opaqueFill(theme, fill), `${name}: ${fill}`).toBe(true)
      expect(await edged(page, look), name).toBe(true)
    }
    expect(await shown(page.getByRole('checkbox', { name: 'Unavailable' }))).toBeCloseTo(0.4, 3)
    evidence[`checkbox/${theme}`] = read
  })

for (const platform of platforms)
  test(`3. button sizes are the platform's (${platform})`, async ({ page }) => {
    await open(page, 'look', { platform })
    const read: Record<string, unknown> = {}
    const mac = platform === 'macos'
    const heights = mac ? [24, 28, 36] : [34, 44, 50]
    for (const [index, name] of ['小', '一般', '大'].entries()) {
      const look = await style(button(page, name)),
        height = heights[index]!
      read[name] = look
      expect(look.height, name).toBe(height)
      const inset = mac ? [12, 14, 18][index]! : (height - 10) / 2
      expect(look.paddingLeft, `${name}: padding`).toBe(inset)
      expect(look.paddingRight, `${name}: padding`).toBe(inset)
      expect(look.width, `${name}: width`).toBeGreaterThanOrEqual(height * 1.6)
      if (mac && index === 0) expect(look.radius, `${name}: rounded rectangle`).toBe(5)
      else if (mac && index === 2) expect(look.radius, `${name}: continuous corner`).toBe(17)
      else expect(look.radius, `${name}: capsule`).toBeGreaterThanOrEqual(height / 2)
      expect(look.fontSize, `${name}: text`).toBe(mac ? 13 : 17)
    }
    for (const [name, height] of [
      ['Small', heights[0]],
      ['Large', heights[2]],
    ] as const)
      expect((await style(button(page, name))).height, name).toBe(height)
    evidence[`sizes/${platform}`] = read
  })

for (const theme of themes)
  for (const platform of platforms)
    test(`4. a text field is the platform's; a composer is glass (${platform}, ${theme})`, async ({
      page,
    }) => {
      await open(page, 'look', { platform, theme })
      await page.waitForTimeout(800)
      const read: Record<string, unknown> = {}
      const mac = platform === 'macos',
        dark = theme === 'dark',
        fill = mac
          ? dark
            ? 'rgba(0, 0, 0, 0.69)'
            : 'rgba(255, 255, 255, 0.86)'
          : dark
            ? 'rgb(0, 0, 0)'
            : 'rgb(255, 255, 255)',
        edge = mac
          ? dark
            ? /^rgba\(255, 255, 255, 0\.055\) 0px 0px 0px 1px$/
            : /^rgba\(0, 0, 0, 0\.07\) 0px 0px 0px 1px$/
          : dark
            ? /^rgba\(255, 255, 255, 0\.2\) 0px 0px 0px 0\.33\d*px inset$/
            : /^rgba\(0, 0, 0, 0\.2\) 0px 0px 0px 0\.33\d*px inset$/
      for (const name of ['Address', 'Find', 'Notes', 'Server', 'Locked']) {
        const frame = field(page, name),
          look = await style(frame)
        read[name] = { glass: await frame.getAttribute('data-glass'), ...look }
        await expect(frame, name).not.toHaveAttribute('data-glass')
        expect(look.backdrop, name).toBe('none')
        if (name === 'Find' && !mac) {
          expect(look.background).toBe(`rgba(118, 118, 128, ${dark ? 0.24 : 0.12})`)
          expect(look.shadow).toBe('none')
        } else {
          expect(look.background, name).toBe(fill)
          expect(look.shadow, name).toMatch(edge)
        }
      }
      const address = read.Address as Awaited<ReturnType<typeof style>>,
        find = read.Find as Awaited<ReturnType<typeof style>>
      expect([address.height, address.radius]).toEqual(mac ? [24, 6.25] : [34, 5])
      // Its text: on the Mac the field's colour at 0.85, on iOS the field's.
      const typed = await style(page.getByLabel('Address', { exact: true }))
      expect(await rgba(page, typed.colour)).toEqual(
        await rgba(
          page,
          mac ? `color-mix(in srgb, ${address.colour} 85%, transparent)` : address.colour,
        ),
      )
      expect(find.height).toBe(mac ? 24 : 44)
      expect(find.radius).toBeGreaterThanOrEqual(find.height / 2)
      expect(await shown(field(page, 'Locked'))).toBeCloseTo(0.4, 3)
      // A field not glass keeps its focus ring.
      await page.getByLabel('Address', { exact: true }).focus()
      expect((await style(field(page, 'Address'))).outline).toMatch(/^solid 3px/)

      const composer = field(page, 'Prompt'),
        prompt = page.getByLabel('Prompt', { exact: true })
      await expect(composer).toHaveAttribute('data-glass', 'field')
      expect((await style(composer)).backdrop).toContain('url(')
      expect((await rgba(page, (await style(prompt)).background))[3]).toBe(0)
      await prompt.focus()
      const large = await style(composer),
        text = await style(prompt)
      read.composer = { large, text }
      expect(large.outline).toMatch(/^none/)
      if (platform === 'macos') {
        expect(large.height).toBe(46)
        expect(large.radius).toBe(26)
        expect(large.paddingLeft).toBe(7)
        expect(large.paddingTop).toBe(7)
        expect(text.fontSize).toBe(14)
        expect(text.lineHeight).toBe('22px')
      }
      evidence[`fields/${platform}/${theme}`] = read
    })

for (const platform of platforms)
  test(`5. a disabled switch fades as iOS's does (${platform})`, async ({ page }) => {
    await open(page, 'look', { platform })
    const read: Record<string, unknown> = {}
    const toggle = (name: string) => page.getByRole('switch', { name, exact: true }),
      track = async (name: string) => (await rgba(page, (await style(toggle(name))).background))[3]!
    for (const name of ['Off', 'On']) {
      const locked = toggle(`${name} locked`),
        thumb = locked.locator('.meniscus-glass-toggle-thumb'),
        enabled = toggle(name).locator('.meniscus-glass-toggle-thumb')
      const look = {
        switch: await shown(locked),
        thumb: await shown(thumb),
        track: await track(`${name} locked`),
        enabledTrack: await track(name),
        fill: (await style(thumb)).background,
        enabledFill: (await style(enabled)).background,
      }
      read[name] = look
      expect(look.switch, name).toBeCloseTo(0.5, 3)
      expect(look.track, name).toBe(look.enabledTrack)
    }
    evidence[`toggle/${platform}`] = read
  })

// A group of settings as each platform draws it: its rows' fill by theme, their corner, and its
// heading's size and weight; a switch in it and one outside it (each its track, its thumb's size
// and inset) and whether its pop-up button is the form's (no fill, a 20pt circle at its end).
const settings = {
  macos: {
    fill: { light: [0, 0, 0, 0.03], dark: [255, 255, 255, 0.03] },
    radius: 12,
    heading: [13, 700],
    switches: [
      [54, 24, 32, 20, 2, 2],
      [54, 24, 32, 20, 2, 2],
    ],
    circle: true,
  },
  ios: {
    fill: { light: [255, 255, 255, 1], dark: [28, 28, 30, 1] },
    radius: 26,
    heading: [17, 600],
    switches: [
      [63, 28, 37, 24, 2, 2],
      [63, 28, 37, 24, 2, 2],
    ],
    circle: false,
  },
}
// A switch's track and thumb, and how far in the thumb lies from the track's top and from the end
// it rests at (its travel's end).
const switchBox = (locator: Locator) =>
  locator.evaluate((element) => {
    const track = element.getBoundingClientRect(),
      thumb = element.querySelector('.meniscus-glass-toggle-thumb')!.getBoundingClientRect(),
      end =
        element.getAttribute('aria-checked') === 'true'
          ? track.right - thumb.right
          : thumb.left - track.left
    return [track.width, track.height, thumb.width, thumb.height, thumb.top - track.top, end].map(
      (length) => +length.toFixed(2),
    )
  })
// A pop-up button's frame and the circle drawn before its content (none: no circle).
const popUp = (locator: Locator) =>
  locator.evaluate((element) => {
    const frame = getComputedStyle(element),
      circle = getComputedStyle(element, '::before'),
      box = element.getBoundingClientRect()
    return {
      background: frame.backgroundColor,
      height: box.height,
      circle:
        circle.content === 'none'
          ? null
          : {
              size: [parseFloat(circle.width), parseFloat(circle.height)],
              right: parseFloat(circle.right),
              radius: circle.borderRadius,
              background: circle.backgroundColor,
            },
    }
  })
for (const platform of platforms)
  for (const theme of themes)
    test(`6. a settings group is the platform's (${platform}, ${theme})`, async ({ page }) => {
      await open(page, 'look', { platform, theme })
      const group = page.getByTestId('settings'),
        rows = await style(group.locator('.meniscus-glass-settings-rows')),
        heading = await style(group.getByRole('heading', { name: 'Notifications' })),
        fill = await rgba(page, rows.background),
        look = settings[platform],
        switches = [
          await switchBox(group.getByRole('switch', { name: 'Alerts' })),
          await switchBox(page.getByRole('switch', { name: 'Off locked' })),
        ],
        select = await popUp(group.locator('.meniscus-glass-select')),
        bordered = await style(field(page, 'Mode'))
      evidence[`settings/${platform}/${theme}`] = { rows, fill, heading, switches, select }
      expect(fill).toEqual(look.fill[theme])
      expect(rows.radius).toBe(look.radius)
      expect(await edged(page, rows)).toBe(false)
      expect([heading.fontSize, heading.fontWeight]).toEqual(look.heading)
      expect(switches).toEqual(look.switches)
      if (look.circle) {
        expect((await rgba(page, select.background))[3]).toBe(0)
        expect(select.height).toBe(24)
        expect(select.circle).toEqual({
          size: [20, 20],
          right: 3,
          radius: '50%',
          background: bordered.background,
        })
      } else expect(select.circle).toBeNull()
    })

test('7. every disabled control fades to 0.4', async ({ page }) => {
  await open(page, 'look', { platform: 'macos' })
  const content = (locator: Locator) => locator.locator('.meniscus-glass-content').first()
  const faded: Record<string, Locator> = {
    'button content': content(button(page, 'Cancel off')),
    'plain content': content(button(page, 'Learn off')),
    'toolbar content': content(button(page, 'Forward')),
    'stepper half': content(button(page, 'Increase')),
    'segment items': page.getByRole('tablist', { name: 'Locked range' }).getByRole('tab').first(),
    'segment selection': page
      .getByRole('tablist', { name: 'Locked range' })
      .locator('.meniscus-glass-segment-thumb'),
    checkbox: page.getByRole('checkbox', { name: 'Unavailable' }),
    field: field(page, 'Locked'),
  }
  const read: Record<string, number> = {}
  for (const [name, locator] of Object.entries(faded)) read[name] = await shown(locator)
  // The Mac's slider, iOS's, at 0.5 whole, its fill the accent still.
  const slider = page.getByRole('slider', { name: 'Locked level' }),
    fill = await style(slider.locator('.meniscus-glass-slider-track > span')),
    accent = await style(
      page
        .getByRole('slider', { name: 'Level', exact: true })
        .locator('.meniscus-glass-slider-track > span'),
    )
  evidence.disabled = { ...read, slider: await shown(slider), fill: fill.background }
  expect(read).toEqual(Object.fromEntries(Object.keys(faded).map((name) => [name, 0.4])))
  expect(await shown(slider)).toBe(0.5)
  expect(fill.background).toBe(accent.background)
  const locked = page.getByLabel('Locked mode', { exact: true })
  expect(await shown(locked)).toBe(1)
  expect((await rgba(page, (await style(locked)).colour))[3]).toBe(0.26)
})

// Held, the selection is glass laid on a plate (plate.ts); disabled then, it springs back to rest
// with its glass still drawn, which fades with it.
test('7. a segmented control disabled while held fades its glass to 0.4', async ({ page }) => {
  await open(page, 'look', { platform: 'ios' })
  const control = page.getByRole('tablist', { name: 'Range', exact: true }),
    thumb = control.locator('.meniscus-glass-segment-thumb'),
    rest = (await thumb.boundingBox())!
  await page.mouse.move(rest.x + rest.width / 2, rest.y + rest.height / 2)
  await page.mouse.down()
  await expect(thumb).toHaveAttribute('data-refracting', 'true', { timeout: 5000 })
  await control.evaluate((segment) =>
    segment.querySelectorAll('button').forEach((item) => (item.disabled = true)),
  )
  const read = {
    selection: await shown(thumb),
    glass: await shown(control.locator('[data-glass-plate]')),
  }
  await page.mouse.up()
  evidence.disabledHeld = read
  expect(read).toEqual({ selection: 0.4, glass: 0.4 })
})

test("8. a row of regular controls is each the platform's size", async ({ page }) => {
  await open(page, 'look', { platform: 'macos' })
  const row = page.getByTestId('line')
  const read = {
    button: await style(button(page, 'Apply')),
    select: await style(page.getByLabel('Mode', { exact: true })),
    field: await style(field(page, 'Name')),
    stepper: await style(row.getByRole('group', { name: 'Copies' })),
  }
  evidence.line = read
  expect(Object.values(read).map((look) => look.height)).toEqual([28, 24, 24, 24])
  expect(read.stepper.width).toBe(20)
  expect([read.select.paddingLeft, read.field.paddingLeft]).toEqual([12.5, 6])
})

test('9. one focus ring for every control', async ({ page }) => {
  await open(page, 'look', { platform: 'macos' })
  await page.keyboard.press('Tab')
  const ringed: Record<string, [Locator, Locator]> = {
    button: [button(page, 'Cancel'), button(page, 'Cancel')],
    switch: [
      page.getByRole('switch', { name: 'Off', exact: true }),
      page.getByRole('switch', { name: 'Off', exact: true }),
    ],
    segment: [
      page.getByRole('tab', { name: 'Week' }).first(),
      page.getByRole('tab', { name: 'Week' }).first(),
    ],
    checkbox: [
      page.getByRole('checkbox', { name: 'Unchecked' }),
      page.getByRole('checkbox', { name: 'Unchecked' }),
    ],
    select: [page.getByLabel('Mode', { exact: true }), field(page, 'Mode')],
    field: [page.getByLabel('Address', { exact: true }), field(page, 'Address')],
    slider: [
      page.getByRole('slider', { name: 'Level', exact: true }),
      page
        .getByRole('slider', { name: 'Level', exact: true })
        .locator('.meniscus-glass-slider-thumb'),
    ],
  }
  const read: Record<string, string> = {}
  for (const [name, [target, ring]] of Object.entries(ringed)) {
    await target.focus()
    const outline = (await style(ring)).outline
    const [kind, width, ...colour] = outline.split(' ')
    read[name] = `${kind} ${width} ${(await rgba(page, colour.join(' '))).join(',')}`
  }
  evidence.focus = read
  const meant = await page.evaluate(() => {
    const probe = document.createElement('i')
    probe.style.color = 'color-mix(in srgb, var(--accent) 55%, transparent)'
    document.body.append(probe)
    const colour = getComputedStyle(probe).color
    probe.remove()
    return colour
  })
  const ring = `solid 3px ${(await rgba(page, meant)).join(',')}`
  expect(read).toEqual(Object.fromEntries(Object.keys(ringed).map((name) => [name, ring])))
})
