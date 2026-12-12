# meniscus-glass

<img src="docs/media/hero.webp" alt="展示页：左边 iPhone 主屏，右边 Mac 桌面，Dock、Spotlight、控制中心、通知、菜单和设置都是这个包的玻璃组件，壁纸是页面自己画的渐变">

**照着 macOS 和 iOS 原生量出来的液态玻璃，做成 Web 组件：React + CSS + 一条 SVG 滤镜链，跑在 Chromium 和 Electron 里。**

_Liquid glass for the web, measured against Apple's own: React components over an SVG `backdrop-filter` chain, for Chromium and Electron. Lens at the rim, tone, rim light, dispersion and shadow are data; macOS and iOS looks, light and dark, springs and liquid entrances._

Meniscus（弯月面）是液体在容器边缘弯起的那道弧。这套玻璃最核心的就是边缘那一圈：它把内侧的画面压缩着镜像过来，再打上一道光。

## 亮点

- **边缘真的在折射。** 圆角矩形的距离场决定每个像素沿内法线往里取多深（`D(d) = 25.5·(e^(−d/4) − e^(−13/4))`），边上那条带子把内侧的内容压缩着镜像过来；圆角附近换用更圆的法线。按住的控件鼓成透镜，连盒子外面的内容都看得到。
- **色调、边光、色散、阴影都是数据。** 每种玻璃是一份 `Material`：模糊、透镜、色调曲线、色彩增益、边光表（每 15° 一行、按深度分列，浅色深色各一套）、色散、画在形状外面的描边和阴影。加一种玻璃是在表里加一项，不改引擎；色散这类贵的能力只有声明它的材质（比如 iOS 锁屏上拉）才付出开销。
- **样子是量出来的。** Dock、面板、菜单、Spotlight、控制中心、iOS 的锁屏、主屏、控制中心和 App 控件，各自的模糊、透镜、色调和边光都在已知背景上逐像素拟合；组件对着 SwiftUI 原生控件做并排实测（[下面](#和原生并排)）。
- **iOS 和 macOS 两套样式。** 组件只写角色（这块玻璃是干什么的），`<GlassPlatform value="ios" | "macos">` 决定取哪个平台的材质和尺寸。Mac 上的开关、分段、滑块取 iOS 的样子，按 Mac 的密度画：iOS 尺寸的 6/7、13pt 字、Mac 的强调色。
- **浅色、深色和系统设置。** 跟随 `data-theme`、系统的"清透 ↔ 着色"滑块、显示器色彩空间（非 sRGB 屏上把位移图反算回去，不让玻璃内容偏 2pt）；关闭透明度、没有 GPU 合成、强制颜色、增强对比、减少动态效果都有对应的画法。
- **会动。** SwiftUI 式弹簧（`duration` / `bounce`，可采样成 CSS `linear()`）、面板从按下的按钮里长出来又缩回去、气泡以液滴入场、几块玻璃靠近时连成一块（`GlassEffectContainer` 的对应物）。
- **开销算过。** 位移只算会弯的那一圈，面上原样；不画的边光不算；改尺寸不重画贴图（九宫格）；内容层只模糊一次（[性能](#性能)）。

## 和原生并排

系统自己的 SwiftUI 控件和这个包的组件，摆在同一份布局（`native/<platform>/layout.json`）上，背景是本项目生成的同一张图。截图由 [`scripts/native-ab/run.sh`](scripts/native-ab/run.sh) 取得（iOS 来自模拟器，Mac 来自一个 SwiftUI 小程序），只裁到控件所在的区域；测量结果和逐项差距在 [docs/native-ab/](docs/native-ab/)。

iOS 27.2 的玻璃面，左边原生、右边 meniscus-glass，上面浅色、下面深色：

<img src="docs/media/native-ios.webp" alt="iOS：左边 SwiftUI 原生的 Regular、Clear、胶囊、圆和连在一起的两个圆，右边 meniscus-glass 的同一组，浅色与深色">

按住时，开关、滑块和分段的拇指鼓成透镜（iOS 27.2，左原生、右 meniscus-glass）：

<img src="docs/media/native-ios-held.webp" alt="iOS：按住的开关、拖动中的滑块、按住的分段，左边原生，右边 meniscus-glass，浅色与深色">

macOS 27.0 的玻璃面和一组设置表单，每组上面是原生、下面是 meniscus-glass：

<img src="docs/media/native-macos.webp" alt="macOS：SwiftUI 原生的玻璃面和分组表单在上，meniscus-glass 在下，浅色与深色">

两块方形面板，Regular 用 `control` 角色，Clear 用 `control.clear`：前者的材质对着 SwiftUI 的 `.glassEffect()` 拟合，后者对着 `.glassEffect(.clear)`。差距不藏，还看得出来的一处是**深色的 Regular 方形面板比原生亮一些**：128 灰上 iOS 原生 119、这里 133，Mac 原生 125、这里 137。`control` 的色调是按胶囊和圆拟合的，原生的大块方形面板在深色里更暗，这个包还没有按尺寸区分。浅色的 Regular 差 5 级（iOS 198 对 193，Mac 200 对 195），Clear 在两种主题里都只差 0–1 级（iOS 154 对 153，Mac 155 对 155）。

Clear 不只颜色对得上：它几乎不模糊，边上把背景往中间弯，像一圈放大的透镜。按原生截图实测，面上保留的背景细节 iOS 原生 0.37、这里 0.36，Mac 原生 0.31、这里 0.33；边上往里 4pt 处显示的是再往里约 24pt 的背景，原生和这里相差不到 0.3pt。按住时的拇指透镜上下两沿都有阴影。开关上沿往里 8–12pt 处，iOS 原生浅色 19.6、深色 5。上方 iOS 按住对照图所用的版本（#12）分别为 21.9 和 7.4，更新折射和阴影后，[实测](docs/native-ab/ios.md)为 21.4 和 6.9。滑块下沿仍是 13 对 13。

另外，Mac 表单的开关是 iOS 的绿色样子，是有意取的（依据见 [docs/controls.md](docs/controls.md) 的"Mac 上取 iOS 样子的几项"）；Mac 的截图来自 1x 屏，所以比 iOS（3x 模拟器）粗。其余差距按严重程度排在 [docs/native-ab/macos.md](docs/native-ab/macos.md) 和 [ios.md](docs/native-ab/ios.md)。

_Apple、macOS、iOS 和 SwiftUI 是 Apple Inc. 的商标。本项目与 Apple 没有关联，也未经 Apple 认可。_

## 和普通 `backdrop-filter: blur()` 比

同一个页面、同一块玻璃、同样的模糊量。右边把这个包的透镜、色调和边光换成网页上常见的写法：`blur()` 之后 `saturate(1.8)`，再铺一层 22% 的白和一条半透明白边。

<img src="docs/media/compare-blur.webp" alt="左：meniscus-glass 的 Spotlight 和 Dock；右：同样大小的普通模糊加白底和白边">

看 Spotlight：左边的面按材质压成一层浅色，后面的彩色照片只透出一点色调，文字落在平稳的底上，边沿一圈亮边；右边的普通写法把后面的颜色饱和地透上来，文字压在花底上，边只是一条描线。

## 组件

同一份 JSX，分别放在 `<GlassPlatform value="macos">` 和 `value="ios"` 里：

<img src="docs/media/compare-platform.webp" alt="左：macOS 样式的按钮、弹出式按钮、文本框、搜索框、工具栏按钮、复选框、开关、分段、滑块和设置组；右：同一组件的 iOS 样式">

浅色和深色（展示页 `demo/gallery.html` 的 App 画面）：

<img src="docs/media/compare-theme.webp" alt="展示页沿对角线切开：左上浅色，右下深色">

| 类别         | 组件                                                                                                                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 按钮         | `Button`（`primary` / `secondary` / `plain` / `borderless` / `bordered` / `borderedProminent` / `destructive`，`small` / `regular` / `large`，`loading`）、`ButtonGroup`、`Toolbar`、`Dock` |
| 选择         | `Toggle`、`Segmented`、`Slider`、`TabBar`、`Stepper`、`Checkbox`、`Select`                                                                                                                  |
| 输入         | `TextField`、`SearchField`、`TextArea`、`Palette`（Spotlight 式命令面板）                                                                                                                   |
| 面板         | `Sheet`（`SheetHeader` / `SheetBody` / `SheetFooter`）、`Popover`、`Menu`（`MenuGroup` / `MenuItem` / `MenuSeparator`）、`usePanel`                                                         |
| 导航与布局   | `Sidebar`、`SidebarGroup`、`SidebarItem`、`Splitter`、`Disclosure`、`SettingsGroup`、`SettingsRow`                                                                                          |
| 表面         | `Glass`、`Card`、`Notification`、`NotificationList`、`Banner`、`EmptyState`、`Pill`、`PageDots`、`Tooltip`、`Scrim`                                                                         |
| iOS 系统界面 | `Folder`、`ControlModule`、`ControlButton`、`ControlSlider`、`LockSheet`                                                                                                                    |
| 玻璃组       | `GlassGroup`（不用 React 时 `attachGlassGroup`）                                                                                                                                            |

每个组件的默认角色、属性、尺寸和键盘操作见 [docs/api.md](docs/api.md#组件)。

## 动起来

|                                                                                                                                                            |                                                                                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <img src="docs/media/switch.webp" width="368" alt="iOS 开关：按住时拇指鼓成透镜，透出后面的斜纹，松手弹回"><br>开关：按住鼓成透镜，松手弹回（iOS）         | <img src="docs/media/slider.webp" width="368" alt="深色 iOS 滑块：按住拇指鼓成透镜，拖动时跟着走"><br>滑块：按住鼓成透镜，拖着走（iOS，深色）                                  |
| <img src="docs/media/segmented.webp" width="368" alt="Mac 密度的分段控件：按住选中块拖过去，透镜跟着滑"><br>分段：按住拖过去，透镜跟着滑（Mac 密度）       | <img src="docs/media/buttons.webp" width="368" alt="iOS 按钮依次被按下，连字放大并从按住的地方亮起；Saving 按钮在转圈"><br>按钮：按下放大、从按住处亮起；`loading` 转圈（iOS） |
| <img src="docs/media/menu.webp" width="368" alt="Mac 桌面上右键：菜单从指针处长出来，Escape 缩回"><br>菜单：从指针处长出来，关闭时缩回                     | <img src="docs/media/palette.webp" width="368" alt="Spotlight 式命令面板：清空后输入，结果跟着过滤，面板随结果数伸缩"><br>命令面板：边输边过滤，随结果伸缩                     |
| <img src="docs/media/sheet.webp" width="368" alt="iOS sheet 从按钮里长出、Escape 缩回，接着 popover 长出又收起"><br>Sheet 与 popover：从打开它的按钮里长出 | <img src="docs/media/folder.webp" width="368" alt="iPhone 主屏：点开文件夹，面板从图块里长出来，点外面缩回"><br>文件夹：面板从图块里长出来                                     |
| <img src="docs/media/drop.webp" width="368" alt="点发送，气泡从输入栏以液滴的样子落进消息列表"><br>气泡：以液滴入场，尾巴随速度拉长                        | <img src="docs/media/fusion.webp" width="368" alt="两块玻璃沿弹簧靠近，相对的两边鼓起后连成一块，再分开"><br>玻璃组：靠近时连成一块，再分开                                    |

## 彩色背景上看得清

开关的关闭轨道、滑块轨道、深色的分段选中块、侧栏的选中行和图标、玻璃上的破坏性红字，在强烈的颜色上仍要分得出来。`tests/legible.spec.ts` 在红、绿和灰 128 上逐项量对比度，下限取 iOS 原生自己的值（用 `scripts/native-ab` 在同样背景上量得），数值和依据见 [docs/controls.md](docs/controls.md#画面上的可读性)。

<img src="docs/media/compare-colour.webp" alt="同一组 Mac 控件放在红、绿（浅色）和红、蓝（深色）的纯色背景上">

## 安装

还没有发布到 npm，按 git 标签从 GitHub 安装（安装时会现场构建）：

```sh
npm install github:YuanYeYouTao/meniscus-glass#v0.2.3
```

或者在 `package.json` 里写 `"meniscus-glass": "github:YuanYeYouTao/meniscus-glass#v0.2.3"`。React 是可选的 peer 依赖（>= 18）；不用组件时只用 `meniscus-glass` 本身。

## 用法

```tsx
import 'meniscus-glass/glass.css'
import 'meniscus-glass/controls.css'
import { useState } from 'react'
import { installGlassFilters } from 'meniscus-glass'
import { Button, GlassPlatform, Segmented, Toggle } from 'meniscus-glass/react'

// 页面级的 seal 和 Dock 的两套色调滤镜；attachGlass 第一次被调用时也会自动安装
installGlassFilters()

export function Settings() {
  const [view, setView] = useState('albums')
  const [on, setOn] = useState(true)
  return (
    <GlassPlatform value="ios">
      <Segmented
        label="视图"
        items={[
          { value: 'albums', label: '专辑' },
          { value: 'songs', label: '歌曲' },
        ]}
        value={view}
        onChange={setView}
      />
      <Toggle label="随机播放" checked={on} onChange={setOn} />
      <Button variant="primary">完成</Button>
    </GlassPlatform>
  )
}
```

自己的元素也能挂玻璃，按角色或直接按材质：

```tsx
import { useGlass } from 'meniscus-glass/react'

function Sidebar() {
  const glass = useGlass<HTMLElement>({ role: 'sidebar' })
  return (
    <nav ref={glass.ref} data-glass style={{ backdropFilter: 'var(--glass-regular)' }}>
      …
    </nav>
  )
}
```

不用 React：

```ts
import { attachGlass, materials } from 'meniscus-glass'

const glass = attachGlass(element, { material: 'ios.platter' })
attachGlass(card, { material: { ...materials['ios.platter'], blur: 6 } })
glass.dispose()
```

完整的选项、材质表、角色、组件说明、环境属性和 Electron 主进程该传什么，见 [docs/api.md](docs/api.md)。

## 平台与浏览器

- **Chromium 和 Electron：完整效果。** 折射、色调和边光靠 `backdrop-filter: url(#svg)`，目前只有 Chromium 内核支持。
- **Safari 和 WKWebView（包括 macOS 上的 Tauri）：没有玻璃效果。** WebKit 对 `CSS.supports('backdrop-filter', 'url(#…)')` 回答支持，`attachGlass` 会照常挂上；但在 Playwright 的 WebKit 里实测，带 `url()` 的 `backdrop-filter` 整条不生效：面板只剩色调和边，后面的内容既不弯也不模糊。这个包不提供降级到普通模糊的画法。
- **Firefox：没有测过。**
- **色彩空间校正**需要知道显示器的色彩空间：Electron 能从主进程拿到（见 [docs/api.md](docs/api.md#环境)），普通网页拿不到，按 sRGB 处理。
- **宿主是 Windows、Linux 时**（根元素 `data-platform` 为 `win32`、`linux`，同 Electron 的 `process.platform`），侧栏不画玻璃：靠边的侧栏换成分隔线，浮起的是实色加阴影。
- **没有 GPU 合成时**（`data-gpu-compositing="false"`）不做弯曲，只保留模糊、色调和边光；**关闭透明度时**（`data-opaque="true"`）每块玻璃换成实色。

## 性能

- 贴图只画一块比圆角稍大的角，在滤镜里按九宫格拼：改尺寸不重画；同一材质同一尺寸共用一份。
- 位移只在贴图会弯的那一圈算，面上原样；贴图里没有边光的玻璃不算边光那一段。
- 内容层（气泡、卡片）不用 `backdrop-filter`：不动的背景只模糊一次（`frostPicture`），长列表和短列表开销一样。
- `tests/frames.spec.ts` 在无头 Chromium 的软件合成下量一块侧栏大小的玻璃（260 × 624，2x）在内容滚动时每帧的合成时间：只有模糊和色调 6.3ms；弯曲多出的那一圈在 arm64 上不到模糊和色调的四分之一，在 x86 Linux（CI）上是 55–65%。测试要求弯曲后的开销不超过只有模糊和色调的两倍（v0.2.1 是 2.7–3.9 倍）。细节见 [docs/design.md](docs/design.md) 第 2 节。
- 在玻璃文本框里打字、打开模态对话框，不会让宿主整页重算样式：页面多出 3000 个元素时，一次按键或打开多重算的元素不超过 100 个（`tests/desktop.spec.ts`）。

## 文档

- [docs/api.md](docs/api.md)：用法、选项、材质表、角色、组件、动效、环境、玻璃组和其他导出。
- [docs/design.md](docs/design.md)：滤镜链、透镜、边光、色彩空间、动效和形状融合的算法，以及每个常数的来历。
- [docs/controls.md](docs/controls.md)：iOS 和 macOS 的每种控件由哪些角色组成、各用哪种材质、五种状态下的样子。
- [docs/native-ab/](docs/native-ab/)：与原生控件的逐项实测对照。

## 开发

```sh
npm install
npm run demo     # http://127.0.0.1:4179/；展示页 /gallery.html，材质一览 /materials.html?scene=gallery
npm test         # Playwright：演示页、材质、组件和动效的 E2E，产物在 test-results/
npm run typecheck
npm run lint
```

`tests/materials.spec.ts` 在合成背景（纯灰、渐变、阶跃、色条）上量每种材质的色调、透镜、模糊、边光和色散，和实测的数字对照；组件的测试（`platform`、`components`、`surfaces`、`motion`）在 `demo/components.html` 上逐个检查组件取到的材质、键盘操作和动效的数字；`tests/gallery.spec.ts` 给展示页的每个画面、两种主题各截一张图。

改引擎时，原来的选项要逐字节不变：改之前 `GOLDEN=before npx playwright test golden` 记一份，改之后 `GOLDEN=after GOLDEN_AGAINST=before npx playwright test golden` 比对全部滤镜和截图。

README 里的图和动画（`docs/media/`）都由脚本从演示页生成，可以重跑：

```sh
scripts/readme-media/run.sh                      # 只重做本项目自己的渲染
scripts/native-ab/run.sh --platform macos /tmp/nab-macos
scripts/native-ab/run.sh --platform ios /tmp/nab-ios
scripts/readme-media/run.sh /tmp/nab-macos /tmp/nab-ios   # 连同和原生的并排图
```

需要 `uv`（编码用 Pillow）；和原生并排的部分另需 Xcode 与 iOS 模拟器、Mac 上给终端屏幕录制权限，见 `scripts/native-ab/run.sh` 的说明。原生截图只以裁到控件、与本项目渲染并排的形式进入 `docs/media/`。

## 许可证

[AGPL-3.0-only](LICENSE)

Apple、macOS、iOS 和 SwiftUI 是 Apple Inc. 的商标。本项目是独立实现，与 Apple 没有关联，也未经 Apple 认可。
