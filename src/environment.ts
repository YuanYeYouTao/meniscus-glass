/*
 * What the glass is drawn for, read from the document's root element, where the stylesheets read
 * it too (css/glass.css):
 *   data-theme               'light' | 'dark': the Dock's colour and rim of that theme;
 *   data-glass-tint          the system's Clear ↔ Tinted slider, 0–1 (macOS `NSGlassTintAmount`;
 *                            0.49 where it is not set);
 *   data-display-color-space the display's colour space as Chromium states it
 *                            (`screen.getPrimaryDisplay().colorSpace` in Electron); sRGB if unset;
 *   data-gpu-compositing     'false' where frames are drawn on the CPU: the glass does not bend;
 *   data-opaque              'true' where transparency is off: no glass at all;
 *   data-material            the window's own material, if any (a change redraws the glass);
 *   data-motion              'reduced' to stop motion, as `prefers-reduced-motion` does.
 * The glass follows every change to them.
 */
export interface GlassEnvironment {
  theme: 'light' | 'dark'
  glassTint: number
  displayColorSpace: string
  gpuCompositing: boolean
  opaque: boolean
  material: string
  motion: 'reduced' | 'normal'
}

/** The attributes the glass redraws on (the root's `data-*`, as a MutationObserver names them). */
export const appearanceAttributes = [
  'data-opaque',
  'data-theme',
  'data-material',
  'data-glass-tint',
  'data-display-color-space',
]

/** Writes the glass's environment on the root element. */
export function setGlassEnvironment(environment: Partial<GlassEnvironment>) {
  const data = document.documentElement.dataset
  for (const [key, value] of Object.entries(environment)) data[key] = String(value)
}

/** Whether the browser takes `value` for `property`; false where it cannot say (no `CSS.supports`). */
export const supports = (property: string, value: string) =>
  typeof globalThis.CSS?.supports === 'function' && CSS.supports(property, value)

export const theme = (): 'light' | 'dark' =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
export const glassTint = () => Number(document.documentElement.dataset.glassTint ?? 0.49)
export const opaque = () => document.documentElement.dataset.opaque === 'true'
export const gpuCompositing = () => document.documentElement.dataset.gpuCompositing !== 'false'
export const displayColorSpace = () => document.documentElement.dataset.displayColorSpace
export const reducedMotion = () =>
  document.documentElement.dataset.motion === 'reduced' ||
  matchMedia('(prefers-reduced-motion: reduce)').matches
