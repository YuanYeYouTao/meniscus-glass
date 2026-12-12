import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import * as meniscus from '../src/index.js'
import {
  installGlassFilters,
  materials,
  roles,
  setGlassEnvironment,
  type Material,
  type MaterialId,
  type Platform,
  type Role,
} from '../src/index.js'
import {
  Banner,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  ControlButton,
  ControlModule,
  ControlSlider,
  Disclosure,
  Dock,
  EmptyState,
  Folder,
  Glass,
  GlassGroup,
  GlassPlatform,
  LockSheet,
  Menu,
  MenuGroup,
  MenuItem,
  MenuSeparator,
  Notification,
  NotificationList,
  PageDots,
  Palette,
  Pill,
  Popover,
  Scrim,
  SearchField,
  Segmented,
  Select,
  SettingsGroup,
  SettingsRow,
  Sheet,
  SheetBody,
  SheetFooter,
  SheetHeader,
  Sidebar,
  SidebarGroup,
  SidebarItem,
  Slider,
  Splitter,
  Stepper,
  TabBar,
  TextArea,
  TextField,
  Toggle,
  Toolbar,
  Tooltip,
  type PaletteResult,
} from '../src/react/index.js'
import '../css/glass.css'
import '../css/controls.css'
import './components.css'
import { Icon } from './icons.js'

/*
 * Each component alone over a known backdrop, for the component tests (tests/platform.spec.ts,
 * tests/components.spec.ts, tests/motion.spec.ts):
 *   case=<name>: the case below;
 *   platform=ios|macos: drawn under GlassPlatform; none, no provider (the default platform);
 *   theme=dark; backdrop=picture (default) | grey=<level> | rgb=<r,g,b>;
 *   closed=1: the scrims start closed.
 * What a component reports (a selection, a value) is written in `<output>`. `inspect` reads what a
 * glass carries: its filter as text (ids aside), its blur and what it draws
 * outside; `probe` lays a glass of a named material at the same size beside it, its light turned
 * to `light` if given, for comparing.
 */
const query = new URLSearchParams(location.search)
setGlassEnvironment({ theme: query.get('theme') === 'dark' ? 'dark' : 'light' })
installGlassFilters()

const grey = query.get('grey'),
  rgb = query.get('rgb')
if (grey !== null) document.body.style.background = `rgb(${grey} ${grey} ${grey})`
else if (rgb !== null) document.body.style.background = `rgb(${rgb.split(',').join(' ')})`
else document.body.classList.add('picture')

const inspect = {
  signature(element: HTMLElement, images = true) {
    const id = element.style.getPropertyValue('--refract').match(/#([^)]+)\)/)?.[1],
      text = (id && document.getElementById(id)?.innerHTML) || ''
    return {
      // Without its maps: how many pieces they come in, where they lie and how far they bend.
      filter: images
        ? text
        : text.replace(/<(feImage|feMergeNode) [^>]*><\/\1>/g, '').replace(/ scale="[^"]*"/g, ''),
      blur: element.style.getPropertyValue('--glass-blur'),
      outside: element.style.getPropertyValue('--glass-outside'),
    }
  },
  async probe(like: HTMLElement, material: MaterialId | Material, images = true, light?: number) {
    const box = like.getBoundingClientRect(),
      element = document.createElement('div'),
      root = document.documentElement,
      motion = root.dataset.motion
    element.dataset.glass = ''
    element.style.cssText = `position:fixed;visibility:hidden;left:${box.left}px;top:${box.top}px;width:${like.offsetWidth}px;height:${like.offsetHeight}px;border-radius:${getComputedStyle(like).borderTopLeftRadius}`
    document.body.append(element)
    // Bent at once, not risen in on its spring.
    root.dataset.motion = 'reduced'
    const glass = meniscus.attachGlass(element, { material })
    if (light !== undefined) glass.setLight(light)
    while (element.dataset.refracting !== 'true') await new Promise(requestAnimationFrame)
    if (motion === undefined) delete root.dataset.motion
    else root.dataset.motion = motion
    const read = inspect.signature(element, images)
    glass.dispose()
    element.remove()
    return read
  },
}
Object.assign(window, { meniscus, inspect })

const platform = query.get('platform') as Platform | null

function Controls() {
  const [on, setOn] = useState(query.get('on') === 'true')
  const [other, setOther] = useState(false)
  const [view, setView] = useState('one')
  const [level, setLevel] = useState(40)
  return (
    <div className="column">
      <label className="row">
        Switch
        <Toggle label="Switch" checked={on} onChange={setOn} />
      </label>
      <label className="row">
        Override
        <Toggle label="Override switch" checked={other} onChange={setOther} material={otherThumb} />
      </label>
      <Segmented
        label="View"
        items={[
          { value: 'one', label: 'One' },
          { value: 'two', label: 'Two' },
          { value: 'three', label: 'Three' },
        ]}
        value={view}
        onChange={setView}
      />
      <Slider label="Level" value={level} min={0} max={100} onChange={setLevel} />
    </div>
  )
}
// A thumb's material other than the role's on either platform (both take `ios.lens`).
const otherThumb: MaterialId = 'macos.lens'

const say = (text: string) => {
  document.querySelector('output')!.textContent = text
}

function Stepping() {
  const [copies, setCopies] = useState(2)
  return (
    <Stepper
      label="Copies"
      value={copies}
      min={0}
      max={3}
      onChange={(value) => {
        setCopies(value)
        say(String(value))
      }}
    />
  )
}

function Fields() {
  const [name, setName] = useState('')
  const [search, setSearch] = useState('')
  return (
    <div className="column">
      <TextField
        aria-label="Name"
        value={name}
        placeholder="Name"
        onChange={(event) => {
          setName(event.target.value)
          say(`name:${event.target.value}`)
        }}
      />
      <SearchField
        aria-label="Search"
        value={search}
        placeholder="Search"
        onChange={(event) => {
          setSearch(event.target.value)
          say(`search:${event.target.value}`)
        }}
      />
      <TextField aria-label="Locked" defaultValue="read only" disabled />
    </div>
  )
}

function Tabs() {
  const [tab, setTab] = useState('home')
  return (
    <TabBar
      label="Sections"
      items={[
        { value: 'home', label: 'Home', icon: <Icon name="house" /> },
        { value: 'browse', label: 'Browse', icon: <Icon name="grid" /> },
        { value: 'profile', label: 'Profile', icon: <Icon name="person" /> },
        { value: 'search', label: 'Search', icon: <Icon name="search" /> },
      ]}
      value={tab}
      onChange={(value) => {
        setTab(value)
        say(value)
      }}
    />
  )
}

function Places() {
  const [place, setPlace] = useState('home')
  const row = (name: string, title?: string) => (
    <SidebarItem
      key={name}
      selected={place === name}
      onClick={() => setPlace(name)}
      title={title}
      ref={name === 'home' ? (node) => node?.setAttribute('data-ref', 'row') : undefined}
    >
      {name[0]!.toUpperCase() + name.slice(1)}
    </SidebarItem>
  )
  return (
    <Sidebar label="Places" className="side">
      <SidebarGroup label="Favourites">
        {row('home', 'Your home folder')}
        {row('documents')}
        {row('photos')}
      </SidebarGroup>
      <SidebarGroup label="Locations" collapsible>
        {row('desktop')}
        {row('downloads')}
      </SidebarGroup>
    </Sidebar>
  )
}

function Menus() {
  const [open, setOpen] = useState(false)
  return (
    <div className="column">
      <Button onClick={() => setOpen(true)}>Open menu</Button>
      {open && (
        <Menu label="Edit" className="menu" onClose={() => setOpen(false)}>
          <MenuItem onSelect={() => say('copy')}>Copy</MenuItem>
          <MenuItem onSelect={() => say('paste')} disabled>
            Paste
          </MenuItem>
          <MenuSeparator />
          <MenuItem onSelect={() => say('delete')}>Delete</MenuItem>
        </Menu>
      )}
    </div>
  )
}

function Panels() {
  const [sheet, setSheet] = useState(false)
  const [popover, setPopover] = useState(false)
  return (
    <div className="column">
      <Button onClick={() => setSheet(true)}>Open sheet</Button>
      <Button onClick={() => setPopover(true)}>Open popover</Button>
      <Button onClick={() => say('behind')}>Behind</Button>
      {sheet && (
        <Sheet
          label="Sheet"
          className="sheet"
          material={(query.get('sheet') as MaterialId | null) ?? undefined}
          onClose={() => {
            setSheet(false)
            say('sheet closed')
          }}
        >
          <h2>Sheet</h2>
          <p>A pane over the page.</p>
          <Button>Done</Button>
        </Sheet>
      )}
      {popover && (
        <Popover label="Popover" className="popover" onClose={() => setPopover(false)}>
          <p>A popover.</p>
        </Popover>
      )}
    </div>
  )
}

function Variants() {
  return (
    <div className="column">
      <div className="row">
        <Button variant="primary" onClick={() => say('primary')}>
          Save
        </Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="plain">Learn more</Button>
        <Button variant="destructive">Delete</Button>
        <Button variant="borderedProminent">Confirm</Button>
      </div>
      <div className="row">
        <Button size="small">Small</Button>
        <Button size="regular">Regular</Button>
        <Button size="large">Large</Button>
      </div>
      <div className="row">
        <Button loading onClick={() => say('loading')}>
          Saving
        </Button>
        <Button aria-pressed>Pinned</Button>
        <Button
          kind="toolbar"
          aria-label="Bold"
          aria-pressed
          className="mine"
          data-testid="bold"
          ref={(node) => node?.setAttribute('data-ref', 'button')}
        >
          <Icon name="star" />
        </Button>
      </div>
      <div className="narrow" data-testid="narrow">
        <Button data-testid="long">A label far too long to sit on one line in here</Button>
      </div>
    </div>
  )
}

function Inputs() {
  const title = useRef<HTMLInputElement>(null)
  const [read, setRead] = useState('')
  return (
    <div className="column">
      <TextField
        ref={title}
        aria-label="Title"
        placeholder="Untitled"
        autoFocus
        className="mine"
        onKeyDown={(event) => {
          if (event.key === 'Enter') say(`enter:${event.currentTarget.value}`)
        }}
      />
      <Button onClick={() => setRead(title.current!.value)}>Read</Button>
      <span data-testid="read">{read}</span>
      <TextArea
        role="field"
        aria-label="Message"
        placeholder="Message"
        className="composer"
        start={
          <Button kind="round" aria-label="Attach" onClick={() => say('attach')}>
            <Icon name="plus" />
          </Button>
        }
        end={
          <Button kind="round" aria-label="Send">
            <Icon name="share" />
          </Button>
        }
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
          event.preventDefault()
          say(`send:${event.currentTarget.value}`)
        }}
      />
    </div>
  )
}

function Choices() {
  const [model, setModel] = useState('fast')
  return (
    <div className="column">
      <Select
        aria-label="Model"
        className="mine"
        value={model}
        onChange={(event) => {
          setModel(event.target.value)
          say(`model:${event.target.value}`)
        }}
      >
        <option value="fast">Fast</option>
        <option value="deep">Deep</option>
        <option value="mini">Mini</option>
      </Select>
      <Select aria-label="Locked" className="locked" disabled defaultValue="a">
        <option value="a">Alpha</option>
      </Select>
      <Select aria-label="On glass" className="glassy" role="control" disabled defaultValue="a">
        <option value="a">Alpha</option>
      </Select>
    </div>
  )
}

function RichMenu() {
  const [open, setOpen] = useState(false)
  const [character, setCharacter] = useState('yuki')
  const choose = (name: string) => () => {
    setCharacter(name)
    say(`character:${name}`)
  }
  return (
    <div className="column">
      <Button onClick={() => setOpen(true)}>Characters</Button>
      {open && (
        <Menu label="Characters" className="menu" data-testid="rich" onClose={() => setOpen(false)}>
          <MenuGroup label="Characters">
            {[
              ['yuki', 'Yuki', 'Online'],
              ['alma', 'Alma', 'Away'],
            ].map(([id, name, status]) => (
              <MenuItem
                key={id}
                type="radio"
                checked={character === id}
                icon={<Icon name="person" />}
                detail={status}
                onSelect={choose(id!)}
              >
                {name}
              </MenuItem>
            ))}
          </MenuGroup>
          <MenuSeparator />
          <MenuGroup label="Actions">
            <MenuItem icon={<Icon name="plus" />} shortcut="⌘N" onSelect={() => say('new')}>
              New character
            </MenuItem>
            <MenuItem disabled onSelect={() => say('deploy')}>
              Deploy
            </MenuItem>
            <MenuItem onSelect={() => say('about')}>About</MenuItem>
          </MenuGroup>
        </Menu>
      )}
    </div>
  )
}

const commands = [
  ...Array.from({ length: 4 }, (_, k) => ({
    id: `message-${k}`,
    label: `Message ${k}`,
    detail: 'Yesterday',
    group: 'Messages',
    icon: <Icon name="mail" />,
    shortcut: '↩',
  })),
  ...Array.from({ length: 16 }, (_, k) => ({
    id: `command-${k}`,
    label: `Command ${k}`,
    detail: 'Command',
    group: 'Commands',
    icon: <Icon name="gear" />,
    shortcut: '↩',
  })),
]
function Commands() {
  const [text, setText] = useState('')
  return (
    <Palette
      modal
      label="Commands"
      placeholder="Search"
      query={text}
      onQuery={setText}
      results={commands.filter((command) =>
        command.label.toLowerCase().includes(text.toLowerCase()),
      )}
      empty="No results"
      onSelect={(id, event) => say(`run:${id}${event.metaKey || event.ctrlKey ? ':staged' : ''}`)}
      onClose={() => say('closed')}
      className="palette commands"
    />
  )
}

/*
 * A page of a window as Yuki Desktop draws one (tests/desktop.spec.ts): red and green, rows of text
 * and white cards, for what opens over it to hide.
 */
function Busy() {
  return (
    <div className="busy" aria-hidden="true">
      {Array.from({ length: 28 }, (_, k) => (
        <p key={k} className={k % 7 === 3 ? 'busy-card' : undefined}>
          Which details should I use? Desktop reference work {k + 1}
        </p>
      ))}
    </div>
  )
}

/** A switcher's menu of characters: an avatar, a name and its state on each (case rolemenu). */
function RoleMenu() {
  const [open, setOpen] = useState(false)
  const [character, setCharacter] = useState('first')
  const many = Number(query.get('many') ?? 0)
  return (
    <div className="column">
      <Button className="switcher" onClick={() => setOpen(!open)}>
        Characters
      </Button>
      {open && (
        <Menu label="Characters" data-testid="roles" onClose={() => setOpen(false)}>
          {[
            ['first', '初始角色', '3 項工作等你回覆'],
            ['alma', 'Alma', 'Away'],
          ].map(([id, name, state]) => (
            <MenuItem
              key={id}
              type="radio"
              checked={character === id}
              icon={
                <span className="avatar" style={{ width: 32, height: 32 }}>
                  {name![0]}
                </span>
              }
              detail={state}
              onSelect={() => {
                setCharacter(id!)
                say(`character:${id}`)
              }}
            >
              {name}
            </MenuItem>
          ))}
          <MenuSeparator />
          <MenuItem onSelect={() => say('add')}>Connect another Yuki</MenuItem>
          {Array.from({ length: many }, (_, k) => (
            <MenuItem key={k} onSelect={() => say(`item:${k + 1}`)}>
              Item {k + 1}
            </MenuItem>
          ))}
        </Menu>
      )}
    </div>
  )
}

/** A sheet asking to cancel, over a page of text (case cancel; closed=1 starts it closed). */
function Cancel() {
  const [open, setOpen] = useState(!query.has('closed'))
  return (
    <>
      <Busy />
      <Button onClick={() => setOpen(true)}>Cancel work</Button>
      {open && (
        <Sheet className="cancel" data-testid="sheet" onClose={() => setOpen(false)}>
          <SheetHeader heading="Cancel this work?" description="Desktop reference work" />
          <SheetBody>
            <p>This stops the work; the steps already done are not undone.</p>
          </SheetBody>
          <SheetFooter>
            <Button onClick={() => setOpen(false)}>Keep running</Button>
            <Button variant="destructive" onClick={() => setOpen(false)}>
              Cancel anyway
            </Button>
          </SheetFooter>
        </Sheet>
      )}
    </>
  )
}

const found: PaletteResult[] = [
  ...['Which details should I use?', 'Desktop reference reply', 'Fixture artifact'].map(
    (label, k) => ({ id: `message-${k}`, label, detail: 'Desktop chat', group: 'Messages' }),
  ),
  ...[1, 2, 3].map((k) => ({
    id: `work-${k}`,
    label: `Desktop reference work ${k}`,
    detail: 'Desktop chat',
    group: 'Work',
  })),
  { id: 'file', label: 'desktop-reference.txt', group: 'Files' },
  ...['Open chat', 'Open work', 'Open files'].map((label) => ({
    id: label,
    label,
    group: 'Commands',
  })),
]
// many=<n>: as many results more.
const more: PaletteResult[] = Array.from({ length: Number(query.get('many') ?? 0) }, (_, k) => ({
  id: `more-${k}`,
  label: `More ${k + 1}`,
  group: 'More',
}))
/*
 * A command palette over a page of text and cards (case search; closed=1 starts it closed, its
 * button opening it): Escape removes it; `prepend()` brings a result in above the others, as
 * results arriving late do; `drop(id)` takes one away, as a result that failed to open and is
 * gone is.
 */
function Search() {
  const [open, setOpen] = useState(!query.has('closed'))
  const [text, setText] = useState('')
  const [late, setLate] = useState<PaletteResult[]>([])
  const [gone, setGone] = useState<string[]>([])
  useLayoutEffect(() => {
    Object.assign(window, {
      prepend: () =>
        setLate((all) => [
          { id: `late-${all.length}`, label: `Arrived ${all.length + 1}`, group: 'Messages' },
          ...all,
        ]),
      drop: (id: string) => setGone((all) => [...all, id]),
    })
  }, [])
  return (
    <>
      <Busy />
      <Button onClick={() => setOpen(true)}>Search</Button>
      {open && (
        <Palette
          modal
          label="Search"
          placeholder="Search chats, work and files"
          query={text}
          onQuery={setText}
          results={[...late, ...found, ...more].filter(
            (result) =>
              !gone.includes(result.id) &&
              String(result.label).toLowerCase().includes(text.toLowerCase()),
          )}
          onSelect={(id) => say(`run:${id}`)}
          onClose={() => {
            setOpen(false)
            say('closed')
          }}
          className="palette search"
        />
      )}
    </>
  )
}

/*
 * Buttons with no glass of their own (case borderless): a message's actions shown on hover over a
 * frost, alone on the page and on a card; and a toolbar's lone button in its own capsule.
 */
function Borderless() {
  return (
    <div className="column">
      {[1, 2].map((k) => (
        <article key={k} className="message" data-testid={`message-${k}`}>
          <p>A message with actions {k}</p>
          <div className="actions" data-testid={`actions-${k}`}>
            <Button kind="toolbar" variant="borderless" aria-label={`Copy ${k}`}>
              <Icon name="doc" />
            </Button>
            <Button kind="toolbar" variant="borderless" aria-label={`Reply ${k}`}>
              <Icon name="back" />
            </Button>
          </div>
        </article>
      ))}
      <Button kind="round" variant="borderless" aria-label="Alone">
        <Icon name="plus" />
      </Button>
      <Card>
        <Button kind="round" variant="borderless" aria-label="On a card">
          <Icon name="star" />
        </Button>
      </Card>
      <ButtonGroup label="Lone" className="lone">
        <Button kind="toolbar" variant="plain" aria-label="Sidebar">
          <Icon name="grid" />
        </Button>
      </ButtonGroup>
    </div>
  )
}

/** Fields whose frames take what a label takes (case frame), and a group of settings in danger. */
function Frames() {
  return (
    <div className="column">
      <TextArea
        aria-label="Draft"
        frame={{
          'data-testid': 'area-frame',
          ref: (node) => node?.setAttribute('data-ref', 'area-frame'),
        }}
      />
      <TextField
        aria-label="Name"
        frame={{
          'data-testid': 'field-frame',
          ref: (node) => node?.setAttribute('data-ref', 'field-frame'),
        }}
      />
      <SettingsGroup heading="Account" data-testid="calm">
        <SettingsRow label="Name">
          <TextField aria-label="Account name" />
        </SettingsRow>
      </SettingsGroup>
      <Button aria-busy="true">Busy by its host</Button>
      <SettingsGroup heading="Log out" danger data-testid="danger">
        <SettingsRow label="Log out of this device">
          <Button variant="destructive">Log out</Button>
        </SettingsRow>
      </SettingsGroup>
    </div>
  )
}

/** Round glass buttons of one size, as many as `count` (case plains): `setCount(n)` changes it. */
function Plains() {
  const [count, setCount] = useState(Number(query.get('count') ?? 12))
  useLayoutEffect(() => {
    Object.assign(window, { setCount })
  }, [])
  return (
    <div className="look-row">
      {Array.from({ length: count }, (_, k) => (
        <Button key={k} kind="round" aria-label={`Copy ${k + 1}`}>
          <Icon name="doc" />
        </Button>
      ))}
    </div>
  )
}

function Utilities() {
  const [open, setOpen] = useState(false)
  return (
    <div className="home">
      <Folder
        label="Utilities"
        open={open}
        onOpenChange={setOpen}
        preview={['calendar', 'timer', 'camera', 'mail'].map((name) => (
          <span key={name} className="mini" />
        ))}
      >
        {['Calendar', 'Clock', 'Camera', 'Mail'].map((name) => (
          <span key={name} className="app">
            {name}
          </span>
        ))}
      </Folder>
    </div>
  )
}

function Centre() {
  const [wifi, setWifi] = useState(false)
  const [focus, setFocus] = useState(false)
  const [brightness, setBrightness] = useState(0.5)
  return (
    <div className="centre">
      <ControlModule data-testid="module" className="module">
        Now Playing
      </ControlModule>
      <ControlButton label="Wi-Fi" on={wifi} onChange={setWifi}>
        <Icon name="wifi" size={24} />
      </ControlButton>
      <ControlButton kind="capsule" label="Focus" on={focus} onChange={setFocus}>
        <Icon name="moon" /> Focus
      </ControlButton>
      <ControlSlider label="Brightness" value={brightness} onChange={setBrightness}>
        <Icon name="sun" />
      </ControlSlider>
    </div>
  )
}

function Scrims() {
  const [open, setOpen] = useState(!query.has('closed'))
  return (
    <div className="column">
      <Button onClick={() => setOpen(true)}>Open scrims</Button>
      <Button onClick={() => setOpen(false)}>Close scrims</Button>
      <div className="grid">
        {(
          ['scrim.notifications', 'scrim.controls', 'scrim.folder', 'scrim.wallpaper'] as const
        ).map((role) => (
          <Scrim key={role} role={role} open={open} className="tile scrim" data-testid={role} />
        ))}
      </div>
    </div>
  )
}

const apps = ['Calendar', 'Calculator', 'Camera', 'Contacts', 'Clock']
function Spotlight() {
  const [text, setText] = useState('')
  return (
    <Palette
      label="Spotlight"
      placeholder="Spotlight Search"
      query={text}
      onQuery={(value) => {
        setText(value)
        say(`query:${value}`)
      }}
      results={apps
        .filter((app) => app.toLowerCase().includes(text.toLowerCase()))
        .map((app) => ({ id: app.toLowerCase(), label: app, detail: 'Application' }))}
      onSelect={(id) => say(`open:${id}`)}
      className="palette"
    />
  )
}

// A menu opened from a button in a clipping card of glass (a backdrop root), anchored to it.
function Anchored() {
  const [open, setOpen] = useState(false)
  return (
    <div className="column">
      <Card className="clip" data-testid="clip">
        <Button
          className="trigger"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((shown) => !shown)}
        >
          Switcher
        </Button>
        {open && (
          <Menu
            label="Switcher"
            className="anchored"
            material={(query.get('menu') as MaterialId | null) ?? undefined}
            onClose={() => {
              setOpen(false)
              say('closed')
            }}
          >
            {['Yuki', 'Alma', 'Kami', 'Mori', 'Sora'].map((name) => (
              <MenuItem key={name} onSelect={() => say(`chose:${name}`)}>
                {name}
              </MenuItem>
            ))}
          </Menu>
        )}
      </Card>
      <Button>After</Button>
    </div>
  )
}

// Hundreds of results, as a long conversation's palette has.
const many = [
  ...Array.from({ length: 500 }, (_, k) => ({
    id: `message-${k}`,
    label: `Message ${k}`,
    detail: `${k % 28} days ago`,
    group: 'Messages',
    icon: <Icon name="mail" />,
    shortcut: '↩',
  })),
  ...Array.from({ length: 100 }, (_, k) => ({
    id: `command-${k}`,
    label: `Command ${k}`,
    detail: 'Command',
    group: 'Commands',
    icon: <Icon name="gear" />,
    shortcut: '↩',
  })),
]
function Many() {
  const [text, setText] = useState('')
  const busy = query.has('busy')
  return (
    <Palette
      modal
      label="Search"
      placeholder="Search"
      query={text}
      onQuery={setText}
      results={many.filter((result) => result.label.toLowerCase().includes(text.toLowerCase()))}
      onSelect={(id) => say(`run:${id}`)}
      onClose={() => say('closed')}
      className="palette commands"
      data-testid="many"
      ref={(node) => node?.setAttribute('data-ref', node.tagName)}
      input={{
        readOnly: busy,
        'aria-describedby': 'scope',
        ref: (node) => node?.setAttribute('data-ref', 'input'),
        onKeyDown: (event) => {
          // The host's keys come first: one it takes is not the palette's.
          if (event.key === 'ArrowDown' && event.altKey) event.preventDefault()
        },
      }}
    >
      <p id="scope">Only what is loaded</p>
    </Palette>
  )
}

// A sheet laid out in its header, body and footer.
function Regions() {
  const [open, setOpen] = useState(false)
  const ios = platform === 'ios'
  return (
    <div className="column">
      <Button onClick={() => setOpen(true)}>Rename</Button>
      {open && (
        <Sheet className="regions" onClose={() => setOpen(false)}>
          <SheetHeader
            heading="Rename character"
            description="The new name shows everywhere it is used."
            className="mine"
            data-testid="header"
            ref={(node) => node?.setAttribute('data-ref', 'header')}
            start={
              ios && (
                <Button kind="round" aria-label="Cancel" onClick={() => setOpen(false)}>
                  <Icon name="close" />
                </Button>
              )
            }
            end={
              ios && (
                <Button kind="round" aria-label="Done" onClick={() => setOpen(false)}>
                  <Icon name="share" />
                </Button>
              )
            }
          />
          <SheetBody data-testid="body" ref={(node) => node?.setAttribute('data-ref', 'body')}>
            <TextField aria-label="Name" defaultValue="Yuki" />
            {Array.from({ length: query.has('long') ? 30 : 1 }, (_, k) => (
              <p key={k}>Paragraph {k + 1} of what the sheet says.</p>
            ))}
          </SheetBody>
          <SheetFooter
            data-testid="footer"
            ref={(node) => node?.setAttribute('data-ref', 'footer')}
          >
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={() => say('saved')}>
              Save
            </Button>
          </SheetFooter>
        </Sheet>
      )}
    </div>
  )
}

// A window's sidebar: it collapses, floats over the content when narrow, and is resized.
function Shell() {
  const [open, setOpen] = useState(!query.has('closed'))
  const [width, setWidth] = useState(240)
  const overlay = query.has('overlay')
  const [place, setPlace] = useState('home')
  const id = useId()
  useLayoutEffect(() => {
    Object.assign(window, { closeSidebar: () => setOpen(false) })
  }, [])
  return (
    <div className="shell">
      {query.has('busy') && <Busy />}
      <Sidebar
        id={id}
        label="Places"
        className="side"
        style={{ width }}
        open={open}
        overlay={overlay}
        onOpenChange={(next) => {
          setOpen(next)
          say(`open:${next}`)
        }}
        data-testid="sidebar"
        ref={(node) => node?.setAttribute('data-ref', 'sidebar')}
      >
        {['home', 'documents', 'photos'].map((name) => (
          <SidebarItem
            key={name}
            selected={place === name}
            onClick={() => {
              setPlace(name)
              say(`place:${name}`)
            }}
          >
            {name[0]!.toUpperCase() + name.slice(1)}
          </SidebarItem>
        ))}
      </Sidebar>
      {open && !overlay && (
        <Splitter
          aria-label="Resize sidebar"
          value={width}
          min={180}
          max={320}
          onChange={(value) => {
            setWidth(value)
            say(`width:${value}`)
          }}
          onReset={() => {
            setWidth(240)
            say('reset')
          }}
          className="mine"
          data-testid="splitter"
          ref={(node) => node?.setAttribute('data-ref', 'splitter')}
        />
      )}
      <main className="content" data-testid="content">
        <Button>Elsewhere</Button>
        <Button
          aria-label="Sidebar"
          aria-controls={id}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          Sidebar
        </Button>
      </main>
    </div>
  )
}

// What a settings page is made of.
function Forms() {
  const [login, setLogin] = useState(true)
  const [models, setModels] = useState(['fast'])
  return (
    <div className="column wide">
      <SettingsGroup heading="General" description="How the app starts." data-testid="group">
        <SettingsRow label="Launch at login" description="Opens when you sign in.">
          <Toggle label="Launch at login" checked={login} onChange={setLogin} />
        </SettingsRow>
        <SettingsRow
          label="Models"
          description="The ones offered."
          data-testid="row"
          ref={(node) => node?.setAttribute('data-ref', 'row')}
        >
          {['fast', 'deep'].map((model) => (
            <Checkbox
              key={model}
              checked={models.includes(model)}
              onChange={(event) => {
                const next = event.target.checked
                  ? [...models, model]
                  : models.filter((name) => name !== model)
                setModels(next)
                say(`models:${next.join(',')}`)
              }}
              className={model === 'fast' ? 'mine' : undefined}
              style={model === 'fast' ? { marginRight: 4 } : undefined}
              data-testid={model}
              ref={model === 'fast' ? (node) => node?.setAttribute('data-ref', 'check') : undefined}
            >
              {model[0]!.toUpperCase() + model.slice(1)}
            </Checkbox>
          ))}
        </SettingsRow>
      </SettingsGroup>
      <Checkbox disabled data-testid="off">
        Unavailable
      </Checkbox>
      <Disclosure
        summary="Advanced"
        className="mine"
        data-testid="advanced"
        ref={(node) => node?.setAttribute('data-ref', 'details')}
        onToggle={(event) => say(`advanced:${event.currentTarget.open}`)}
      >
        <p>Only what most people never change.</p>
      </Disclosure>
      <Banner
        icon={<Icon name="wifi" />}
        action={<Button size="small">Retry</Button>}
        style={{ '--banner-tone': 'rgb(200, 40, 40)' } as CSSProperties}
        data-testid="banner"
      >
        Offline: changes are kept until the connection is back.
      </Banner>
      <EmptyState
        heading="No files yet"
        icon={<Icon name="folder" size={40} />}
        action={<Button onClick={() => say('upload')}>Upload</Button>}
        data-testid="empty"
      >
        Files Yuki makes or receives appear here.
      </EmptyState>
    </div>
  )
}

/*
 * The controls whose Mac look was chosen from iOS's, the Mac's sidebar (tests/chosen.spec.ts),
 * and the buttons whose glass a fix changed: a segmented control, a switch on its own and one in a group of settings
 * (with a slider and a pop-up whose choice is the shorter, route=long the longer), a slider, a
 * sidebar with a row chosen under a group's heading, a destructive and a secondary button.
 */
function Chosen() {
  const [view, setView] = useState('week')
  const [on, setOn] = useState(query.get('on') === 'true')
  const [grouped, setGrouped] = useState(false)
  const [level, setLevel] = useState(40)
  const [blur, setBlur] = useState(20)
  const [place, setPlace] = useState('home')
  return (
    <div className="column">
      <Segmented
        label="View"
        kind="radio"
        items={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
        ]}
        value={view}
        onChange={setView}
      />
      <Toggle label="Switch" checked={on} onChange={setOn} />
      <SettingsGroup heading="General" data-testid="group">
        <SettingsRow label="Grouped">
          <Toggle label="Grouped switch" checked={grouped} onChange={setGrouped} />
        </SettingsRow>
        <SettingsRow label="Blur">
          <Slider label="Blur" value={blur} min={0} max={100} onChange={setBlur} />
        </SettingsRow>
        <SettingsRow label="Route">
          <Select aria-label="Route" defaultValue={query.get('route') ?? 'short'}>
            <option value="short">A</option>
            <option value="long">A much longer option name</option>
          </Select>
        </SettingsRow>
      </SettingsGroup>
      <Slider label="Level" value={level} min={0} max={100} onChange={setLevel} />
      <Sidebar label="Places" className="side">
        <SidebarGroup label="Library">
          {['home', 'photos'].map((name) => (
            <SidebarItem
              key={name}
              selected={place === name}
              onClick={() => setPlace(name)}
              icon={<Icon name={name === 'home' ? 'house' : 'photo'} />}
            >
              {name[0]!.toUpperCase() + name.slice(1)}
            </SidebarItem>
          ))}
        </SidebarGroup>
      </Sidebar>
      <div className="row">
        <Button variant="destructive">Delete</Button>
        <Button>Keep</Button>
      </div>
    </div>
  )
}

/*
 * Against the foot of a scroller with nothing to scroll (tests/held-scroll.spec.ts): a slider and a
 * switch (on), the switch against its end too; edge=segment: a segmented control, its last segment
 * chosen, against its end; edge=lens: a bare glass of `ios.lens` (attachGlass), and edge=group: a
 * glass group of one capsule, against its end. scroller=page: against the page's bottom right.
 */
function Edge() {
  const [on, setOn] = useState(true)
  const [level, setLevel] = useState(40)
  const [view, setView] = useState('month')
  const lens = useRef<HTMLDivElement>(null)
  const edge = query.get('edge')
  useLayoutEffect(() => {
    if (!lens.current) return
    const glass = meniscus.attachGlass(lens.current, { material: 'ios.lens' })
    return () => glass.dispose()
  }, [])
  return (
    <div
      className="edge"
      data-testid="scroller"
      data-page={query.get('scroller') === 'page'}
      data-edge={edge ?? undefined}
    >
      {edge === 'segment' ? (
        <Segmented
          label="View"
          items={[
            { value: 'day', label: 'Day' },
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
          ]}
          value={view}
          onChange={setView}
        />
      ) : edge === 'lens' ? (
        <div ref={lens} className="edge-lens" data-testid="lens" />
      ) : edge === 'group' ? (
        <GlassGroup spacing={40} material="macos.dock" className="edge-group" data-testid="group">
          <div data-glass-shape className="edge-lens" />
        </GlassGroup>
      ) : (
        <>
          <Slider label="Level" value={level} min={0} max={100} onChange={setLevel} />
          <Toggle label="Switch" checked={on} onChange={setOn} />
        </>
      )}
    </div>
  )
}

/*
 * A segmented control in a line of text and in a row lined up by baseline, the text beside it the
 * size of its labels (tests/held-scroll.spec.ts).
 */
function Inline() {
  const [view, setView] = useState('week')
  const days = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
  ]
  return (
    <div className="column">
      <div className="inline" data-testid="line">
        Show <Segmented label="In line" items={days} value={view} onChange={setView} /> by
      </div>
      <div className="inline inline-row" data-testid="row">
        <span>Show</span>
        <Segmented label="In row" items={days} value={view} onChange={setView} />
      </div>
    </div>
  )
}

/*
 * Every control together, in each of its states, as a host's window lays them out: the look of
 * the whole set over the picture (tests/look.spec.ts).
 */
function Look() {
  const [on, setOn] = useState(true)
  const [view, setView] = useState('week')
  const [level, setLevel] = useState(60)
  const [copies, setCopies] = useState(3)
  const days = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ]
  return (
    <div className="look">
      <div className="look-row" data-testid="variants">
        <Button variant="primary">Save</Button>
        <Button>Cancel</Button>
        <Button variant="plain">Learn more</Button>
        <Button variant="destructive">Delete</Button>
      </div>
      <div className="look-row" data-testid="disabled">
        <Button variant="primary" disabled>
          Save off
        </Button>
        <Button disabled>Cancel off</Button>
        <Button variant="plain" disabled>
          Learn off
        </Button>
        <Button variant="destructive" disabled>
          Delete off
        </Button>
      </div>
      <div className="look-row" data-testid="sizes">
        <Button size="small">小</Button>
        <Button>一般</Button>
        <Button size="large">大</Button>
        <Button size="small" variant="plain">
          Small
        </Button>
        <Button size="large" variant="primary">
          Large
        </Button>
      </div>
      <div className="look-row" data-testid="line">
        <Button>Apply</Button>
        <Select aria-label="Mode" defaultValue="auto">
          <option value="auto">Automatic</option>
        </Select>
        <TextField aria-label="Name" defaultValue="Yuki" />
        <Stepper label="Copies" value={copies} min={0} max={3} onChange={setCopies} />
      </div>
      <div className="look-row" data-testid="fields">
        <TextField aria-label="Address" placeholder="Address" />
        <TextField aria-label="Locked" defaultValue="Locked" disabled />
        <SearchField aria-label="Find" placeholder="Find" />
        <Select aria-label="Locked mode" disabled defaultValue="a">
          <option value="a">Off</option>
        </Select>
      </div>
      <div className="look-row" data-testid="toolbar">
        <ButtonGroup label="History">
          <Button kind="toolbar" aria-label="Back">
            <Icon name="back" />
          </Button>
          <Button kind="toolbar" aria-label="Forward" disabled>
            <Icon name="forward" />
          </Button>
        </ButtonGroup>
        <Button kind="toolbar" aria-label="Share">
          <Icon name="share" />
        </Button>
        <Button kind="round" variant="plain" aria-label="Add">
          <Icon name="plus" />
        </Button>
        <Button kind="round" aria-label="Star" disabled>
          <Icon name="star" />
        </Button>
      </div>
      <div className="look-row" data-testid="checks">
        <Checkbox defaultChecked>Checked</Checkbox>
        <Checkbox>Unchecked</Checkbox>
        <Checkbox disabled>Unavailable</Checkbox>
        <Checkbox disabled defaultChecked>
          Kept
        </Checkbox>
      </div>
      <div className="look-row" data-testid="toggles">
        <Toggle label="Off" checked={false} onChange={() => {}} />
        <Toggle label="On" checked={on} onChange={setOn} />
        <Toggle label="Off locked" checked={false} onChange={() => {}} disabled />
        <Toggle label="On locked" checked onChange={() => {}} disabled />
      </div>
      <div className="look-row" data-testid="segments">
        <Segmented label="Range" items={days} value={view} onChange={setView} />
        <Segmented label="Locked range" items={days} value="day" onChange={() => {}} disabled />
      </div>
      <div className="look-row" data-testid="sliders">
        <Slider label="Level" value={level} min={0} max={100} onChange={setLevel} />
        <Slider label="Locked level" value={30} min={0} max={100} onChange={() => {}} disabled />
      </div>
      <SettingsGroup heading="Notifications" data-testid="settings">
        <SettingsRow label="Alerts" description="When a reply arrives.">
          <Toggle label="Alerts" checked={on} onChange={setOn} />
        </SettingsRow>
        <SettingsRow label="Sound">
          <Select aria-label="Sound" defaultValue="default">
            <option value="default">Default</option>
          </Select>
        </SettingsRow>
        <SettingsRow label="Server">
          <TextField aria-label="Server" defaultValue="localhost" />
        </SettingsRow>
      </SettingsGroup>
      <TextArea
        role="field"
        size="large"
        aria-label="Prompt"
        placeholder="Say something to Yuki"
        className="look-composer"
        start={
          <>
            <Button kind="round" variant="plain" aria-label="Attach">
              <Icon name="plus" />
            </Button>
            <Button kind="round" variant="plain" aria-label="Record" disabled>
              <Icon name="bell" />
            </Button>
          </>
        }
        end={
          <Button kind="round" variant="primary" aria-label="Send">
            <Icon name="share" />
          </Button>
        }
      />
      <TextArea aria-label="Notes" placeholder="Notes" />
      <div className="look-row">
        <Disclosure summary="Advanced" open>
          <p>Only what most people never change.</p>
        </Disclosure>
        <Tooltip text="Share this page">
          <Button>Hint</Button>
        </Tooltip>
      </div>
      <Banner icon={<Icon name="wifi" />} action={<Button size="small">Retry</Button>}>
        Offline: changes are kept until the connection is back.
      </Banner>
    </div>
  )
}

const cases: Record<string, () => ReactNode> = {
  look: () => <Look />,
  chosen: () => <Chosen />,
  edge: () => <Edge />,
  inline: () => <Inline />,
  roles: () => (
    <div className="grid">
      {(Object.keys(roles) as Role[]).map((role) => (
        <figure key={role}>
          <Glass role={role} className="tile" data-testid={role} />
          <figcaption>{role}</figcaption>
        </figure>
      ))}
    </div>
  ),
  override: () => (
    <div className="grid">
      <Glass role="card" material="ios.pill" className="tile" data-testid="named" />
      <Glass
        role="card"
        material={{ ...materials['ios.platter'], blur: 6 }}
        className="tile"
        data-testid="object"
      />
    </div>
  ),
  as: () => (
    <Glass
      as="nav"
      role="sidebar"
      ariaRole="navigation"
      aria-label="Places"
      id="places"
      className="tile"
    >
      Places
    </Glass>
  ),
  controls: () => <Controls />,
  buttons: () => (
    <div className="column">
      <div className="row">
        <Button kind="round" aria-label="Add" onClick={() => say('add')}>
          <Icon name="plus" />
        </Button>
        <Button kind="round" role="control.round" aria-label="Torch" onClick={() => say('torch')}>
          <Icon name="torch" />
        </Button>
        <Button onClick={() => say('capsule')}>Capsule</Button>
      </div>
      <div className="row">
        <Button aria-pressed onClick={() => say('selected')}>
          Selected
        </Button>
        <Button disabled onClick={() => say('disabled')}>
          Disabled
        </Button>
        <Button kind="toolbar" aria-label="Share" aria-pressed>
          <Icon name="share" />
        </Button>
      </div>
      <ButtonGroup label="Navigation">
        <Button kind="toolbar" aria-label="Back" onClick={() => say('back')}>
          <Icon name="back" />
        </Button>
        <Button kind="toolbar" aria-label="Forward" aria-pressed>
          <Icon name="forward" />
        </Button>
      </ButtonGroup>
    </div>
  ),
  toolbar: () => (
    <Toolbar label="Editing">
      <ButtonGroup label="History">
        <Button kind="toolbar" aria-label="Back">
          <Icon name="back" />
        </Button>
        <Button kind="toolbar" aria-label="Forward" disabled>
          <Icon name="forward" />
        </Button>
      </ButtonGroup>
      <Button kind="toolbar" aria-label="Share">
        <Icon name="share" />
      </Button>
      <Button kind="toolbar" aria-label="Star">
        <Icon name="star" />
      </Button>
    </Toolbar>
  ),
  stepper: () => <Stepping />,
  fields: () => <Fields />,
  tabbar: () => <Tabs />,
  sidebar: () => <Places />,
  menu: () => <Menus />,
  palette: () => <Spotlight />,
  cards: () => (
    <div className="column">
      <Card data-testid="card" className="tile" />
      <Card role="card.flat" data-testid="flat" className="tile" />
      <Notification
        title="Messages from Ada"
        time="now"
        body="The glass arrived"
        icon={<Icon name="mail" />}
      />
    </div>
  ),
  notifications: () => (
    <NotificationList label="Notification Center" onClear={() => say('cleared')} className="nc">
      {['Mail', 'Messages', 'Calendar', 'Photos', 'Music', 'Weather'].flatMap((app, index) =>
        [0, 1].map((round) => (
          <Notification
            key={`${app}-${round}`}
            title={app}
            time={`${index * 2 + round + 1}m ago`}
            body={`Update ${round + 1} from ${app}`}
            icon={<Icon name="bell" />}
          />
        )),
      )}
    </NotificationList>
  ),
  panels: () => <Panels />,
  variants: () => <Variants />,
  inputs: () => <Inputs />,
  select: () => <Choices />,
  richmenu: () => <RichMenu />,
  commands: () => <Commands />,
  anchored: () => <Anchored />,
  many: () => <Many />,
  regions: () => <Regions />,
  shell: () => <Shell />,
  forms: () => <Forms />,
  rolemenu: () => <RoleMenu />,
  cancel: () => <Cancel />,
  search: () => <Search />,
  borderless: () => <Borderless />,
  frame: () => <Frames />,
  plains: () => <Plains />,
  dock: () => (
    <Dock label="Dock" className="dock">
      {(['mail', 'music', 'calendar', 'photo'] as const).map((name) => (
        <button
          key={name}
          type="button"
          className="app"
          aria-label={{ mail: 'Mail', music: 'Music', calendar: 'Calendar', photo: 'Photos' }[name]}
        >
          <Icon name={name} size={28} />
        </button>
      ))}
    </Dock>
  ),
  folder: () => <Utilities />,
  controlcenter: () => <Centre />,
  locksheet: () => (
    <LockSheet label="Lock screen" className="lock" onUnlock={() => say('unlocked')}>
      <p className="clock">9:41</p>
    </LockSheet>
  ),
  scrims: () => <Scrims />,
  pills: () => (
    <div className="column">
      <Pill data-testid="pill" className="pill">
        Search
      </Pill>
      <PageDots count={4} current={1} label="Page 2 of 4" />
      <Tooltip text="Share this page">
        <Button kind="round" aria-label="Share">
          <Icon name="share" />
        </Button>
      </Tooltip>
      <Tooltip text="A longer description that runs well past one line, as a help tag does when it explains a setting.">
        <Button kind="round" aria-label="Help">
          ?
        </Button>
      </Tooltip>
    </div>
  ),
}

const content = (
  <>
    {cases[query.get('case') ?? 'roles']!()}
    <output data-testid="log" />
  </>
)
createRoot(document.getElementById('root')!).render(
  platform ? <GlassPlatform value={platform}>{content}</GlassPlatform> : content,
)
