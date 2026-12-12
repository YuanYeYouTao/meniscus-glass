import {
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type PointerEvent as Press,
  type ReactNode,
} from 'react'
import { reducedMotion } from '../environment.js'
import { capturePointer, swallowDragClick } from '../pointer.js'
import { clamp, rubber, springs } from '../spring.js'
import { usePress, useSprings } from './hooks.js'
import { GlassPlatform } from './platform.js'
import type { Surface } from './surfaces.js'
import { useGlass } from './use-glass.js'

/*
 * A switch (its track css/controls.css's), iOS's on either platform (the Mac's chosen from iOS's
 * look: docs/controls.md): iOS's 63 by 28, its thumb 37 by 24 travelling 22 (measured:
 * scripts/native-ab); the Mac's at the Mac's density, 6/7 of iOS's, 54 by 24, its thumb 32 by 20
 * travelling 18, in a group of settings too. Held, its thumb is the `thumb` role's glass, made for
 * the size it is held at, swelling about its middle past the track: iOS's into a 59 by 38 lens
 * (38⅓ between the dark lines outside it as read; as much taller as wider than at rest by an even
 * count, so that its edges stay on whole pixels), the Mac's into a 50 by 32 one (grown by 6/7 of
 * iOS's 22 and 14, to even counts).
 */
const switches = {
  ios: { travel: 22, rest: [37, 24], held: [59, 38] },
  macos: { travel: 18, rest: [32, 20], held: [50, 32] },
} as const

export function Toggle({
  label,
  checked,
  onChange,
  disabled = false,
  role = 'thumb.switch',
  material,
}: {
  label: string
  checked: boolean
  onChange(value: boolean): void
  disabled?: boolean
} & Surface) {
  const { travel, rest, held } = switches[useContext(GlassPlatform)]
  const glass = useGlass<HTMLSpanElement>({
      role,
      material,
      dynamic: true,
      made: { width: held[0], height: held[1], radius: held[1] / 2 },
    }),
    host = useRef<HTMLButtonElement>(null),
    shade = useRef<HTMLSpanElement>(null)
  const drag = useRef(false),
    latest = useRef({ checked, onChange }),
    cancel = useRef<(() => void) | undefined>(undefined)
  useLayoutEffect(() => {
    latest.current = { checked, onChange }
  })
  const { values, wake } = useSprings({ x: 0, press: 0 }, (s, reduced) => {
    const thumb = glass.ref.current
    if (!thumb) return
    const pressure = clamp(s.press.value, 0, 1),
      p = reduced ? 0 : pressure,
      x = s.x.value
    const width = rest[0] + p * (held[0] - rest[0]),
      height = rest[1] + p * (held[1] - rest[1])
    // The shadow it casts while held lies under it, where its glass shows it too
    // (css/controls.css).
    for (const node of [thumb, shade.current!]) {
      node.style.width = `${width}px`
      node.style.height = `${height}px`
      node.style.transform = `translate(${x - (width - rest[0]) / 2}px, ${(rest[1] - height) / 2}px)`
    }
    shade.current!.style.opacity = String(pressure)
    // Not there at rest: there unseen, it still shifts what is drawn round it by a level or two.
    shade.current!.hidden = pressure === 0
    glass.setStrength(pressure)
    host.current?.style.setProperty('--toggle-progress', String(clamp(x / travel, 0, 1)))
  })
  useLayoutEffect(() => {
    values.x.snap(latest.current.checked ? travel : 0)
    wake()
  }, [travel])
  useLayoutEffect(() => {
    if (!drag.current) {
      values.x.aim(checked ? travel : 0, springs.toggle)
      wake()
    }
  }, [checked])
  useLayoutEffect(() => {
    if (disabled) cancel.current?.()
    return () => cancel.current?.()
  }, [disabled])
  return (
    <button
      ref={host}
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      className="meniscus-glass-toggle"
      data-platform={glass.platform}
      onClick={() => latest.current.onChange(!latest.current.checked)}
      onPointerDown={(event) => {
        if (disabled || event.button !== 0 || !event.isPrimary) return
        cancel.current?.()
        const start = event.clientX,
          initial = checked ? travel : 0
        let moved = false
        drag.current = true
        values.press.aim(1, springs.thumb)
        wake()
        cancel.current = capturePointer(
          event.currentTarget,
          event.nativeEvent,
          (move) => {
            const dx = move.clientX - start
            if (!moved && Math.abs(dx) < 3) return
            moved = true
            values.x.snap(clamp(initial + dx, 0, travel))
            wake()
          },
          (reason) => {
            drag.current = false
            cancel.current = undefined
            values.press.aim(0, springs.thumb)
            // Past four ninths of its travel (8 of the Mac's 18).
            const next = values.x.value > (travel * 4) / 9
            if (moved) swallowDragClick()
            if (moved && reason === 'up') {
              swallowDragClick()
              if (next !== latest.current.checked) latest.current.onChange(next)
              values.x.aim(next ? travel : 0, springs.toggle)
            } else values.x.aim(latest.current.checked ? travel : 0, springs.toggle)
            wake()
          },
        )
      }}
    >
      <span ref={shade} className="meniscus-glass-shade" hidden />
      <span
        ref={glass.ref}
        data-glass="toggle"
        data-role={role}
        className="meniscus-glass-toggle-thumb"
        style={{ width: rest[0], height: rest[1] }}
      >
        <span className="meniscus-glass-shade-face" />
      </span>
    </button>
  )
}

/*
 * A selection that moves between items (a segmented control's, a tab bar's): at rest it lies
 * under the selected item, `inset` in from its edges; pressed it rises into the `thumb` role's
 * glass, swelling about its middle by `held` (across, down) in its own box, so that its glass
 * draws its edge and what it lays outside at their size, and dragged from the selected item it
 * follows the pointer between the items and past the ends with some give (stretched along a fast
 * drag), landing on the nearest. The keys move it as the pointer does. `item` gives each item's
 * button what it needs; the thumb is `glass`.
 */
function useSegments<T extends string>({
  items,
  value,
  onChange,
  disabled,
  kind,
  inset,
  held,
  role,
  material,
}: {
  items: readonly { value: T }[]
  value: T
  onChange: (value: T) => void
  disabled: boolean
  kind: 'tabs' | 'radio'
  inset: number
  held: readonly [number, number]
} & Surface) {
  // The size the thumb comes to while held over the selected item: its lens's maps are made for it
  // (a bend given by depth does not stretch as a scaled face does).
  const settled = useRef<{ width: number; height: number; radius: number } | undefined>(undefined)
  const root = useRef<HTMLDivElement>(null),
    glass = useGlass<HTMLSpanElement>({
      role: role!,
      material,
      dynamic: true,
      // Nothing while the selected item has no size of its own (the size it is caught at then).
      made: () =>
        settled.current && settled.current.width > 0 && settled.current.height > 0
          ? settled.current
          : undefined,
    })
  const latest = useRef({ value, onChange }),
    active = useRef(false),
    initialized = useRef(false),
    height = useRef(0)
  const cancel = useRef<(() => void) | undefined>(undefined)
  useLayoutEffect(() => {
    latest.current = { value, onChange }
  })
  const buttons = () => [...(root.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
  const { values, wake } = useSprings({ x: 2, width: 64, press: 0 }, (s, reduced) => {
    const thumb = glass.ref.current
    if (!thumb) return
    const pressure = clamp(s.press.value, 0, 1),
      p = reduced ? 0 : pressure,
      velocity = reduced ? 0 : Math.min(0.05, Math.abs(s.x.velocity) / 4000)
    const width = s.width.value * (1 + (held[0] - 1) * p),
      tall = height.current * (1 + (held[1] - 1) * p)
    thumb.style.width = `${width}px`
    thumb.style.height = `${tall}px`
    thumb.style.transform = `translate(${s.x.value - (width - s.width.value) / 2}px, ${(height.current - tall) / 2}px) scale(${1 + velocity},${1 - velocity * 0.4})`
    glass.setStrength(pressure)
  })
  const target = (snap = false) => {
    const selected = buttons().find((button) => button.dataset.value === latest.current.value)
    if (!selected) return
    height.current = selected.offsetHeight - 2 * inset
    const wide = (selected.offsetWidth - 2 * inset) * held[0],
      tall = height.current * held[1],
      thumb = glass.ref.current
    settled.current = {
      width: wide,
      height: tall,
      radius: Math.min(
        (thumb && parseFloat(getComputedStyle(thumb).borderTopLeftRadius)) || 0,
        wide / 2,
        tall / 2,
      ),
    }
    if (snap || !initialized.current) {
      values.x.snap(selected.offsetLeft + inset)
      values.width.snap(selected.offsetWidth - 2 * inset)
      initialized.current = true
    } else {
      values.x.aim(selected.offsetLeft + inset, springs.select)
      values.width.aim(selected.offsetWidth - 2 * inset, springs.select)
    }
    wake()
  }
  useLayoutEffect(() => {
    if (!active.current) target()
  }, [value, items])
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => {
      if (!active.current) target(true)
    })
    if (root.current) observer.observe(root.current)
    return () => {
      observer.disconnect()
      cancel.current?.()
    }
  }, [])
  useLayoutEffect(() => {
    if (disabled) cancel.current?.()
  }, [disabled])
  const item = (entry: { value: T }, index: number) => ({
    type: 'button' as const,
    'data-value': entry.value,
    disabled,
    role: kind === 'tabs' ? 'tab' : 'radio',
    'aria-selected': kind === 'tabs' ? value === entry.value : undefined,
    'aria-checked': kind === 'radio' ? value === entry.value : undefined,
    tabIndex: value === entry.value ? 0 : -1,
    onClick: () => onChange(entry.value),
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? items.length - 1
            : (index + (event.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length
      onChange(items[next]!.value)
      buttons()[next]?.focus()
    },
    onPointerDown: (event: Press<HTMLButtonElement>) => {
      if (disabled || event.button !== 0 || !event.isPrimary) return
      cancel.current?.()
      values.press.aim(1, springs.thumb)
      wake()
      if (entry.value !== value) {
        const release = () => {
          cancel.current = undefined
          values.press.aim(0, springs.thumb)
          wake()
          window.removeEventListener('pointerup', release)
          window.removeEventListener('pointercancel', release)
          window.removeEventListener('blur', release)
        }
        cancel.current = release
        window.addEventListener('pointerup', release)
        window.addEventListener('pointercancel', release)
        window.addEventListener('blur', release)
        return
      }
      const initial = values.x.target,
        start = event.clientX
      let moved = false
      active.current = true
      cancel.current = capturePointer(
        event.currentTarget,
        event.nativeEvent,
        (move) => {
          const dx = move.clientX - start
          if (!moved && Math.abs(dx) < 4) return
          moved = true
          const all = buttons(),
            first = all[0]!.offsetLeft + inset,
            last = all.at(-1)!.offsetLeft + inset,
            raw = initial + dx
          const x = reducedMotion()
            ? clamp(raw, first, last)
            : raw < first
              ? first - rubber(first - raw, 6, 40)
              : raw > last
                ? last + rubber(raw - last, 6, 40)
                : raw
          values.x.snap(x)
          const nearest = all.reduce((a, b) =>
            Math.abs(a.offsetLeft + inset - x) < Math.abs(b.offsetLeft + inset - x) ? a : b,
          )
          values.width.aim(nearest.offsetWidth - 2 * inset, springs.select)
          wake()
        },
        (reason) => {
          active.current = false
          cancel.current = undefined
          values.press.aim(0, springs.thumb)
          if (moved) swallowDragClick()
          if (moved && reason === 'up') {
            swallowDragClick()
            const x = values.x.value - inset,
              nearest = buttons().reduce((a, b) =>
                Math.abs(a.offsetLeft - x) < Math.abs(b.offsetLeft - x) ? a : b,
              )
            if (nearest.dataset.value !== latest.current.value) {
              nearest.click()
              nearest.focus({ preventScroll: true })
            }
            values.x.aim(nearest.offsetLeft + inset, springs.select)
            values.width.aim(nearest.offsetWidth - 2 * inset, springs.select)
          } else target()
          wake()
        },
      )
    },
  })
  return { root, glass, item }
}

/*
 * A segmented control (css/controls.css), iOS's on either platform (the Mac's chosen from iOS's
 * look: docs/controls.md): its selection at rest a chip, 2pt in from its segment. Held, the
 * `thumb` role's glass, swelling about its middle as iOS's does from the 51 by 28 chip into a 75
 * by 44 lens (45⅓ between the dark lines outside it as read; grown by whole points, so that its
 * edges stay on whole pixels; measured: scripts/native-ab); the Mac's, 28 tall, by as much.
 */
const held = [75 / 51, 44 / 28] as const

export function Segmented<T extends string>({
  label,
  items,
  value,
  onChange,
  disabled = false,
  kind = 'tabs',
  role = 'thumb',
  material,
}: {
  label: string
  items: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  disabled?: boolean
  kind?: 'tabs' | 'radio'
} & Surface) {
  const { root, glass, item } = useSegments({
    items,
    value,
    onChange,
    disabled,
    kind,
    inset: 2,
    held,
    role,
    material,
  })
  return (
    <div
      ref={root}
      className="meniscus-glass-segment"
      data-platform={glass.platform}
      data-frost
      role={kind === 'tabs' ? 'tablist' : 'radiogroup'}
      aria-label={label}
    >
      <span className="meniscus-glass-segment-lens">
        <span
          ref={glass.ref}
          data-glass="segment"
          data-role={role}
          className="meniscus-glass-segment-thumb"
          aria-hidden="true"
        >
          <span className="meniscus-glass-shade-face" />
        </span>
      </span>
      {items.map((entry, index) => (
        <button key={entry.value} {...item(entry, index)}>
          {entry.label}
        </button>
      ))}
    </div>
  )
}

/*
 * A tab bar (iOS 26's): a floating capsule of the `bar` role's glass, the selected tab's chip a
 * fill over it; pressed, a tab bulges, and dragged, the chip rises into the `thumb` glass and
 * moves as a segmented control's selection does. The bar's glass lies under the thumb as its
 * sibling, so that the thumb sees it.
 */
export function TabBar<T extends string>({
  label,
  items,
  value,
  onChange,
  disabled = false,
  role = 'bar',
  material,
}: {
  label: string
  items: readonly { value: T; label: string; icon?: ReactNode }[]
  value: T
  onChange: (value: T) => void
  disabled?: boolean
} & Surface) {
  const { root, glass, item } = useSegments({
      items,
      value,
      onChange,
      disabled,
      kind: 'tabs',
      inset: 0,
      held: [1.04, 1.08],
      role: 'thumb',
    }),
    bar = useGlass<HTMLSpanElement>({ role, material })
  return (
    <div
      ref={root}
      className="meniscus-glass-tabbar"
      data-platform={glass.platform}
      role="tablist"
      aria-label={label}
    >
      <span
        ref={bar.ref}
        className="meniscus-glass-surface meniscus-glass-tabbar-glass"
        data-glass={bar.glass ? role : undefined}
        data-role={role}
        aria-hidden="true"
      />
      <span
        ref={glass.ref}
        data-glass="segment"
        data-role="thumb"
        className="meniscus-glass-tabbar-thumb"
        aria-hidden="true"
      />
      {items.map((entry, index) => (
        <Tab key={entry.value} {...item(entry, index)} icon={entry.icon} label={entry.label} />
      ))}
    </div>
  )
}
function Tab({
  icon,
  label,
  ...rest
}: { icon?: ReactNode; label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const press = usePress<HTMLButtonElement>('compact')
  return (
    <button ref={press} {...rest}>
      {icon}
      <span>{label}</span>
    </button>
  )
}

/*
 * A settings slider, iOS's on either platform (measured: scripts/native-ab; the Mac's chosen from
 * iOS's look: docs/controls.md): a 6pt track filled with the accent up to a white capsule of a
 * thumb under a soft shadow, iOS's 37 by 24, the Mac's at the Mac's density 32 by 20 (the Mac's
 * switch's thumb). Held, the thumb swells about its middle and clears into the `thumb.slider`
 * role's glass, iOS's a 59 by 38 capsule, the Mac's 50 by 32, with a shadow under it; the track
 * stays as it is. Let go, it springs back and frosts over. Grabbed on the thumb it does not jump;
 * pressed elsewhere on the track the thumb comes to the pointer. Dragged quickly it stretches
 * along the drag; pulled past an end it follows a little way and springs back once let go.
 */
const knobs = {
  macos: { rest: [32, 20], held: [50, 32] },
  ios: { rest: [37, 24], held: [59, 38] },
} as const
const stretchPerSpeed = 0.002,
  stretchLimit = 0.2

export function Slider({
  label,
  value,
  min = 100,
  max = 400,
  disabled = false,
  valueText = (value) => `${value}%`,
  onChange,
  onCommit,
  role = 'thumb.slider',
  material,
}: Surface & {
  label: string
  value: number
  min?: number
  max?: number
  disabled?: boolean
  valueText?(value: number): string
  /** Every value the thumb passes while dragged or keyed. */
  onChange(value: number): void
  /** The value it was let go at, or keyed to. */
  onCommit?(value: number): void
}) {
  const thumb = knobs[useContext(GlassPlatform)],
    host = useRef<HTMLDivElement>(null),
    glass = useGlass<HTMLSpanElement>({
      role,
      material,
      dynamic: true,
      made: {
        width: thumb.held[0],
        height: thumb.held[1],
        radius: thumb.held[1] / 2,
      },
    }),
    shade = useRef<HTMLSpanElement>(null),
    // The slider's size, read once it is laid out, never from within a frame that moves it.
    size = useRef({ width: 0, height: 0 })
  // The thumb's place along the track, 0–1, continuous while dragged; the value is its rounding.
  const position = useRef((value - min) / (max - min)),
    shown = useRef(value),
    emitted = useRef<number[]>([]),
    dragging = useRef(false),
    resting = useRef(0),
    cancel = useRef<(() => void) | undefined>(undefined)
  const latest = useRef({ onChange, onCommit, min, max }),
    [endRevision, setEndRevision] = useState(0)
  useLayoutEffect(() => {
    latest.current = { onChange, onCommit, min, max }
  })
  const { values, wake } = useSprings({ held: 0, clear: 0, stretch: 0, edge: 0 }, (s, reduced) => {
    const element = host.current,
      knob = glass.ref.current
    if (!element || !knob) return
    const held = s.held.value,
      clear = clamp(s.clear.value, 0, 1),
      stretch = reduced ? 1 : 1 + clamp(s.stretch.value, 0, stretchLimit)
    const w = (thumb.rest[0] + (thumb.held[0] - thumb.rest[0]) * held) * stretch,
      h = (thumb.rest[1] + (thumb.held[1] - thumb.rest[1]) * held) / stretch
    // Its left edge on a whole device pixel, as the native's edges are: a rim a pixel wide stays
    // one pixel wide wherever the thumb stops.
    const { width, height } = size.current,
      centre = thumb.rest[0] / 2 + (width - thumb.rest[0]) * position.current,
      left =
        Math.round((centre + (reduced ? 0 : s.edge.value) - w / 2) * devicePixelRatio) /
        devicePixelRatio
    element.style.setProperty('--fill', `${centre}px`)
    // The shadow it casts while held lies under it, where its glass shows it too
    // (css/controls.css).
    for (const node of [knob, shade.current!]) {
      node.style.width = `${w}px`
      node.style.height = `${h}px`
      node.style.borderRadius = `${h / 2}px`
      node.style.left = `${left}px`
      node.style.top = `${(height - h) / 2}px`
    }
    shade.current!.style.opacity = String(clear)
    shade.current!.hidden = clear === 0
    glass.setStrength(clear)
  })
  useLayoutEffect(() => {
    const element = host.current!,
      measure = () => (size.current = { width: element.clientWidth, height: element.clientHeight })
    measure()
    const measured = new ResizeObserver(() => {
      measure()
      wake()
    })
    measured.observe(element)
    return () => measured.disconnect()
  }, [])
  const show = (next: number) => {
    shown.current = next
    host.current?.setAttribute('aria-valuenow', String(next))
    host.current?.setAttribute('aria-valuetext', valueText(next))
    host.current?.setAttribute('title', valueText(next))
  }
  // Moves the thumb to `next` (0–1) and reports the value it now shows, if that changed.
  const place = (next: number) => {
    const { min, max } = latest.current
    position.current = clamp(next, 0, 1)
    const rounded = Math.round(min + position.current * (max - min))
    if (rounded !== shown.current) {
      show(rounded)
      emitted.current.push(rounded)
      latest.current.onChange(rounded)
    }
    return rounded
  }
  useLayoutEffect(() => {
    if (dragging.current) return
    // A value it gave out coming back (saved, say, after a round trip) is not a new value: keys
    // pressed since have moved on, and it waits for the last of them.
    const echo = emitted.current.indexOf(value)
    emitted.current = echo < 0 ? [] : emitted.current.slice(echo + 1)
    if (emitted.current.length) return
    show(value)
    position.current = (value - min) / (max - min)
    wake()
  }, [value, min, max, endRevision])
  useLayoutEffect(() => {
    if (disabled) cancel.current?.()
    return () => cancel.current?.()
  }, [disabled])
  return (
    <div
      ref={host}
      className="meniscus-glass-slider"
      data-platform={glass.platform}
      role="slider"
      aria-label={label}
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={shown.current}
      aria-valuetext={valueText(shown.current)}
      // macOS shows a slider's value as a tooltip while the pointer rests on it; nothing printed.
      title={valueText(shown.current)}
      onKeyDown={(event) => {
        if (disabled) return
        const keys: Record<string, number> = {
          ArrowLeft: -5,
          ArrowDown: -5,
          ArrowRight: 5,
          ArrowUp: 5,
          PageDown: -25,
          PageUp: 25,
        }
        if (!(event.key in keys) && !['Home', 'End'].includes(event.key)) return
        event.preventDefault()
        const next =
          event.key === 'Home'
            ? min
            : event.key === 'End'
              ? max
              : shown.current +
                keys[event.key]! * (event.shiftKey && event.key.startsWith('Arrow') ? 5 : 1)
        const keyed = place((clamp(next, min, max) - min) / (max - min))
        latest.current.onCommit?.(keyed)
        wake()
      }}
      onPointerDown={(event) => {
        if (disabled || event.button !== 0 || !event.isPrimary) return
        event.preventDefault()
        // Focus for the keyboard, without the keyboard's ring: a press is not keyboard focus.
        event.currentTarget.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
        cancel.current?.()
        const bounds = event.currentTarget.getBoundingClientRect(),
          span = bounds.width - thumb.rest[0],
          centre = bounds.left + thumb.rest[0] / 2 + span * position.current
        const grab =
          Math.abs(event.clientX - centre) <= thumb.held[0] / 2 ? event.clientX - centre : 0
        dragging.current = true
        values.held.aim(1, springs.sliderPress)
        values.clear.aim(1, springs.sliderPress)
        let previous = event.clientX,
          time = event.timeStamp
        const update = (move: PointerEvent) => {
          const along = move.clientX - grab - bounds.left - thumb.rest[0] / 2
          place(along / span)
          // Pulled past an end, the thumb follows a little way and springs back when let go.
          values.edge.snap(
            along < 0 ? -rubber(-along, 6, 48) : along > span ? rubber(along - span, 6, 48) : 0,
          )
          const speed =
            (Math.abs(move.clientX - previous) * 1000) / Math.max(1, move.timeStamp - time)
          values.stretch.aim(Math.min(stretchLimit, speed * stretchPerSpeed), springs.sliderStretch)
          // A thumb that stops moving stops stretching.
          clearTimeout(resting.current)
          resting.current = window.setTimeout(() => {
            values.stretch.aim(0, springs.sliderRelease)
            wake()
          }, 60)
          previous = move.clientX
          time = move.timeStamp
          wake()
        }
        if (!grab) update(event.nativeEvent)
        cancel.current = capturePointer(event.currentTarget, event.nativeEvent, update, () => {
          dragging.current = false
          cancel.current = undefined
          clearTimeout(resting.current)
          swallowDragClick()
          values.held.aim(0, springs.sliderRelease)
          values.clear.aim(0, springs.sliderFrost)
          values.stretch.aim(0, springs.sliderRelease)
          values.edge.aim(0, springs.sliderRelease)
          latest.current.onCommit?.(shown.current)
          wake()
          // A value given while it was held is shown once it is let go.
          setEndRevision((revision) => revision + 1)
        })
        wake()
      }}
    >
      <span className="meniscus-glass-slider-track" aria-hidden="true">
        <span />
      </span>
      <span ref={shade} className="meniscus-glass-shade" aria-hidden="true" hidden />
      <span
        ref={glass.ref}
        data-glass="slider"
        data-role={role}
        className="meniscus-glass-slider-thumb"
        aria-hidden="true"
        style={{
          width: thumb.rest[0],
          height: thumb.rest[1],
          top: `calc(50% - ${thumb.rest[1] / 2}px)`,
          borderRadius: thumb.rest[1] / 2,
        }}
      >
        <span className="meniscus-glass-shade-face" />
      </span>
    </div>
  )
}
