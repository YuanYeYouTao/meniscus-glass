export { attachGlass, reshapeGlass, type AttachOptions, type Glass } from './glass.js'
export { fuse, type Fused, type Shape } from './fuse.js'
export { attachGlassGroup, type GlassGroup, type GroupOptions, type Move } from './group.js'
export { installGlassFilters } from './filters.js'
export { lens, roundedDistance, type Lens, type LensMap } from './lens.js'
export {
  blurOf,
  exponential,
  normalized,
  sampled,
  type Bend,
  type Material,
  type Outside,
  type Points,
  type Profile,
  type Rim,
  type RimCrest,
  type RimTable,
  type Themed,
  type Tone,
} from './material.js'
export {
  materialOf,
  materials,
  paneBlur,
  type GlassOptions,
  type LensName,
  type MaterialId,
} from './materials.js'
export { materialFor, platforms, roles, type Platform, type Role } from './roles.js'
export { followPointer } from './rim-light.js'
export { followTilt, fromPointer, fromTilt, tiltLight } from './tilt.js'
export { reveal, revealed, stack, stacked } from './motion.js'
export {
  appearanceAttributes,
  reducedMotion,
  setGlassEnvironment,
  type GlassEnvironment,
} from './environment.js'
export {
  dockColour,
  dockFilter,
  dockLens,
  dockRim,
  dockRims,
  dockTone,
  dockTones,
  dockToneLayer,
} from './dock.js'
export { encodings, mapValues } from './display.js'
export { frostPicture, type FrostOptions } from './frost.js'
export { dropIn, liquidPath, type DropOptions } from './drop.js'
export { emerge, withdraw } from './emerge.js'
export { capturePointer, swallowDragClick, type DragEnd } from './pointer.js'
export {
  clamp,
  physics,
  rubber,
  sampleSpring,
  Spring,
  springEasing,
  springs,
  type SpringConfig,
} from './spring.js'
