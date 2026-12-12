/*
 * The README's pictures and clips, drawn from the demo pages (demo/gallery.html, the showcase,
 * demo/components.html, demo/fusion.html) at twice the page's pixels:
 *   node scripts/readme-media/capture.ts <out dir> <origin> [native A/B out dir…]
 * A still is written as <out>/<name>.png; a clip as <out>/<name>/<n>.jpg with <out>/<name>.json,
 * each frame's duration in milliseconds as it was shown. Pictures that set two renders side by side
 * are composed on a page of their own, labels included. Given the out dirs of native A/B runs
 * (scripts/native-ab/run.sh), the platform's own controls are set beside ours from their
 * captures. encode.py turns all of it into docs/media.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, type Locator } from '@playwright/test'

type Box = { x: number; y: number; width: number; height: number }
type Shot = { png: Buffer; width: number; height: number }

const [out, origin, ...natives] = process.argv.slice(2) as [string, string, ...string[]]
const scale = 2
mkdirSync(out, { recursive: true })

// Drawn by the GPU (Metal on a Mac): software compositing cannot keep a clip near 30 frames a
// second at twice the page's pixels.
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'],
})
const context = await browser.newContext({ deviceScaleFactor: scale })
const page = await context.newPage()

async function visit(path: string, viewport: { width: number; height: number }, css = '') {
  await page.setViewportSize(viewport)
  await page.goto(`${origin}/${path}`)
  if (css) await page.addStyleTag({ content: css })
  await settle()
}
// Fonts in, every glass shown bent, its spring risen.
async function settle() {
  await page.evaluate(() => document.fonts.ready.then(() => {}))
  await page
    .waitForFunction(
      () =>
        [...document.querySelectorAll<HTMLElement>('[data-glass]')].every(
          (element) =>
            !element.offsetWidth ||
            element.dataset.refracting === 'true' ||
            'onGlass' in element.dataset ||
            ['thumb', 'thumb.slider'].includes(element.dataset.role ?? ''),
        ),
      undefined,
      { timeout: 8000 },
    )
    .catch(() => {})
  await page.waitForTimeout(1200)
}

const around = async (locators: Locator[], pad = 0): Promise<Box> => {
  const boxes = await Promise.all(locators.map(async (locator) => (await locator.boundingBox())!))
  const x = Math.min(...boxes.map((box) => box.x)) - pad,
    y = Math.min(...boxes.map((box) => box.y)) - pad
  return {
    x: Math.floor(x),
    y: Math.floor(y),
    width: Math.ceil(Math.max(...boxes.map((box) => box.x + box.width)) + pad - x),
    height: Math.ceil(Math.max(...boxes.map((box) => box.y + box.height)) + pad - y),
  }
}

async function still(clip: Box): Promise<Shot> {
  const png = await page.screenshot({ clip, scale: 'device' })
  return { png, width: clip.width, height: clip.height }
}

/*
 * A clip: the page's pixels within `clip`, taken one after another for as long as `act` runs (about
 * 30 a second), each held for as long as it was on screen.
 */
async function record(name: string, clip: Box, act: () => Promise<void>) {
  const frames: { data: Buffer; at: number }[] = []
  // The first screenshots of a page are slow to come; taken before the clip starts.
  for (let k = 0; k < 3; k++) await page.screenshot({ clip, scale: 'device' })
  let going = true
  const loop = (async () => {
    while (going) {
      const at = performance.now()
      const data = await page.screenshot({
        type: 'jpeg',
        quality: 95,
        clip,
        scale: 'device',
        caret: 'initial',
      })
      frames.push({ data, at })
    }
  })()
  await act()
  going = false
  await loop
  mkdirSync(join(out, name), { recursive: true })
  const durations = frames.map((frame, k) =>
    Math.round((frames[k + 1]?.at ?? frame.at + 33) - frame.at),
  )
  frames.forEach((frame, k) =>
    writeFileSync(join(out, name, `${String(k).padStart(4, '0')}.jpg`), frame.data),
  )
  writeFileSync(join(out, `${name}.json`), JSON.stringify({ durations }) + '\n')
  console.log(`${name}: ${frames.length} frames, ${durations.reduce((a, b) => a + b, 0)} ms`)
}

const hold = (ms: number) => page.waitForTimeout(ms)
const centre = async (locator: Locator) => {
  const box = (await locator.boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box }
}
// Pressed where it lies, held, dragged through `path` (offsets in points), let go.
async function press(locator: Locator, held: number, path: { dx: number; dy?: number }[] = []) {
  const { x, y } = await centre(locator)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await hold(held)
  for (const { dx, dy = 0 } of path) {
    await page.mouse.move(x + dx, y + dy, { steps: 24 })
    await hold(250)
  }
  await page.mouse.up()
}

/*
 * Composition: renders laid out on a page of their own (rows of cells, each a render with its
 * label), written as <out>/<name>.png at the same scale. `split` lays the second render over the
 * first, cut along a diagonal, instead.
 */
type Cell = { shot: Shot; label?: string }
const url = (shot: Shot) => `data:image/png;base64,${shot.png.toString('base64')}`
const label = (text = '') =>
  text ? `<figcaption>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</figcaption>` : ''
const sheet = `
  * { box-sizing: border-box; margin: 0 }
  body { background: #101114; color: #f2f3f5; font: 600 15px/20px -apple-system, BlinkMacSystemFont, sans-serif; display: inline-block; padding: 16px }
  .rows { display: grid; gap: 16px }
  .row { display: flex; gap: 16px; align-items: flex-start }
  figure { display: grid; gap: 8px }
  figure img { display: block; border-radius: 10px }
  figcaption { color: #c9ccd3; font-weight: 500; padding-left: 2px }
  figcaption b { color: #fff }
`
async function compose(name: string, rows: Cell[][], note = '') {
  await page.setViewportSize({ width: 4000, height: 3000 })
  await page.setContent(
    `<style>${sheet}</style><div class="rows">${rows
      .map(
        (row) =>
          `<div class="row">${row
            .map(
              ({ shot, label: text }) =>
                `<figure><img src="${url(shot)}" width="${shot.width}" height="${shot.height}">${label(text)}</figure>`,
            )
            .join('')}</div>`,
      )
      .join('')}${note ? `<p class="note">${note}</p>` : ''}</div>`,
  )
  await page.addStyleTag({
    content: `.note { color: #8d919a; font-weight: 400; font-size: 12px; line-height: 16px; width: 0; min-width: 100% }`,
  })
  await page.evaluate(() =>
    Promise.all([...document.images].map((image) => image.decode())).then(() => {}),
  )
  await page.locator('body').screenshot({ path: join(out, `${name}.png`), scale: 'device' })
  console.log(`${name}: composed`)
}
async function split(name: string, first: Cell, second: Cell) {
  const { width, height } = first.shot
  await page.setViewportSize({ width, height })
  await page.setContent(`<style>
    * { margin: 0 } body { position: relative; width: ${width}px; height: ${height}px; overflow: hidden; font: 600 14px/18px -apple-system, BlinkMacSystemFont, sans-serif }
    img { position: absolute; inset: 0; display: block }
    .second { clip-path: polygon(58% 0, 100% 0, 100% 100%, 42% 100%) }
    .seam { position: absolute; inset: 0; background: linear-gradient(to top right, transparent calc(50% - 1px), rgb(255 255 255 / 0.85) calc(50% - 1px), rgb(255 255 255 / 0.85) calc(50% + 1px), transparent calc(50% + 1px)); clip-path: polygon(58% 0, 42% 100%, 42% 100%, 58% 0) }
    span { position: absolute; padding: 4px 10px; border-radius: 99px; background: rgb(0 0 0 / 0.55); color: #fff }
  </style>
  <img src="${url(first.shot)}" width="${width}" height="${height}">
  <img class="second" src="${url(second.shot)}" width="${width}" height="${height}">
  <span style="left: 16px; bottom: 16px">${first.label}</span>
  <span style="right: 16px; bottom: 16px">${second.label}</span>`)
  await page.evaluate(() =>
    Promise.all([...document.images].map((image) => image.decode())).then(() => {}),
  )
  await page.screenshot({ path: join(out, `${name}.png`), scale: 'device' })
  console.log(`${name}: composed`)
}
const save = (name: string, shot: Shot) => {
  writeFileSync(join(out, `${name}.png`), shot.png)
  console.log(`${name}: ${shot.width}×${shot.height} pt`)
}

// Hides what a case lays out beside the one piece a clip is about.
const alone = (keep: string) =>
  `.column > :not(${keep}) { display: none !important } #root { padding: 20px 24px }`
// What a case reports (its <output>) is for the tests, not the picture.
const hush = 'output { display: none !important }'

/* The gallery: an iPhone and a Mac, every surface by its role, over wallpapers the page draws. */
const wide = { width: 1440, height: 900 }
const phone = () => page.getByRole('region', { name: 'iPhone' })
const mac = () => page.getByRole('region', { name: 'Mac' })

/*
 * Each picture or clip by its name; ONLY=<name>,<name> makes just those (`native` for the ones
 * set beside the platform's own).
 */
const only = process.env.ONLY?.split(',')
const want = (name: string) => !only || only.includes(name)

if (want('hero')) {
  await visit('gallery.html?screen=home&theme=light', wide)
  save('hero', await still(await around([phone(), mac()], 12)))
}

if (want('compare-theme')) {
  const app: Record<string, Shot> = {}
  for (const theme of ['light', 'dark']) {
    await visit(`gallery.html?screen=app&theme=${theme}`, wide)
    app[theme] = await still(await around([phone(), mac()], 12))
  }
  await split(
    'compare-theme',
    { shot: app.light!, label: 'Light' },
    { shot: app.dark!, label: 'Dark' },
  )
}

/*
 * The same glass with the package's filter set aside: each glass keeps its own blur and what it
 * draws outside, and in place of the lens, tone and rim takes the usual web recipe, a saturated
 * blur under a translucent white fill and a hairline.
 */
if (want('compare-blur')) {
  const plain = `[data-refracting='true'] {
    --refract: saturate(1.8) !important;
    background-color: rgb(255 255 255 / 0.22) !important;
    box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.45) !important;
  }`
  const flat: Record<string, Shot[]> = {}
  for (const [kind, css] of [
    ['glass', ''],
    ['plain', plain],
  ] as const) {
    await visit('gallery.html?screen=home&theme=light', wide, css)
    const box = (await mac().getByRole('dialog', { name: 'Spotlight' }).boundingBox())!
    flat[kind] = [
      await still({
        x: Math.round(box.x - 24),
        y: Math.round(box.y - 110),
        width: Math.round(box.width + 48),
        height: Math.round(box.height + 134),
      }),
      await still(await around([mac().getByRole('toolbar', { name: 'Dock' })], 18)),
    ]
  }
  await compose('compare-blur', [
    [
      { shot: flat.glass![0]!, label: 'meniscus-glass' },
      { shot: flat.plain![0]!, label: 'backdrop-filter: blur() saturate() + white fill' },
    ],
    [
      { shot: flat.glass![1]!, label: 'meniscus-glass' },
      { shot: flat.plain![1]!, label: 'blur() saturate() + white fill' },
    ],
  ])
}

/* One set of components, drawn for each platform. */
if (want('compare-platform')) {
  const look: Record<string, Shot> = {}
  for (const platform of ['macos', 'ios']) {
    await visit(
      `components.html?case=look&platform=${platform}`,
      { width: 800, height: 900 },
      `.look > [data-testid='disabled'], .look > [data-testid='settings'] ~ * { display: none !important }`,
    )
    await page.getByRole('textbox', { name: 'Name' }).fill('Meniscus')
    await page.locator('body').click({ position: { x: 790, y: 890 } })
    await hold(300)
    look[platform] = await still(await around([page.locator('.look')], 16))
  }
  await compose('compare-platform', [
    [
      { shot: look.macos!, label: 'GlassPlatform value="macos"' },
      { shot: look.ios!, label: 'GlassPlatform value="ios"' },
    ],
  ])
}

/* Over colour: the controls legible.spec.ts holds to the platform's own contrast. */
if (want('compare-colour')) {
  const over: Cell[] = []
  for (const [theme, rgb, text] of [
    ['light', '225,59,62', 'Light, over red'],
    ['light', '92,151,59', 'Light, over green'],
    ['dark', '136,38,40', 'Dark, over red'],
    ['dark', '40,64,150', 'Dark, over blue'],
  ] as const) {
    await visit(`components.html?case=chosen&platform=macos&theme=${theme}&rgb=${rgb}`, {
      width: 400,
      height: 760,
    })
    over.push({ shot: await still(await around([page.locator('.column')], 20)), label: text })
  }
  await compose('compare-colour', [over])
}

/* Clips. */
if (want('switch')) {
  await visit(
    'components.html?case=controls&platform=ios',
    { width: 368, height: 84 },
    alone('.row:first-child'),
  )
  const toggle = page.getByRole('switch', { name: 'Switch', exact: true })
  await record('switch', { x: 0, y: 0, width: 368, height: 84 }, async () => {
    await hold(500)
    await press(toggle, 500)
    await hold(900)
    await press(toggle, 500)
    await hold(900)
  })
}

if (want('segmented')) {
  await visit(
    'components.html?case=controls&platform=macos',
    { width: 368, height: 76 },
    alone('[role=tablist]'),
  )
  const segments = page.getByRole('tablist', { name: 'View' })
  const { box } = await centre(segments)
  const third = box.width / 3
  await record('segmented', { x: 0, y: 0, width: 368, height: 76 }, async () => {
    await hold(500)
    await press(segments.getByRole('tab', { name: 'One' }), 300, [{ dx: third }, { dx: 2 * third }])
    await hold(700)
    await segments.getByRole('tab', { name: 'Two' }).click()
    await hold(700)
    await press(segments.getByRole('tab', { name: 'Two' }), 300, [{ dx: -third }])
    await hold(800)
  })
}

if (want('slider')) {
  await visit(
    'components.html?case=controls&platform=ios&theme=dark',
    { width: 368, height: 84 },
    alone('[role=slider]'),
  )
  const { box } = await centre(page.getByRole('slider', { name: 'Level' }))
  const thumb = page.locator('[role=slider] [data-role="thumb.slider"]')
  await record('slider', { x: 0, y: 0, width: 368, height: 84 }, async () => {
    await hold(500)
    await press(thumb, 400, [{ dx: box.width * 0.42 }, { dx: -box.width * 0.3 }, { dx: 0 }])
    await hold(900)
  })
}

if (want('buttons')) {
  await visit(
    'components.html?case=variants&platform=ios',
    { width: 480, height: 150 },
    `.column > :not(.row:first-child, .row:nth-child(3)), output { display: none !important } .column { width: auto }`,
  )
  await record('buttons', await around([page.locator('.column')], 16), async () => {
    await hold(400)
    for (const name of ['Save', 'Cancel', 'Delete', 'Confirm']) {
      await press(page.getByRole('button', { name, exact: true }), 380)
      await hold(450)
    }
    await hold(300)
  })
}

if (want('sheet')) {
  await visit('components.html?case=panels&platform=ios', { width: 820, height: 360 }, hush)
  await record('sheet', { x: 0, y: 0, width: 820, height: 360 }, async () => {
    await hold(500)
    await page.getByRole('button', { name: 'Open sheet' }).click()
    await hold(1500)
    await page.keyboard.press('Escape')
    await hold(900)
    await page.getByRole('button', { name: 'Open popover' }).click()
    await hold(1300)
    await page.mouse.click(700, 320)
    await hold(900)
  })
}

if (want('menu')) {
  await visit('gallery.html?screen=home&theme=dark', wide)
  const desktop = (await mac().boundingBox())!
  const rest = (await mac().getByRole('menu', { name: 'Desktop' }).boundingBox())!
  const clip = {
    x: Math.round(rest.x - 60),
    y: Math.round(rest.y - 40),
    width: Math.round(desktop.x + desktop.width - rest.x + 60),
    height: Math.round(desktop.y + desktop.height - rest.y + 40),
  }
  await record('menu', clip, async () => {
    await hold(600)
    await page.keyboard.press('Escape')
    await hold(700)
    await page.mouse.click(rest.x + 70, rest.y + 150, { button: 'right' })
    await hold(1300)
    await page.keyboard.press('Escape')
    await hold(700)
    await page.mouse.click(rest.x, rest.y, { button: 'right' })
    await hold(1200)
  })
}

// Spotlight on the gallery's Mac: its query edited, its results and its glass following.
if (want('palette')) {
  await visit('gallery.html?screen=home&theme=dark', wide)
  const spotlight = mac().getByRole('dialog', { name: 'Spotlight' })
  const box = (await spotlight.boundingBox())!
  const clip = {
    x: Math.round(box.x - 24),
    y: Math.round(box.y - 24),
    width: Math.round(box.width + 48),
    height: Math.round(box.height + 110),
  }
  const field = spotlight.getByRole('combobox')
  await field.click()
  await page.keyboard.press('End')
  await record('palette', clip, async () => {
    await hold(700)
    for (let k = 0; k < 3; k++) {
      await page.keyboard.press('Backspace')
      await hold(280)
    }
    await hold(700)
    for (const key of ['D', 'e']) {
      await page.keyboard.type(key)
      await hold(280)
    }
    await hold(800)
    await page.keyboard.press('Backspace')
    await page.keyboard.press('Backspace')
    await hold(500)
    for (const key of ['C', 'a', 'l']) {
      await page.keyboard.type(key)
      await hold(280)
    }
    await hold(800)
  })
}

if (want('folder')) {
  await visit('gallery.html?screen=home&theme=light', wide)
  const screen = phone()
  const box = (await screen.boundingBox())!
  const clip = {
    x: Math.round(box.x),
    y: Math.round(box.y),
    width: Math.round(box.width),
    height: Math.round(box.height * 0.72),
  }
  await record('folder', clip, async () => {
    await hold(500)
    await screen.getByRole('button', { name: 'Utilities' }).click()
    await hold(1600)
    await screen
      .locator('[data-role="scrim.folder"][data-open="true"]')
      .click({ position: { x: 12, y: box.height / 2 } })
    await screen.getByRole('dialog', { name: 'Utilities' }).waitFor({ state: 'hidden' })
    await hold(1100)
  })
}

if (want('drop')) {
  await visit('index.html?theme=light', { width: 1100, height: 720 })
  await record('drop', { x: 260, y: 330, width: 540, height: 390 }, async () => {
    await hold(500)
    await page.getByRole('button', { name: 'Drop a bubble' }).click()
    await hold(1800)
  })
}

if (want('fusion')) {
  await visit('fusion.html?scene=group&motion=normal&backdrop=picture&x=120&y=60&w=88&h=56&r=28', {
    width: 440,
    height: 176,
  })
  const group = page.locator('#group')
  await record('fusion', { x: 0, y: 0, width: 440, height: 176 }, async () => {
    await hold(500)
    await group.click()
    await hold(1300)
    await group.click()
    await hold(1300)
  })
}

/*
 * The platform's own controls beside ours, from the captures of native A/B runs
 * (scripts/native-ab/run.sh, one out dir per platform): the backdrop this project generates under
 * both, the same layout (native/<platform>/layout.json). Each row crops one capture of both sides
 * to the slots it names (the status bar and the platform's symbols left out): the platform's own
 * on the left and ours on the right, or, `stack`ed, the platform's own above ours.
 */
type Slot = { id: string; x: number; y: number; w: number; h: number }
type Layout = { size: { width: number; height: number }; scenes: { id: string; slots: Slot[] }[] }
type Row = { what: string; scene: string; state?: string; theme: string; slots: string[] }
const themed = (row: Omit<Row, 'theme'>) => ['light', 'dark'].map((theme) => ({ ...row, theme }))
const glassShapes = [
  'glass.regular.rect',
  'glass.clear.rect',
  'glass.regular.capsule',
  'glass.clear.capsule',
  'glass.regular.circle',
  'glass.clear.circle',
  'glass.container.fusion',
]
const picks: Record<string, { name: string; rows: Row[]; stack?: boolean }[]> = {
  macOS: [
    {
      name: 'native-macos',
      stack: true,
      rows: themed({
        what: 'glass and a grouped form',
        scene: 'surfaces',
        slots: [
          'glass.regular.rect',
          'glass.clear.rect',
          'glass.regular.capsule',
          'glass.clear.capsule',
          'glass.container.fusion',
          'glass.regular.circle',
          'form.grouped',
        ],
      }),
    },
  ],
  iOS: [
    {
      name: 'native-ios',
      rows: themed({ what: 'glass', scene: 'surfaces', slots: glassShapes }),
    },
    {
      name: 'native-ios-held',
      rows: ['light', 'dark'].flatMap((theme) =>
        (
          [
            ['switch held', 'press.toggle.switch', 'press.toggle.switch'],
            ['slider dragged', 'drag.slider', 'press.slider'],
            ['segmented held', 'press.segmented', 'press.segmented'],
          ] as const
        ).map(([what, state, slot]) => ({ what, scene: 'press', state, theme, slots: [slot] })),
      ),
    },
  ],
}
// A capture of `size` points shown at the page's scale, cropped to `box`.
async function crop(path: string, size: Layout['size'], box: Box) {
  await page.setViewportSize(size)
  await page.setContent(
    `<style>*{margin:0}img{display:block;width:${size.width}px;height:${size.height}px}</style><img src="data:image/png;base64,${readFileSync(path).toString('base64')}">`,
  )
  await page.evaluate(() => document.images[0]!.decode())
  return still(box)
}
for (const run of want('native') ? natives : []) {
  const captures = join(run, 'run', 'native')
  const manifest = JSON.parse(
    readFileSync(
      join(
        captures,
        readdirSync(captures).find((file) => /^manifest.*\.json$/.test(file))!,
      ),
      'utf8',
    ),
  ) as { platform: string; os: string }
  const system = `${manifest.platform} ${manifest.os.match(/\d+(\.\d+)+/)![0]}`
  const layout = JSON.parse(
    readFileSync(
      new URL(`../../native/${manifest.platform.toLowerCase()}/layout.json`, import.meta.url),
      'utf8',
    ),
  ) as Layout
  for (const { name, rows, stack } of picks[manifest.platform] ?? []) {
    const cells: Cell[][] = []
    for (const { what, scene, state, theme, slots: ids } of rows) {
      const slots = layout.scenes
        .find((entry) => entry.id === scene)!
        .slots.filter((slot) => ids.includes(slot.id))
      const pad = 10,
        x = Math.max(0, Math.min(...slots.map((slot) => slot.x)) - pad),
        y = Math.max(0, Math.min(...slots.map((slot) => slot.y)) - pad)
      const box = {
        x,
        y,
        width:
          Math.min(layout.size.width, Math.max(...slots.map((slot) => slot.x + slot.w)) + pad) - x,
        height:
          Math.min(layout.size.height, Math.max(...slots.map((slot) => slot.y + slot.h)) + pad) - y,
      }
      const file = `${scene}-${theme}-picture${state ? `-${state}` : ''}.png`
      cells.push([
        {
          shot: await crop(join(captures, file), layout.size, box),
          label: `Apple native (${system}, SwiftUI) · ${what} · ${theme}`,
        },
        {
          shot: await crop(join(run, 'run', 'web', file), layout.size, box),
          label: `meniscus-glass (Chromium) · ${what} · ${theme}`,
        },
      ])
    }
    await compose(
      name,
      stack ? cells.flatMap((pair) => pair.map((cell) => [cell])) : cells,
      `${stack ? 'Above' : 'Left'}: the system’s own SwiftUI controls, captured over a backdrop this project generates. ${stack ? 'Below' : 'Right'}: this package’s components over the same backdrop. Apple, macOS, iOS and SwiftUI are trademarks of Apple Inc.; this project is not affiliated with Apple.`,
    )
  }
}

await browser.close()
