import { useContext, useEffect, useLayoutEffect, useRef } from 'react'
import { attachGlass, materialOfOptions, type AttachOptions, type Glass } from '../glass.js'
import type { Material, Themed, Tone } from '../material.js'
import type { MaterialId } from '../materials.js'
import { materialFor, type Platform, type Role } from '../roles.js'
import { followTilt } from '../tilt.js'
import { GlassPlatform } from './platform.js'

/**
 * Glass by what it is for: the material its platform (GlassPlatform) gives the role, or the one
 * given here instead; and how it behaves, as attachGlass takes it. With `tilt`, its rim's light
 * turns with the device's tilt (tilt.ts), where the material's light can turn.
 */
export type RoleGlass = { role: Role; material?: MaterialId | Material; tilt?: boolean } & Pick<
  AttachOptions,
  'dynamic' | 'made' | 'drawnOnGlass'
>

// The options a role comes to on a platform; none where the platform has no such glass.
const byRole = (
  { role, material, dynamic, made, drawnOnGlass }: RoleGlass,
  platform: Platform,
): AttachOptions | undefined => {
  const chosen = material ?? materialFor(role, platform)
  return chosen && { dynamic, made, drawnOnGlass, material: chosen }
}

/**
 * Makes the element the returned ref is put on glass (attachGlass) while `enabled`, again if it is
 * swapped for another or its options change: options as attachGlass takes them, or a role.
 * `glass` is false where the role has no glass on the platform, and the element is left as it is.
 * `setStrength` sets how strongly it bends (0–1), and `--glass-pressure` on it, whether or not it
 * is glass; `setLight` turns its rim's light; `fill` fills its face with a tone of its own (Glass.fill).
 */
export function useGlass<T extends HTMLElement>(
  options: AttachOptions | RoleGlass,
  enabled = true,
) {
  const platform = useContext(GlassPlatform),
    attach = 'role' in options ? byRole(options, platform) : options
  const ref = useRef<T>(null),
    strength = useRef(attach?.dynamic ? 0 : 1),
    light = useRef<number | undefined>(undefined),
    filling = useRef<Themed<Tone> | undefined>(undefined),
    // Glass whose face is ever filled has a filter of its own from the start (Glass.fill).
    fills = useRef(false),
    attachment = useRef<{ element: T; key: string; glass: Glass } | undefined>(undefined),
    // What `made` is now: a glass attached at an earlier render asks this one, not its own.
    made = useRef(attach?.made)
  const setStrength = (value: number) => {
    strength.current = Math.max(0, value)
    if (attachment.current) attachment.current.glass.setStrength(value)
    else ref.current?.style.setProperty('--glass-pressure', String(Math.min(1, strength.current)))
  }
  const setLight = (degrees: number) => {
    light.current = degrees
    attachment.current?.glass.setLight(degrees)
  }
  const fill = (tone?: Themed<Tone>) => {
    filling.current = tone
    fills.current = true
    attachment.current?.glass.fill(tone)
  }
  const look = !attach
    ? ''
    : 'material' in attach
      ? typeof attach.material === 'string'
        ? attach.material
        : JSON.stringify(attach.material)
      : `${attach.lens}/${attach.sized}/${attach.dockRim}`
  const key = `${look}/${attach?.drawnOnGlass}/${attach?.dynamic}`
  useLayoutEffect(() => {
    // As committed: a render that is never shown does not change what a press finds.
    made.current = attach?.made
    const element = enabled && attach ? ref.current : null
    if (attachment.current?.element === element && attachment.current?.key === key) return
    attachment.current?.glass.dispose()
    attachment.current = undefined
    if (!element) return
    const glass = attachGlass(element, {
      ...attach!,
      // A dynamic glass asks as it is first shown (a glass of its own either way).
      made: attach!.dynamic
        ? () => (typeof made.current === 'function' ? made.current() : made.current)
        : attach!.made,
      strength: strength.current,
    })
    if (light.current !== undefined) glass.setLight(light.current)
    if (fills.current) glass.fill(filling.current)
    attachment.current = { element, key, glass }
  })
  useLayoutEffect(
    () => () => {
      attachment.current?.glass.dispose()
      attachment.current = undefined
    },
    [],
  )
  const rim = attach && 'role' in options && options.tilt && materialOfOptions(attach).rim,
    tilted = !!rim && 'light' in rim
  // setLight reads only refs: the first one serves throughout.
  useEffect(() => (tilted ? followTilt(setLight) : undefined), [tilted])
  return { ref, setStrength, setLight, fill, glass: !!attach, platform }
}
