import {
  forwardRef,
  useContext,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { appButton } from '../ios.js'
import { colourless, type Material } from '../material.js'
import { materials, type MaterialId } from '../materials.js'
import { materialFor } from '../roles.js'
import { setRef, usePress } from './hooks.js'
import { GlassPlatform } from './platform.js'
import { classes, Glass, type Surface } from './surfaces.js'
import { useGlass } from './use-glass.js'

/**
 * round: a button as wide as it is tall (a close button, the lock screen's torch); capsule: one
 * that carries words; toolbar: an icon in a toolbar or a bar.
 */
export type ButtonKind = 'round' | 'capsule' | 'toolbar'
/**
 * The platform's button styles (SwiftUI's on macOS 27 and iOS 27): secondary, the glass alone
 * (`.glass`); primary, the accent with a white label (`.glassProminent`), disabled the glass alone;
 * destructive, the glass passing none of its backdrop's colour, its label in the danger colour;
 * plain and borderless, never glass, the label alone in the text's colour (`.plain`, AppKit's
 * borderless: a message's actions on a frost that comes and goes); bordered, never glass, a faint
 * fill under the label (`.bordered`); borderedProminent, never glass, the accent under a white
 * label (`.borderedProminent`).
 */
export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'plain'
  | 'destructive'
  | 'borderless'
  | 'bordered'
  | 'borderedProminent'
/** The Mac's 24, 28 and 36; iOS's 34, 44 and 50. */
export type ButtonSize = 'small' | 'regular' | 'large'
export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'role'> &
  Surface & {
    kind?: ButtonKind
    variant?: ButtonVariant
    size?: ButtonSize
    /** Busy: disabled and `aria-busy`, a spinner beside its label; a host's own `aria-busy` stays. */
    loading?: boolean
  }

/*
 * A button's glass where it is not its role's own. On iOS its role's glass lit near the middle of
 * its top and bottom as iOS's buttons are (ios.ts: appButton), unless prominent (its accent covers
 * the glass). A destructive button's passes none of what lies behind it, only its light: its red
 * label then never lies on a picture's own red (a berry's, through the Dock's clear glass) but on
 * grey, as a menu's and an alert's red labels lie on their frosted glass.
 */
const owns = new Map<string, Material>()
const ownGlass = (id: MaterialId | undefined, variant: ButtonVariant) => {
  const lit = id === 'ios.app.button' && variant !== 'primary',
    destructive = variant === 'destructive'
  if (id === undefined || (!lit && !destructive)) return undefined
  const key = `${id}/${variant}`
  if (!owns.has(key)) {
    const glass = lit ? appButton : materials[id]
    owns.set(key, destructive ? colourless(glass) : glass)
  }
  return owns.get(key)
}

/**
 * A button of glass, the `control` role's unless given another (`control.round` over a
 * wallpaper); everything a <button> takes is passed on, its ref included. Held, it lights as its
 * platform's does and grows (usePress: a round one 1.08, any other 1.17 on iOS and not on the
 * Mac); disabled, its content fades to 0.4 and the glass stays; selected (`aria-pressed`), a
 * capsule's content takes the accent and a toolbar button's sits on an accent chip. A capsule's
 * label wraps rather than being cut. On another glass (a group, a sheet) it is drawn on that
 * glass, with no filter of its own.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    kind = 'capsule',
    variant = 'secondary',
    size = 'regular',
    loading = false,
    role = 'control',
    material,
    disabled,
    className,
    children,
    ...rest
  },
  ref,
) {
  const glassy = variant === 'primary' || variant === 'secondary' || variant === 'destructive',
    platform = useContext(GlassPlatform),
    own = materialFor(role, platform)
  const glass = useGlass<HTMLButtonElement>(
      {
        role,
        material: material ?? ownGlass(own, variant),
        drawnOnGlass: true,
      },
      glassy,
    ),
    press = usePress<HTMLButtonElement>(kind === 'round' ? 'compact' : 'command')
  return (
    <button
      type="button"
      {...rest}
      ref={(node) => {
        glass.ref.current = node
        press.current = node
        setRef(ref, node)
      }}
      disabled={disabled || loading}
      aria-busy={loading || rest['aria-busy'] || undefined}
      className={classes('meniscus-glass-surface meniscus-glass-button', className)}
      data-kind={kind}
      data-variant={variant}
      data-size={size}
      data-glass={glass.glass && glassy ? role : undefined}
      data-role={role}
      data-platform={glass.platform}
      data-press
    >
      <span className="meniscus-glass-content">
        {loading && <span className="meniscus-glass-spinner" aria-hidden="true" />}
        {children}
      </span>
    </button>
  )
})

/** Buttons that share one capsule of glass, the `bar` role's; they are drawn on it. */
export function ButtonGroup({
  label,
  role = 'bar',
  material,
  className,
  children,
}: Surface & { label: string; className?: string; children: ReactNode }) {
  return (
    <Glass
      role={role}
      material={material}
      ariaRole="group"
      aria-label={label}
      className={classes('meniscus-glass-group', className)}
    >
      {children}
    </Glass>
  )
}

/** Arrow keys move the focus along the enabled buttons within, Home and End to the ends. */
export function rove(event: KeyboardEvent<HTMLElement>) {
  const step = { ArrowRight: 1, ArrowLeft: -1, Home: 0, End: 0 }[event.key]
  if (step === undefined) return
  const buttons = [
      ...event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'),
    ],
    at = buttons.indexOf(document.activeElement as HTMLButtonElement)
  if (at < 0) return
  event.preventDefault()
  const next =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? buttons.length - 1
        : (at + step + buttons.length) % buttons.length
  buttons[next]!.focus()
}

/**
 * A toolbar or a navigation bar: not glass itself, its buttons and groups each their own glass;
 * arrow keys move along them. On iOS what scrolls under it shows; on the Mac its items lie on a
 * band of its own, the page beneath all but hidden, as a window's toolbar is.
 */
export function Toolbar({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div
      role="toolbar"
      aria-label={label}
      className={classes('meniscus-glass-toolbar', className)}
      data-platform={useContext(GlassPlatform)}
      onKeyDown={rove}
    >
      {children}
    </div>
  )
}

/**
 * A stepper's sign: the Mac's up or down arrow, 11 across with its apex on a pixel's middle (in a
 * box of 12, laid out on whole pixels); iOS's − or +, 13 across, its strokes 1.75 with round ends.
 */
const Sign = ({ mac, more }: { mac: boolean; more: boolean }) =>
  mac ? (
    <svg className="meniscus-glass-stepper-arrow" viewBox="0 0 12 7" aria-hidden="true">
      <path
        d={more ? 'M0.75 6.25 5.5 0.9 10.25 6.25' : 'M0.75 0.75 5.5 6 10.25 0.75'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ) : (
    <svg className="meniscus-glass-stepper-sign" viewBox="0 0 13 13" aria-hidden="true">
      <path
        d={more ? 'M0.875 6.5h11.25M6.5 0.875v11.25' : 'M0.875 6.5h11.25'}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  )

/**
 * A stepper, a group of two buttons; a half pressed lights, and at its end a half is disabled, its
 * content at 0.4. Not glass unless given a role or a material, as the platforms draw it: iOS's a
 * capsule of a faint fill, − and + halved by a line; the Mac's (AppKit's) its up and down arrows
 * stacked in a box of the bordered fill, up over down.
 */
export function Stepper({
  label,
  value,
  min = -Infinity,
  max = Infinity,
  step = 1,
  disabled = false,
  onChange,
  role,
  material,
  className,
}: Surface & {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  onChange(value: number): void
  className?: string
}) {
  const mac = useContext(GlassPlatform) === 'macos',
    glassy = role !== undefined || material !== undefined,
    glass = useGlass<HTMLDivElement>({ role: role ?? 'control', material }, glassy)
  const less = (
      <button
        type="button"
        aria-label="Decrease"
        disabled={disabled || value - step < min}
        onClick={() => onChange(value - step)}
      >
        <span className="meniscus-glass-content">
          <Sign mac={mac} more={false} />
        </span>
      </button>
    ),
    more = (
      <button
        type="button"
        aria-label="Increase"
        disabled={disabled || value + step > max}
        onClick={() => onChange(value + step)}
      >
        <span className="meniscus-glass-content">
          <Sign mac={mac} more />
        </span>
      </button>
    ),
    line = <span className="meniscus-glass-stepper-line" aria-hidden="true" />
  return (
    <div
      ref={glass.ref}
      role="group"
      aria-label={label}
      className={classes('meniscus-glass-surface meniscus-glass-stepper', className)}
      data-glass={glassy && glass.glass ? (role ?? 'control') : undefined}
      data-role={glassy ? (role ?? 'control') : undefined}
      data-platform={glass.platform}
    >
      {mac ? (
        <>
          {more}
          {line}
          {less}
        </>
      ) : (
        <>
          {less}
          {line}
          {more}
        </>
      )}
    </div>
  )
}

/** A Dock, of the `dock` glass: a toolbar of the apps given; arrow keys move along them. */
export function Dock({
  label,
  role = 'dock',
  material,
  className,
  children,
}: Surface & { label: string; className?: string; children: ReactNode }) {
  return (
    <Glass
      role={role}
      material={material}
      ariaRole="toolbar"
      aria-label={label}
      className={classes('meniscus-glass-dock', className)}
      onKeyDown={rove}
    >
      {children}
    </Glass>
  )
}
