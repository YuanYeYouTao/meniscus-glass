import { clearBend } from './clear.js'
import {
  exponential,
  lines,
  normalized,
  ring,
  sampled,
  turning,
  type Material,
  type Points,
  type Profile,
  type Rim,
  type RimCrest,
  type RimTable,
  type Tone,
} from './material.js'

/*
 * The iPhone's glass (iOS 26), measured on screenshots over known wallpapers and over flat and
 * smooth ones: each element's backdrop registered or reconstructed, then fitted for blur, the bend
 * D(d), the tone and the rim pixel by pixel (1 pt = 3 px there). Every piece of glass bends inward
 * along the normal, a rounder shape's near a corner (1.35–1.4 times the radius); none casts a
 * shadow; only a held control's lens and the lock screen's sheet part their colours.
 */
const rad = (degrees: number) => (degrees * Math.PI) / 180
const tone = (offset: number, slope: number, gain = 1): Tone => ({ curve: [offset, slope], gain })

/*
 * The rims' laws by angle. The lock screen's platters and round buttons are lit top-left and
 * bottom-right, cos²(θ − 45°): the sides at half, top-right and bottom-left dark. The home screen's
 * folders, Dock and Search pill are lit top and bottom, |n_y| through the top-left and bottom-right
 * quadrants, cut to nothing within 10° past the vertical into the others; the pill's within ±50°
 * of the vertical. Control Center's are two narrow lobes, cos 2(θ − θ0) above nothing, their axis
 * following the device's tilt (72°–89° measured). An app's search field and a held lens are
 * brightest at 45° and 225°, a little less top and bottom (0.83–0.9), nothing at 135° and 315°:
 * |sin(θ − 135°)|^0.54. An opened folder's panel is lit all round, most from above.
 */
const diagonal = sampled((t) => Math.cos(rad(t - 45)) ** 2)
const home = (lobe: number) =>
  sampled((t) => {
    const ny = Math.abs(Math.sin(rad(t))),
      fromVertical = Math.min(Math.abs(t - 90), Math.abs(t - 270))
    if (t <= 90 || (t >= 180 && t <= 270)) return fromVertical <= lobe ? ny : 0
    return ny * Math.max(0, 1 - (t < 180 ? t - 90 : t - 270) / 10)
  }, 1)
const lobes = sampled((t) => Math.max(0, Math.cos(rad(2 * (t - 80)))))
const notched = sampled((t) => Math.abs(Math.sin(rad(t - 135))) ** 0.54)
const upward = sampled((t) => 0.65 - 0.35 * Math.sin(rad(t)))
const uniform: Points = [[0, 1]]

/*
 * The rims' profiles by depth (pt). The lock screen's: a bump peaking 0.5pt inside, 0.75pt wide
 * at half its height, gone by 1.3pt. The home screen's: 1, 0.75, 0.47 and 0 at 1/3, 2/3, 1 and 4/3
 * pt. Control Center's toggles: 1 at 0.15pt, 0.6 at 0.7pt, nothing by 1pt; its modules' a little
 * wider (+84, +77, +53, +4 levels at the first four pixels).
 */
const platter: Points = [
  [0, 0.35],
  [0.125, 0.5],
  [0.5, 1],
  [0.875, 0.5],
  [1.3, 0],
]
const homeEdge: Points = [
  [0, 1],
  [1 / 3, 1],
  [2 / 3, 0.75],
  [1, 0.47],
  [4 / 3, 0],
]
const toggle: Points = [
  [0, 1],
  [0.15, 1],
  [0.7, 0.6],
  [1, 0],
]
const point: Points = [
  [0, 1],
  [0.5, 1],
  [1, 0],
]
const lift = (amount: number, light: number, angular: Points, radial: Points): Rim => ({
  mode: 'lift',
  amount,
  light,
  angular,
  radial,
})
const add = (amount: number, light: number, angular: Points, radial: Points): Rim => ({
  mode: 'add',
  amount,
  light,
  angular,
  radial,
})
/**
 * How a segmented control's lens (ios.lens) bends, by depth along the normal, a device pixel at a
 * time: read with its scale (0.963; the fringes fit 0.960) off where each pixel of iOS 27.2's held lens takes its light
 * from, over phase-shifted fringes (the native A/B's harness, scripts/native-ab). It pushes outward
 * (negative): what a pixel shows lies further from the lens's middle line than the pixel does,
 * most 4.8pt in (3.39pt), and with the scale the band shows the edge's own row held still from
 * the edge to there. It falls away toward the middle line and to nothing on it over its last 0.8pt
 * (native's holds 0.6pt to the last pixel, a seam a pixel high along the middle: left out, for a
 * taller lens would lose a line of the backdrop there).
 */
const segmentBend: Profile = {
  law: 'points',
  middle: 5,
  points: [
    [0, 0],
    [0.5, -0.3],
    [0.833, -0.99],
    [1.167, -1.11],
    [1.5, -1.5],
    [1.833, -1.61],
    [2.167, -1.94],
    [2.5, -2.26],
    [2.833, -2.46],
    [3.167, -2.77],
    [3.5, -2.95],
    [3.833, -3.14],
    [4.167, -3.26],
    [4.5, -3.35],
    [4.833, -3.39],
    [5.167, -3.35],
    [5.5, -3.25],
    [5.833, -3.14],
    [6.5, -2.93],
    [7.167, -2.74],
    [8.167, -2.49],
    [9.167, -2.25],
    [10.167, -2.03],
    [11.167, -1.84],
    [12.167, -1.66],
    [13.167, -1.52],
    [14.167, -1.36],
    [15.167, -1.22],
    [16.167, -1.11],
    [17.167, -1.01],
    [18.167, -0.9],
    [19.167, -0.79],
    [20.167, -0.72],
    [21.167, -0.64],
    [22, 0],
  ],
}
/** A table rim's rows (from the vertical to a side, 15° apart) each scaled by `law`. */
const crest = (table: RimTable, law: readonly number[]): RimTable => {
  const scaled = (rows: RimTable['rows']) =>
    rows.map((row, k) => row.map(([mix, add]) => [mix * law[k]!, add * law[k]!] as const))
  return { ...table, rows: scaled(table.rows), ...(table.below && { below: scaled(table.below) }) }
}

/*
 * The lock screen and Notification Center. A platter (a notification, a live activity, a card)
 * is blurred 3pt, bends by the normalised law at λ 2.7pt (D(0) ≈ 20pt: the band shows the strip
 * 16–20pt inside, mirrored and pressed together), is lifted a neutral +19 levels keeping its
 * colour, and its rim lifts by 0.48 of the room left above it at its brightest. The round
 * flashlight and camera buttons are the same glass, λ 2.9pt, their rim 0.5. The platter under a
 * section's header barely bends (A 2.25pt) and is lit at 0.4 of the others.
 */
const platterGlass = (decay: number, rim: number): Material => ({
  blur: 3,
  bend: { profile: normalized(decay), turn: 1.4 },
  tone: tone(19, 1),
  rim: lift(rim, 45, diagonal, platter),
})

/*
 * The home screen. Folders and the Dock share one bend, the same at any size (A 50.3, λ 6.35,
 * w 18.5 pt: a folder's edge shows what lies past its middle); a folder brightens (1.21·Y − 2), the
 * Dock darkens (9.7 + 0.805·Y, as the Mac's dark Dock), the page dots' and Search's pill presses
 * toward 88 (27 + 0.69·Y). Their rims add neutral levels: +90 on a folder (less where it clips
 * at white), +52 on the Dock, +64 on the pill. Blur 1.67, 4 and 2.67pt.
 */
const homeBend = (turn: number) => ({ profile: exponential(50.3, 6.35, 18.5), turn })

/*
 * An app's button lit near the middle of its top and bottom, finer than `vertical`'s rows (15°
 * apart) can say: iOS's light there falls off within a degree or two of the vertical, so that a
 * large button's outermost row is lit fully over 43 device pixels, not the 47 the rows give. Read
 * off the native A/B (scripts/native-ab) at 3x over grey 128, light and dark apart: every device
 * pixel within 12.5° of the vertical and 0.24 to 3.6 pixels in along the top and bottom of
 * button.glass.mini, button.glass.regular, button.glass.cjk, glass.regular.capsule, tabbar and
 * glass.regular.circle (button.glass.large and toolbar.trailing held out to check it), taken back
 * through this glass's face (193 light, 133 dark over the grey), its cut and the lines outside it
 * to the levels its map would add there; those fitted smooth over these angles (degrees) and
 * depths (device pixels), the top's and the bottom's apart.
 */
const crestGrid = {
  angles: [0, 0.5, 1, 2, 4, 8, 12],
  depths: [0.3, 0.4, 0.47, 0.5, 0.63, 1, 1.5, 2, 2.5, 3.5],
}
const buttonCrest: { light: RimCrest; dark: RimCrest } = {
  light: {
    ...crestGrid,
    rows: [
      [
        [43.33, 39.49, 36.96, 36.22, 34.44, 30.79, 26.25, 21.76, 17.27, 8.26],
        [43.06, 36.99, 34.47, 34.38, 33.58, 30.48, 26.17, 21.91, 17.36, 8.52],
        [42.65, 34.6, 31.76, 33.21, 33.48, 30.37, 25.95, 22.03, 16.69, 6.78],
        [39.94, 32.69, 30.94, 32.88, 34.28, 30.52, 25.87, 21.48, 15.07, 4.14],
        [37.99, 31.27, 29.61, 31.64, 34.33, 30.36, 25.54, 21.6, 15.38, 6.05],
        [39.57, 30.14, 26.05, 26.72, 30.29, 27.42, 23.48, 19.79, 13.84, 5.03],
        [43.09, 30.05, 22.67, 22.44, 26.01, 24.36, 20.81, 17.41, 12.48, 4.72],
      ],
      [
        [42.66, 38.21, 35.09, 34.26, 32.69, 29.37, 25.26, 21.38, 17.25, 8.26],
        [41.59, 36.39, 33.6, 33.32, 32.1, 28.97, 25.19, 21.5, 17.29, 8.53],
        [40.51, 34.23, 32.27, 32.52, 31.97, 28.64, 25.03, 21.55, 16.71, 6.78],
        [37.55, 31.47, 30.32, 31.95, 32.62, 28.7, 24.72, 20.72, 14.84, 4.22],
        [35.69, 29.68, 28.39, 30.42, 32.49, 28.54, 24.05, 20.62, 14.97, 6.19],
        [37.25, 28.52, 24.71, 25.4, 28.45, 25.64, 21.73, 18.32, 13.26, 5.17],
        [41.07, 28.6, 21.38, 21.08, 24.49, 22.56, 19.1, 15.99, 11.84, 4.5],
      ],
    ],
  },
  dark: {
    ...crestGrid,
    rows: [
      [
        [43.28, 44.34, 44.89, 44.77, 42.63, 37.7, 31.81, 26.71, 21.32, 9.02],
        [42.82, 41.9, 43.04, 43.35, 41.94, 37.47, 31.76, 26.97, 21.38, 9.22],
        [42.51, 39.34, 41.31, 42.55, 41.81, 37.42, 31.85, 27.18, 20.99, 7.53],
        [40.6, 38.09, 39.81, 42.06, 42.4, 37.47, 31.57, 26.16, 18.44, 4.82],
        [39.92, 37.5, 38.3, 40.77, 42.36, 37.25, 31.3, 26.25, 18.31, 7.15],
        [42.42, 37.21, 34.76, 35.57, 37.55, 33.67, 28.63, 23.88, 16.51, 6.07],
        [46.44, 36.93, 31.33, 30.83, 32.44, 29.7, 25.34, 21.09, 15.05, 5.42],
      ],
      [
        [41.72, 43.09, 43.85, 43.79, 41.69, 36.75, 30.81, 25.66, 20.24, 8.02],
        [41.12, 40.85, 42.12, 42.5, 41.08, 36.56, 30.83, 25.97, 20.35, 8.21],
        [40.68, 38.5, 40.64, 41.78, 41.02, 36.49, 30.97, 26.2, 19.97, 6.59],
        [38.82, 37.25, 39.19, 41.28, 41.69, 36.57, 30.8, 25.17, 17.41, 3.83],
        [38.14, 36.5, 37.61, 39.88, 41.46, 36.47, 30.45, 25.21, 17.24, 6.2],
        [40.4, 36.05, 34.01, 34.72, 36.67, 32.85, 27.64, 22.86, 15.52, 5.12],
        [44.17, 35.47, 30.32, 29.86, 31.61, 28.7, 24.26, 20.07, 14.06, 4.44],
      ],
    ],
  },
}

/*
 * An app's button: a ring's levels read a device pixel at a time (the outermost first) down its
 * top, falling round a corner to nothing on a side (rows every 15° from the vertical); and the
 * faint shadow below it, a shape shrunk well inside its own so nothing shows above or beside it.
 */
const vertical = (levels: readonly number[]): RimTable =>
  crest(
    ring(
      levels.map((add) => [0, add] as const),
      1 / 3,
    ),
    [1, 0.65, 0.43, 0.25, 0.15, 0.03, 0],
  )
const below = { y: 10, blur: 14, spread: -7, opacity: 0.022 }

/*
 * Control Center: no blur of their own over its scrim; strong lift with the colour raised 1.6
 * times (49 + 0.90·Y); a toggle bends A 49.5, λ 2.8, w 7.3 pt (D(0) ≈ 46pt), a module twice as deep
 * (A 48, λ 6, w 16.5); the rim +110 on a toggle, 0.75 of it on a module.
 */
const control = tone(49, 0.9, 1.6)

/*
 * A sheet, an alert, a confirmation dialog and a menu (iOS 27's, read off the native A/B:
 * scripts/native-ab): frosted, blurred 20pt (what lies under them smeared; their tone fits as well
 * from 8 to 30), one tone over what they see (a sheet's and an alert's page dimmed under them,
 * css/controls.css; a menu's and a dialog's not), fitted to all four over flat grey and the picture
 * at once: light 133.4 + 0.576·Y − 0.000419·Y², the colour 0.91 of the backdrop's (183 over the
 * dimmed grey 128, 203 over it undimmed); dark 29.2 + 1.003·Y − 0.002526·Y², 0.87 (87 and 116),
 * the Mac's dark menu's curve all but exactly. No bend shows through the blur.
 *
 * Lit on top and bottom, a pixel at a time from the edge, [mix, add] (an alert's outermost row
 * lifted less over a lighter face: +34 over 200, +36 over 187, +46 over 115, +50 over 83; a sheet's
 * +22 over 180 and +37 over 86, its rows inward as an alert's), then a glow fading over 4pt; less
 * through a corner (0.55 of it 15° off the vertical, 0.4 at 45°, 0.17 at 75°) and none down a side.
 * A sheet's bottom is lit otherwise (`bottom`, its first four rows): brightest at its outermost row
 * and falling faster, +46, +31, +18 and +6 over a face of 89 dark, +24, +17, +10 and +3 over 198
 * light, where its top reads +34, +33, +21, +7 and +20, +25, +16, +7 (iOS 27.2 at 3x, over grey
 * 128: each row's [mix, add] moved by what takes the web's to native's in both themes at once).
 * Outside, a dark line half a point wide down its sides (0.64 of what lies beyond, 0.71 dark) and,
 * light, a faint one along its top and bottom (0.2); and a soft shadow, low and broad (8pt down, a
 * 35pt blur at 0.125 light, 32 at 0.17 dark: −8 below it, −5 beside, −3 above, still −2 to −6
 * 12pt out).
 */
const frostGlow = [6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 1].map((add) => [0, add] as const)
const frosted = (
  outermost: readonly [number, number],
  bottom?: readonly (readonly [number, number])[],
): Material => ({
  blur: 20,
  tone: {
    light: { curve: [133.4, 0.576, -0.000419], gain: 0.91 },
    dark: { curve: [29.2, 1.003, -0.002526], gain: 0.87 },
  },
  rim: {
    mode: 'table',
    table: crest(
      {
        ...ring([outermost, [0.093, 42.7], [0.0675, 29.6], [0.03, 12.5], ...frostGlow], 1 / 3),
        ...(bottom && { below: ring([...bottom, ...frostGlow], 1 / 3).rows }),
      },
      [1, 0.55, 0.49, 0.4, 0.3, 0.17, 0],
    ),
    width: 'pixel',
  },
  outside: {
    light: { lines: lines(0.5, 0.2, 0.64), shadow: { y: 8, blur: 35, opacity: 0.125 } },
    dark: { lines: lines(0.5, 0, 0.71), shadow: { y: 8, blur: 32, opacity: 0.17 } },
  },
})

/*
 * A held switch's and a held slider's lens, read off the native A/B's own 3x pixels (iOS 27.2,
 * scripts/native-ab). Its face: 28.4 + 0.885·Y, the colour kept whole, fitted over grey 128 and the
 * picture together on the lower half of the slider's lens, which no shadow reaches (within 2
 * levels); the switch's green track (52, 199, 89) reads (61, 209, 99) through its lens, as this
 * gives. Its bend toward the middle (heldBend below, since read a pixel at a time off fringes; first
 * the slider's D = 16.5·e^(−d/1.5) pt from 1.5pt in, fitted on
 * the rows of the picture its top and bottom show and on how tall the track stands in the lens's
 * end; nearer its edge the bend falls away to nothing (the track, where it meets the lens's end,
 * flares a pixel at a time: 10, 15, 18 and 20 device pixels either side of its middle over the
 * lens's first four pixels, which is D = 3.3, 8, 9.6 and 10.1pt, and its outermost pixel shows the
 * grey beside the track, not the track: none up to that pixel's middle, a sixth of a point in). Under the switch's lens, which shows its face smaller,
 * D = 11.2·e^(−d/1.5): its track then stays out of the highlight along the lens's top and bottom,
 * as native's does (native's outermost pixel there is green, which this does not give).
 */
/*
 * The rim of a segmented control's lens (ios.lens), a device pixel at a time off the native A/B's
 * own 3x pixels over grey 128 (face 125.5). Along its top and bottom, inside the dark line
 * outside it: a pixel a little under the face (114, 114, 123), then light in blue and cyan
 * (131, 155, 166, then 133, 148, 150), going neutral (131, 135, 135, then +5, +3, +1.5) and gone
 * 8 pixels in. Down its ends no line inside it: at the end's middle three pixels short of blue
 * and of some green, their red kept (119, 96, 74, then 121, 114, 86 and 121, 120, 106 of 120):
 * levels taken away by the rim's weights, and a little of the face given back to all three. From
 * the middle down the platform's fringe stays short of blue (orange); above it turns to cyan
 * (what it shows there parts), which a table mirrored top to bottom cannot say: it is kept near
 * the end's middle (sin⁸ of the angle from the vertical: three quarters by 75°, a third by 60°),
 * right below it and faint where it would be wrong above.
 */
const segmentTable: RimTable = (() => {
  const crest = ring(
      [
        [0.1, 8],
        [0, 41],
        [-0.04, 20],
        [-0.04, 5],
        [-0.04, 0],
        [-0.025, 0],
        [-0.012, 0],
        [0, 0],
      ],
      1 / 3,
    ),
    flank = ring(
      [
        [-0.085, -52],
        [-0.05, -30],
        [-0.02, -14],
        [0, 0],
        [0, 0],
        [0, 0],
        [0, 0],
        [0, 0],
      ],
      1 / 3,
    )
  return {
    ...crest,
    rows: crest.rows.map((row, k) => {
      const angle = (15 * k * Math.PI) / 180,
        c = Math.cos(angle) ** 4,
        f = Math.sin(angle) ** 8
      return row.map(([mix, add], n) => {
        const [mixed, added] = flank.rows[k]![n]!
        return [c * mix + f * mixed, c * add + f * added] as const
      })
    }),
  }
})()
const heldTone = tone(28.4, 0.885)
/*
 * How a slider's lens bends, by depth along the normal, a device pixel at a time (iOS 27.2's held
 * thumb over fringes, as segmentBend is; no scale): nothing under its dark line (the outermost
 * two device pixels show what lies beneath them), then inward, 9.3pt on the next pixel (the mean
 * of 8.2 along its top and bottom and 10.5 round its ends, a pixel's worth of the same steep
 * fall) and falling to nothing 7pt in.
 */
const heldBend: Profile = {
  law: 'points',
  points: [
    [0, 0],
    [0.6, 0],
    [0.68, 10.4],
    [0.833, 9.3],
    [1.167, 7.1],
    [1.5, 5.88],
    [1.833, 4.97],
    [2.167, 4.23],
    [2.5, 3.55],
    [2.833, 3.02],
    [3.167, 2.52],
    [3.5, 2.08],
    [3.833, 1.72],
    [4.167, 1.4],
    [4.5, 1.1],
    [4.833, 0.85],
    [5.167, 0.65],
    [5.5, 0.47],
    [5.833, 0.3],
    [6.167, 0.17],
    [6.5, 0.07],
    [6.833, 0],
  ],
}
/**
 * How a switch's lens bends, by depth along the normal, a device pixel at a time: read with its
 * scale (0.939; the fringes fit 0.940) off iOS 27.2's held lens over fringes, as segmentBend is. Inward at its edge (the
 * band shows what lies within, turned over; its outermost half point a little further, 6.8pt, set
 * by the colour the A/B reads at the edge over the track, as is the point within it: the
 * fringes read 5.7 and 5.0 there, which lights its top edge 22 levels over native's), nothing 2.5pt in, then outward (most
 * 2.83pt, 6.3pt in), falling away to nothing on the middle line.
 */
const switchBend: Profile = {
  law: 'points',
  middle: 5,
  points: [
    [0, 6.8],
    [0.5, 4.9],
    [0.833, 4.42],
    [1.167, 3.65],
    [1.5, 2.48],
    [1.833, 1.54],
    [2.167, 0.76],
    [2.5, 0.08],
    [2.833, -0.49],
    [3.167, -0.98],
    [3.5, -1.39],
    [3.833, -1.74],
    [4.167, -2.03],
    [4.5, -2.26],
    [4.833, -2.45],
    [5.167, -2.6],
    [5.5, -2.71],
    [5.833, -2.79],
    [6.167, -2.83],
    [6.5, -2.83],
    [6.833, -2.81],
    [7.167, -2.74],
    [7.5, -2.68],
    [7.833, -2.58],
    [8.167, -2.51],
    [9.167, -2.09],
    [10.167, -1.77],
    [11.167, -1.5],
    [15, -0.74],
    [19.39, 0],
  ],
}
/*
 * A held slider's rim (ios.slider.lens), a device pixel at a time from its edge: along its top and
 * bottom, down its ends, and in the dark the shade its face takes toward its ends.
 */
const sliderCrest = [
  [0.38, 0],
  [0.33, 0],
  [0, 3],
  [0, 25],
  [0, 15],
  [0, 4],
  [0, 2],
] as const
const sliderFlank = [
  [0.3, 0],
  [0.57, 0],
  [0.45, 0],
  [0.26, 0],
] as const
const sliderFlankDark = [
  [0.46, 0],
  [0.58, 0],
  [0.45, 0],
  [0.24, 0],
] as const
const sliderShade = [0.12, 0.1, 0.1, 0.1, 0.1, 0.08, 0.07, 0.05, 0.045, 0.03, 0.02, 0.01].map(
  (mix) => [mix, 0] as const,
)

/*
 * A platter in the dark: an app's panel there, SwiftUI's `.glassEffect(.regular)` on a 160 × 100
 * rounded rectangle, read off the native A/B at 3x over grey 128, the picture and a dark gradient
 * (Y 8–108) at once (scripts/native-ab/fit.py --degree 2): 29.2 + 1.017·Y − 0.002469·Y², the colour
 * 0.72 of the backdrop's; it rises from 29 over black to 119 over grey 128 and turns over near 206
 * (134), 128 over white, so white on it reads as on a control's glass or better. The lock screen's
 * platters were measured in the light alone; its own tone (19 + Y) stays theirs.
 */
const platterTone = {
  light: tone(19, 1),
  dark: { curve: [29.19, 1.017, -0.002469], gain: 0.72 },
}

/*
 * Clear glass (SwiftUI's `.glassEffect(.clear)`), read off iOS 27.2's own 3x pixels (the native
 * A/B's harness, scripts/native-ab) over flat greys and colours, fringes and the picture, the same
 * in either theme. Its face: 32.1 + 0.956·Y with the colour 1.05 of the backdrop's: over greys 0,
 * 48, 128 and 208 it reads 32, 78, 154 and 231, as native's does (within a level over the
 * picture).
 *
 * Its rim of light, a device pixel at a time: each channel gains
 * 84.4·g·min(1 + C/185, (255 − C)/50) levels (a table's `glow`; C the face's own), g by depth and
 * by the angle round the edge (`clearGlow`: 1 on the outermost pixel of the top and bottom, 0.7,
 * 0.47, 0.19 and on down to nothing 22 pixels in; nothing down a side). Over grey 128 the top
 * reads 255, 255, 226, 184, 178 as native's does; over a cream (250, 200, 120) and a blue
 * (50, 90, 220) each channel lies within 6 levels of native's.
 *
 * Down a side, a dark line outside the glass and none within: two device pixels at 0.70 and 0.41
 * of what lies behind them. No shadow.
 *
 * What lies behind it, it bends as a lens (clear.ts, `clearBend`) and shows soft with the fine
 * detail kept: at the middle of a pane 200pt across native keeps 0.89, 0.74, 0.55, 0.37, 0.15 and
 * 0.07 of a fringe 72, 36, 24, 18, 12 and 6 device pixels long, more of the short ones than any
 * one blur that keeps as much of the long (`sharp`: 0.13 of the backdrop left as it is). And it is
 * softer the deeper in: of the 36-pixel fringe it keeps 0.80 by the edge, falling evenly to 0.735
 * half the short side in, whatever the glass's size (`deep`). A browser's blur comes in steps of
 * a device pixel of its box, so the two ends are a step each side of what is wanted, 1.1pt and
 * 1.6pt, and 0.78 of the deeper one stands for the middle's: this keeps 0.80 falling to 0.74, and
 * in the middle 0.90, 0.75, 0.55, 0.37, 0.16 and 0.05. Over six shapes the kept share lies within
 * 0.007 of native's on average (0.017 for 19 pixels in 20; one blur throughout, 0.028 and 0.056).
 * The two are mixed before the bend, as native's are: its band shows what it shows as soft as
 * where that lies.
 */
// g a device pixel at a time (1/3 pt, the outermost first), every 10° from the vertical to a side.
const clearGlow = [
  [
    1, 0.704, 0.471, 0.192, 0.155, 0.128, 0.11, 0.091, 0.078, 0.069, 0.059, 0.05, 0.041, 0.037,
    0.032, 0.028, 0.023, 0.018, 0.013, 0.009, 0.009, 0.009,
  ],
  [
    0.898, 0.632, 0.41, 0.167, 0.139, 0.117, 0.099, 0.081, 0.07, 0.059, 0.05, 0.046, 0.041, 0.032,
    0.028, 0.023, 0.019, 0.018, 0.014, 0.01, 0.009, 0.006,
  ],
  [
    0.713, 0.501, 0.291, 0.119, 0.095, 0.081, 0.071, 0.062, 0.056, 0.049, 0.041, 0.039, 0.032,
    0.028, 0.024, 0.02, 0.018, 0.015, 0.011, 0.009, 0.009, 0.006,
  ],
  [
    0.555, 0.391, 0.227, 0.086, 0.055, 0.05, 0.046, 0.04, 0.037, 0.032, 0.029, 0.025, 0.023, 0.021,
    0.018, 0.017, 0.013, 0.01, 0.009, 0.009, 0.008, 0.002,
  ],
  [
    0.43, 0.303, 0.169, 0.045, 0.027, 0.023, 0.023, 0.021, 0.018, 0.018, 0.018, 0.014, 0.013, 0.009,
    0.009, 0.009, 0.009, 0.009, 0.008, 0.002, 0, 0,
  ],
  [
    0.327, 0.23, 0.122, 0.021, 0.009, 0.009, 0.009, 0.009, 0.009, 0.006, 0.004, 0.004, 0.002, 0, 0,
    0, 0, 0, 0, 0, 0, 0,
  ],
  [0.236, 0.166, 0.083, 0.013, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0.147, 0.104, 0.047, 0.002, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0.047, 0.033, 0.018, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
]
const clearTable: RimTable = {
  depths: [
    1 / 3,
    ...clearGlow[0]!.slice(1).flatMap((_, k) => [...(k ? [] : [1 / 3]), (k + 1.5) / 3]),
  ],
  fade: clearGlow[0]!.length / 3,
  rows: clearGlow.map((row) => [row[0]!, row[1]!, ...row.slice(1)].map((g) => [g, 0] as const)),
}
const clearRim: Rim = {
  mode: 'table',
  table: clearTable,
  width: 'pixel',
  glow: { levels: 84.4, rise: 185, room: 50 },
}

/** The iOS materials (`ios.*`), and the scrims laid under a modal. */
export const ios = {
  'ios.platter': { ...platterGlass(2.7, 0.48), tone: platterTone },
  'ios.button': platterGlass(2.9, 0.5),
  'ios.platter.flat': {
    blur: 3,
    bend: { profile: exponential(2.25, 2.39, 6.91), turn: 1.4 },
    tone: platterTone,
    rim: lift(0.48 * 0.4, 45, diagonal, platter),
  },
  'ios.clear': {
    blur: 1.1,
    deep: { blur: 1.6, share: 0.78 },
    sharp: 0.13,
    bend: clearBend,
    tone: tone(32.1, 0.956, 1.05),
    rim: clearRim,
    outside: { lines: [...lines(2 / 3, 0, 0.3), ...lines(1 / 3, 0, 0.414)] },
    corner: 'continuous',
  },
  'ios.pill': {
    blur: 2.67,
    bend: { profile: normalized(1.22), turn: 1.4 },
    tone: tone(27, 0.69),
    rim: add(64, 90, home(50), homeEdge),
  },
  'ios.folder': {
    blur: 1.67,
    bend: homeBend(1.37),
    tone: tone(-2, 1.21),
    rim: add(90, 90, home(90), homeEdge),
  },
  'ios.dock': {
    blur: 4,
    bend: homeBend(1.35),
    tone: tone(9.7, 0.805),
    rim: add(52, 90, home(90), homeEdge),
  },
  'ios.cc.button': {
    blur: 0,
    bend: { profile: exponential(49.5, 2.8, 7.3), turn: 1.4 },
    tone: control,
    rim: add(110, 80, lobes, toggle),
  },
  'ios.cc.module': {
    blur: 0,
    bend: { profile: exponential(48, 6, 16.5), turn: 1.4 },
    tone: control,
    rim: add(110 * 0.75, 80, lobes, [
      [0, 1],
      [1 / 6, 1],
      [1 / 2, 0.92],
      [5 / 6, 0.63],
      [7 / 6, 0.05],
      [4 / 3, 0],
    ]),
  },
  /*
   * An opened folder's panel (and a large sheet): no blur of its own over its scrim, a deep bend
   * (A 51, λ 7.4, w 15.5 pt), +13 and a little gain (1.09·Y + 13), lit all round, most from above
   * (0.65 + 0.35 of its upness: 1 on top, 0.3 below), up to all the room above it.
   */
  'ios.panel': {
    blur: 0,
    bend: { profile: exponential(51, 7.4, 15.5), turn: 1.4 },
    tone: tone(13, 1.09),
    rim: lift(1, 270, upward, point),
  },
  /*
   * A sheet (the frosted glass with its top's outermost row dimmer and its bottom lit its own way:
   * frosted() above) and an alert, a confirmation dialog and a menu.
   */
  'ios.sheet': frosted(
    [0.16, 50.8],
    [
      [0.185, 63],
      [0.135, 44.4],
      [0.075, 25.2],
      [0.037, 10.1],
    ],
  ),
  'ios.alert': frosted([0.14, 62]),
  /*
   * An app's own controls in the dark: navigation buttons +9 with a faint rim +12 all round; a
   * search field +10 with the held lens's law at +45. Their bend and blur were not measurable (a
   * flat backdrop): the platter's.
   */
  'ios.app.control': {
    blur: 3,
    bend: { profile: normalized(2.7), turn: 1.4 },
    tone: tone(9, 1),
    rim: add(12, 0, uniform, point),
  },
  /*
   * An app's button and the glass of its controls (SwiftUI's `.glass` button, `.glassEffect()`,
   * a tab bar), read off the native A/B (scripts/native-ab) at 3x. Its tone fitted over grey 128
   * and the picture at once (σ 3): light 133.6 + 0.467·Y, the colour 0.87 of the backdrop's (193
   * over 128, 240 over 230); dark 76.2 + 0.443·Y, 0.96 (133 and 178): darker than a light backdrop.
   * Lit along its top and bottom alone, a pixel at a time inward light +35, +26, +17, +8 and then
   * fading over 4pt, dark +43, +31, +21, +9 and the same; round a corner the light falls (0.65 of
   * it 15° from the vertical, 0.43 at 30°, 0.25 at 45°, 0.15 at 60°, none on a side). A dark line
   * two pixels (0.67pt) wide just outside its top and bottom in the light (0.89·X, then 0.81·X),
   * and in either down each side (0.7·X, then 0.4·X); and a faint shadow below (−2 levels over
   * 128 out to 2pt, −1 out to 9pt, none above or beside it). The bend of the app's other controls.
   * Its corners are continuous (outline.ts), as the clear glass's are: a capsule's sides bend in
   * from 1.53 times its radius from each end, its ends round.
   */
  'ios.app.button': {
    blur: 3,
    bend: { profile: normalized(2.7), turn: 1.4 },
    tone: {
      light: { curve: [133.6, 0.467], gain: 0.87 },
      dark: { curve: [76.2, 0.443], gain: 0.96 },
    },
    rim: {
      mode: 'table',
      table: {
        light: vertical([35, 26, 17, 8, 6, 5, 5, 4, 4, 3, 3, 2, 1, 1, 1]),
        dark: vertical([43, 31, 21, 9, 8, 5, 5, 4, 3, 3, 2, 2, 2, 2, 1, 1]),
      },
      width: 'pixel',
    },
    outside: {
      light: { lines: [...lines(2 / 3, 0.11, 0.3), ...lines(1 / 3, 0.09, 0.43)], shadow: below },
      dark: { lines: [...lines(2 / 3, 0, 0.3), ...lines(1 / 3, 0, 0.43)], shadow: below },
    },
    corner: 'continuous',
  },
  'ios.app.search': {
    blur: 3,
    bend: { profile: normalized(2.7), turn: 1.4 },
    tone: tone(10, 1),
    rim: add(45, 45, notched, point),
  },
  /*
   * A segmented control's thumb held or dragged (a switch's is ios.switch.lens): clear, no blur, a little
   * darker (−2.5), its face showing what lies beneath at 0.81 the size, past its own box too (a
   * 32pt track under a 44pt lens appears 26pt tall); its band (a fifth of the radius less 0.81's
   * share, W = 0.19·r) bends D = 2(W − d)/0.81, mirroring the strip its face reaches at the edge,
   * as a rounded rim does. Read off the native A/B (scripts/native-ab) over grey 128, alike in
   * either appearance: a dark line two pixels (0.67pt) wide just outside it (−30 to −42 on top and
   * bottom, −56 to −68 down its ends: there the shape shifted up and down darkens it too, so the
   * copies shifted across add only 0.2), running on inside it down its ends (its first pixels there
   * 62, 88 and 115 over a face of 125 dark; 74, 98 and 129 over 139 light; the table keeps a
   * quarter, a half and nine tenths of the face, fitted to the line and the highlight down the end
   * as the A/B reads them rather than to these pixels one by one). Along its top and bottom, just
   * inside, a pixel lit in blue and cyan (a segmented control's: +7 / +27 / +45 in red, green and
   * blue) and two or three brighter than its face, +25 falling to +2 (a switch's neutral, a
   * segmented control's still bluish: +7 / +24 / +28, then +10 / +15 / +15): no strong white rim.
   * What it shows does not part: a switch's track seen in its band is green through and through
   * (native's outermost pixel shows the track itself, pulled in further than this bend reaches).
   */
  'ios.lens': {
    blur: 0,
    bend: {
      profile: segmentBend,
      turn: 1,
      magnification: 0.963,
    },
    tone: tone(0, 1),
    rim: { mode: 'table', table: segmentTable, width: 'pixel', colour: [0.2, 0.7, 1] },
    outside: { lines: [...lines(2 / 3, 0.15, 0.46), ...lines(1 / 3, 0.19, 0)] },
  },
  /*
   * A switch's thumb held or dragged: ios.lens's shape and lines, its face a little smaller
   * (0.939) and bent by depth (switchBend: the 28pt track stands 20pt tall in native's lens, 60
   * device pixels), with the tone read above. Along its top and bottom, inside the dark line, a neutral
   * highlight (native's 161, 149 and 141 over a face of 138 on grey 128): +4, +21, +10, +1.
   */
  'ios.switch.lens': {
    blur: 0,
    bend: {
      profile: switchBend,
      turn: 1,
      magnification: 0.939,
    },
    tone: heldTone,
    rim: {
      mode: 'table',
      table: turning(
        [
          [0, 4],
          [0, 21],
          [0, 10],
          [0, 1],
        ],
        [
          [0.75, 0],
          [0.45, 0],
          [0.12, 0],
        ],
        1 / 3,
      ),
      width: 'pixel',
    },
    outside: { lines: lines(2 / 3, 0.3, 0.2) },
  },
  /*
   * A slider's thumb held (read off the native A/B, scripts/native-ab, over grey 128): clear, no
   * blur, its face what lies beneath at its own size (the track seen through it as it is), with the
   * tone read above (141 over grey 128). Along its top and bottom a dark line two pixels wide just
   * inside its edge (native's 88 and 95 on top, as here), then a neutral highlight (native's
   * 145, 164, 154 on top; +3, +25, +15 here) falling to nothing by 2pt; round its ends the line darker and wider, read
   * across 0.78 of the way down (99, 67, 78, 105 light, 72, 56, 75, 103 dark), no highlight, the
   * line holding its depth through the turn. In the dark the face darkens toward its ends, by 14
   * levels 2pt in, gone 6pt in. Nothing parts. Its band bends as read above.
   */
  'ios.slider.lens': {
    blur: 0,
    bend: { profile: heldBend, turn: 1 },
    tone: heldTone,
    rim: {
      mode: 'table',
      table: {
        light: turning(sliderCrest, sliderFlank, 1 / 3, true),
        dark: turning(sliderCrest, [...sliderFlankDark, ...sliderShade], 1 / 3, true),
      },
      width: 'pixel',
    },
  },
  /*
   * The lock screen pushed up to unlock: a full-width sheet, no blur, dimmed (×0.93), a wide bend
   * (D = 24.6·(1 − d/31.3)^2.33 pt), a faint rim (0.07 of the room above), and the one glass at rest
   * whose colours part: within its outer 5pt blue samples 9.7·e^(−d/1.43) pt deeper than green,
   * red 4.8·e^(−d/1.8) pt less deep.
   */
  'ios.lockSheet': {
    blur: 0,
    bend: { profile: { law: 'power', amplitude: 24.6, width: 31.3, power: 2.33 }, turn: 1.4 },
    tone: tone(0, 0.93, 0.93),
    rim: lift(0.07, 0, uniform, [
      [0, 1],
      [1, 1],
      [2, 0],
    ]),
    dispersion: { blue: exponential(9.7, 1.43, 6), red: exponential(-4.8, 1.8, 6) },
  },
  /*
   * Scrims: a whole surface laid under a modal, neither bent nor lit. Notification Center dims the
   * wallpaper ×0.448 and does not blur it; Control Center blurs 8pt and dims to 0.40·X + 10; an
   * opened folder blurs 8.75pt and dims to 0.78·X + 9.5; the dark home screen's dimmed wallpaper
   * is 0.69·X + 15. Glass laid over a scrim must be its sibling, not inside it: an element with a
   * backdrop filter hides the page behind it from the glass within.
   */
  'ios.scrim.nc': { blur: 0, tone: tone(0, 0.448, 0.448) },
  'ios.scrim.cc': { blur: 8, tone: tone(10, 0.4, 0.4) },
  'ios.scrim.folder': { blur: 8.75, tone: tone(9.5, 0.78, 0.78) },
  'ios.scrim.wallpaper': { blur: 0, tone: tone(15, 0.69, 0.69) },
} satisfies Record<string, Material>

/**
 * An app's capsule button (Button's on iOS; a bar's and a surface's of the same glass are not): the
 * app's glass (`ios.app.button`), lit near the middle of its top and bottom as iOS's buttons are
 * (buttonCrest above).
 */
export const appButton: Material = {
  ...ios['ios.app.button'],
  rim: { ...ios['ios.app.button'].rim, crest: buttonCrest },
}
