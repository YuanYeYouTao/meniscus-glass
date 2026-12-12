# /// script
# requires-python = ">=3.11"
# ///
"""
What the components must match of the platform's own controls: assertions on the native A/B's
measurements (measure.py), each a bound on native − web for the slots it names, in both themes
over the flat backdrop unless it says otherwise. Fails (exit 1) on any assertion not met.

    uv run scripts/native-ab/check.py <macos|ios> <results.json>

A platform marked `~` (`macos~`) is one whose look of that control was chosen away from its
own: the Mac's segmented control, switch, slider and sidebar take iOS's look and a clearer
glass (docs/controls.md, "Mac 上取 iOS 样子的几项"). There the assertion is read and reported
(AWAY), not held.

Lengths are in points (1 px on the Mac's capture, 3 on iOS's), colours ΔE2000 (`body.L` the
body's CIE L* alone), edges and shadows in levels of luminance, scrims in levels of the page's mean change,
`sharp` the share of the backdrop's detail a glass keeps (measure.py lensing()). The bounds sit above the
captures' noise floor (2 levels at most on the Mac, none on iOS): ΔE 3 is the least two captures of
one flat colour differ by after the Mac's colour conversion, so a body of glass, which also carries
its bend and the antialiased label's fringe, is held to 4 and an opaque one to 3.
"""

import json
import re
import sys
from pathlib import Path

platform, results = sys.argv[1], json.loads(open(sys.argv[2]).read())
layout = json.loads((Path(__file__).parents[2] / "native" / platform / "layout.json").read_text())
# Slots the web side draws nothing for (the Mac's mini and small buttons).
WEBLESS = {s["id"] for scene in layout["scenes"] for s in scene["slots"] if s["web"] is None}
SCALE = 3 if platform == "ios" else 1
LENGTHS = {"width", "height", "radius", "ink.height", "ink.width", "ink.left", "ink.baseline",
           "ink.stroke", "shadow.reach", "thumb.width", "thumb.height", "track.height"}

# (platforms, slot pattern, state (a pattern), metrics, bound, themes, backdrops, what it holds)
BOTH, LIGHT, DARK, FLAT, ALL = ("light", "dark"), ("light",), ("dark",), ("flat",), ("flat", "picture")
GLASS = r"button\.glass\.(regular|large|extraLarge|cjk|disabled\.\w+)|glass\.regular\.capsule"
BUTTON_GLASS = r"button\.glass\.(regular|large|extraLarge|cjk|disabled\.\w+)"
PROMINENT = r"button\.glassProminent\.(regular|large|extraLarge)"
GLASS_DARK = (r"button\.glass\.(large|extraLarge|cjk|disabled\.(large|extraLarge))"
              r"|glass\.regular\.capsule")
ASSERTIONS = [
    # A control's glass (a button's, a capsule's): as bright as the platform's, and edged as it is:
    # light, a dark line about 0.7pt wide with a bright one inside it; dark, a bright rim alone.
    ("macos ios", GLASS, "base", ["body.deltaE"], 4, BOTH, FLAT, "control glass: body"),
    ("macos ios", GLASS, "base", ["edge.top.outline", "edge.bottom.outline"], 20, LIGHT, FLAT,
     "control glass: the outermost row (the dark line)"),
    ("macos ios", GLASS, "base", ["edge.top.rim", "edge.bottom.rim"], 12, LIGHT, FLAT,
     "control glass: the rim inside it"),
    # Dark, the Mac's rounded rectangle (its regular size) has a dark pixel outside its sides that
    # reaches a row past its top and bottom, which shifts the rows read: its capsules alone.
    ("macos ios", GLASS_DARK, "base", ["edge.top.outline", "edge.bottom.outline", "edge.top.rim",
                                       "edge.bottom.rim"], 12, DARK, FLAT,
     "control glass, dark: the rim"),
    # Prominent: the accent, its label white; disabled, the plain glass's grey. The accent is the
    # platform's own (the Mac's (0, 122, 255) light and dark, iOS's (0, 136, 255) light and
    # (0, 145, 255) dark): bordered prominent draws it as it is, the prominent glass as its glass
    # shows it (below), so both are held to an opaque colour's 3. The Mac's glass draws the label
    # vibrant, (229, 255, 255) over its accent: white is held only where the platform draws it
    # white.
    ("macos ios", r"button\.(glass|bordered)Prominent\.(regular|large|extraLarge)", "base",
     ["body.deltaE"], 3, BOTH, FLAT, "prominent: accent body"),
    ("macos ios", r"button\.borderedProminent\.(regular|large|extraLarge)", "base",
     ["ink.colour"], 5, BOTH, FLAT, "prominent: white label"),
    ("ios", r"button\.glassProminent\.(regular|large)", "base", ["ink.colour"], 5, BOTH, FLAT,
     "prominent glass: white label"),
    ("macos ios", r"button\.glassProminent\.disabled\.\w+", "base", ["body.deltaE"], 4, BOTH,
     FLAT, "prominent, disabled: grey glass"),
    # Destructive: the plain glass, its label red (the label's colour is the one deviation: see
    # docs/controls.md).
    ("macos ios", r"button\.glass\.destructive\.\w+", "base", ["body.deltaE"], 4, BOTH, FLAT,
     "destructive: neutral glass"),
    # Plain: the label alone; bordered: a faint fill (the Mac's), or none that shows (iOS's); a
    # pop-up button: its label and chevrons, on the Mac on the bordered fill.
    ("macos ios", r"button\.plain\.\w+", "base", ["width", "height"], 1, BOTH, FLAT,
     "plain: label only"),
    ("macos ios", r"button\.bordered\.\w+", "base", ["width", "height"], 1, BOTH, FLAT,
     "bordered: size"),
    ("macos", r"button\.bordered\.\w+", "base", ["body.deltaE"], 3, BOTH, FLAT,
     "bordered: faint fill"),
    ("macos ios", r"picker\.menu", "base", ["width", "height"], 1, BOTH, FLAT, "menu picker: size"),
    ("macos", r"picker\.menu", "base", ["body.deltaE"], 3, BOTH, FLAT, "menu picker: fill"),
    # The Mac's buttons: a rounded rectangle at regular size (a 5.4 corner), a capsule from large
    # up; and the sizes. Dark, the regular one's box takes in the dark pixels just outside its
    # corners, a row past its top and bottom (a 26 by 8 box for a 24 by 5 shape): its width alone.
    ("macos", r"button\.(glass|glassProminent)\.(regular|large|extraLarge)", "base",
     ["width", "height", "radius"], 1, LIGHT, FLAT, "Mac button: size and corner"),
    ("macos", r"button\.(glass|glassProminent)\.(large|extraLarge)", "base",
     ["width", "height", "radius"], 1, DARK, FLAT, "Mac button, dark: size and corner"),
    ("macos", r"button\.(glass|glassProminent)\.regular", "base", ["width"], 1, DARK, FLAT,
     "Mac button, dark: width"),
    ("ios", r"button\.(glass|glassProminent)\.(regular|large)", "base", ["width", "height"], 1,
     BOTH, FLAT, "iOS button: size"),
    # Held on iOS: a button grows and brightens; a switch's thumb turns into a 59 by 39 lens (73
    # by 48 with the track and its shadow); a segmented control's into a 75 by 44.5 one (52 tall
    # with its shadow).
    ("ios", r"press\.button\.glass", "press.button.glass", ["width", "height"], 1, BOTH, FLAT,
     "iOS held button: grows"),
    ("ios", r"press\.button\.glass", "press.button.glass", ["body.deltaE"], 5, BOTH, FLAT,
     "iOS held button: brightens"),
    ("ios", r"press\.toggle\.switch", "press.toggle.switch", ["width", "height"], 1, BOTH, FLAT,
     "iOS held switch: lens"),
    ("ios", r"press\.segmented", "press.segmented", ["height"], 1, BOTH, FLAT,
     "iOS held segmented control: lens"),
    ("ios", r"toggle\.switch\.on", "base", ["ink.colour"], 5, BOTH, FLAT, "iOS switch: green"),
    # Held on the Mac nothing swells (AppKit's buttons, switch and segmented control keep their
    # size); a button darkens in the light and lightens in the dark, its label as it was. A
    # prominent one is held to 6, as at rest.
    ("macos", r"press\.button\.glass", "press.button.glass", ["width", "height"], 1, BOTH, FLAT,
     "Mac held button: keeps its size"),
    ("macos", r"press\.button\.glass", "press.button.glass", ["body.deltaE"], 4, BOTH, FLAT,
     "Mac held button: darker (light), lighter (dark)"),
    ("macos", r"press\.button\.glassProminent", "press.button.glassProminent", ["body.deltaE"], 6,
     BOTH, FLAT, "Mac held prominent button: darker (light), lighter (dark)"),
    ("macos~", r"press\.toggle\.switch", "press.toggle.switch", ["width", "height"], 1, BOTH, FLAT,
     "Mac held switch: keeps its size"),
    ("macos~", r"press\.segmented", "press.segmented", ["width", "height"], 1, BOTH, FLAT,
     "Mac held segmented control: keeps its size"),
    # A switch: the Mac's 54 by 24 (the box a row taller, its thumb's shadow), iOS's 63 by 28; on,
    # the Mac's the accent ([18, 124, 250] dark, the platform's accent as its track shows it).
    ("macos ios", r"toggle\.switch\.(on|off|disabled)|press\.toggle\.switch", "base",
     ["width", "height"], 1, BOTH, FLAT, "switch: size"),
    ("macos~", r"toggle\.switch\.on", "base", ["ink.colour"], 3, BOTH, FLAT, "Mac switch: accent"),
    # A segmented control at rest: the Mac's 180 by 24, three 60pt segments; iOS's track too faint
    # to read (2 or 3 levels off the grey), so its box is its labels' span (416 at 3x, three 55pt
    # segments) by its chip's 28.
    ("macos~ ios", r"picker\.segmented(\.disabled)?|press\.segmented", "base", ["width", "height"], 1,
     BOTH, FLAT, "segmented control: size"),
    # A sheet and an alert. The Mac's: opaque, the window behind lightened (light) or darkened
    # (dark); laid out as the Mac's are, which their size holds (a sheet's height, an alert's
    # 260 by 122). iOS's: 386 wide with a 43 corner, the page dimmed, a shadow; its confirmation
    # dialog (a popover in the middle) is the same glass with the same shadow over the page left
    # as it is.
    ("macos", r"sheet|alert", None, ["body.deltaE"], 3, BOTH, FLAT, "Mac sheet: opaque"),
    ("macos", r"sheet|alert", None, ["width", "height"], 1, BOTH, FLAT, "Mac sheet: size"),
    ("macos ios", r"sheet|alert|dialog", None, ["scrim"], 10, BOTH, ALL,
     "sheet: what lies behind"),
    ("ios", r"sheet|alert|dialog", None, ["width", "height"], 1, BOTH, FLAT, "iOS sheet: size"),
    ("ios", r"sheet|alert|dialog", None, ["body.deltaE"], 5, BOTH, FLAT, "iOS sheet: body"),
    ("ios", r"sheet|alert|dialog", None, ["shadow.depth"], 8, BOTH, FLAT, "iOS sheet: shadow"),
    # Menus: the Mac's 173 wide (NSMenu's columns: the text and the shortcut each as wide as its
    # widest), no dark hairline; iOS's 250 wide; each its glass's body. Dark over the flat grey
    # the Mac's menu lies within a few levels of it (123 over 128): its shape is not read there
    # (no radius; the body taken from its label). Its dark corner is not held (over the picture the
    # native corner reads 12 to 16 as what lies behind it changes); its dark body is held over the
    # picture, where it is read.
    ("macos ios", r"menu", "menu", ["width"], 1, BOTH, FLAT, "menu: width"),
    ("macos", r"menu", "menu", ["radius"], 1, LIGHT, FLAT, "Mac menu: corner"),
    ("macos", r"menu", "menu", ["body.deltaE"], 4, LIGHT, FLAT, "Mac menu: body"),
    ("macos", r"menu", "menu", ["body.deltaE"], 4, DARK, ("picture",), "Mac menu, dark: body"),
    ("ios", r"menu", "menu", ["body.deltaE"], 4, BOTH, FLAT, "iOS menu: body"),
    # A slider's track is seen end to end.
    ("macos ios", r"slider(\.disabled)?|press\.slider", "base", ["width"], 1, BOTH, FLAT,
     "slider: whole track"),
    # The Mac's stepper: its two arrows, up over down.
    ("macos", r"stepper", "base", ["width", "height"], 1, BOTH, FLAT, "Mac stepper: arrows"),
    # Text fields: the Mac's a 6pt corner on a light grey, 202 by 26 with the hairline outside it
    # for a field 200 wide, its search field a capsule of the same fill; iOS's 34 tall with a 4.4
    # corner, as wide as it is given. iOS's search field in a navigation bar: not glass, a capsule
    # of a fill seen only over the picture (over the grey only its magnifier and text are).
    ("macos", r"textfield\.(roundedBorder|automatic|cjk)|searchfield", "base", ["width", "height"],
     1, BOTH, FLAT, "Mac text field: size"),
    ("macos", r"textfield\.(roundedBorder|automatic)|searchfield", "base", ["radius"], 1, BOTH,
     FLAT, "Mac text field: corner"),
    ("macos", r"textfield\.(roundedBorder|automatic)|searchfield", "base", ["body.deltaE"], 3,
     BOTH, FLAT, "Mac text field: fill"),
    ("ios", r"textfield\.(roundedBorder|cjk)", "base", ["width", "height", "radius"], 1, BOTH,
     FLAT, "iOS text field: size"),
    ("ios", r"searchbar", "base", ["width", "height"], 1, BOTH, ALL, "iOS search bar: size"),
    ("ios", r"searchbar", "base", ["body.deltaE"], 3, BOTH, ALL, "iOS search bar: fill"),
    # The Mac's disclosure: a small chevron, what it holds indented under its label (33 in), its
    # line 20 below. Over the flat grey alone: white text over the picture's light parts is all
    # but unseen on both sides, and what is read of it there is fragments.
    ("macos", r"disclosure\.(open|closed)", "base", ["width", "height"], 1, BOTH, FLAT,
     "Mac disclosure: chevron and indent"),
    # A label starts where the platform's does (a text field beside it does not reach into it).
    ("macos ios", r"label\.cjk", "base", ["ink.left"], 1, BOTH, ALL, "label: where it starts"),
    # A group of settings: the Mac's a faint wash with no edge, its rows read where its header and
    # its labels lie (the wash is 4 levels off the grey, under the box's 5); iOS's inset grouped.
    # The Mac's box also holds the switch in it, the only measure of it there is (none is taken of
    # a control within a slot): its height the small switch's row (36; a regular switch makes it
    # 38), its width in the light how far the small thumb's shadow reaches past the track (3,
    # where it is still 2 levels under the wash; the dark wash, 4 over the grey, hides it).
    ("macos~ ios", r"form\.grouped", "base", ["width", "height"], 1, BOTH, FLAT, "form: size"),
    ("macos ios", r"form\.grouped", "base", ["body.deltaE"], 4, BOTH, FLAT, "form: fill"),
    # The Mac's sidebar: all but opaque in the light.
    ("macos~", r"sidebar", "base", ["body.deltaE"], 4, BOTH, FLAT, "Mac sidebar: fill"),
    # Its selected row: the accent, its label and icon white, the other rows' icons in the accent.
    # What the measure reads as a sidebar's ink (over 40 levels off its fill, away from its edges)
    # is mostly that row's fill: a faint fill reads as the labels' black or white instead (ΔE 40
    # and more). Dark, the platform's accent as it is (ΔE 0.4): held to 3. Light, the Mac's sidebar
    # draws its selection a little darker than the accent ((0, 106, 230) as read, against
    # (0, 118, 247)): held to 5.
    ("macos~", r"sidebar", "base", ["ink.colour"], 3, DARK, FLAT, "Mac sidebar: selected row"),
    ("macos~", r"sidebar", "base", ["ink.colour"], 5, LIGHT, FLAT,
     "Mac sidebar, light: selected row"),
    # The Mac's toolbar: 52 tall over a band of its own (235 light, 58 dark over grey 128), its
    # items merged into one capsule of glass on it beside the search field's (242 and 91 there).
    ("macos", r"toolbar\.group", "base", ["width", "height"], 1, BOTH, FLAT, "Mac toolbar: band"),
    ("macos", r"toolbar\.group", "base", ["body.deltaE"], 4, BOTH, FLAT,
     "Mac toolbar: band and glass"),
    # Text as thin as the platform's.
    ("macos ios", r"button\.glass\.(regular|large|cjk)|textfield\.roundedBorder|label\.cjk",
     "base", ["ink.stroke"], 0.15, BOTH, FLAT, "text: stroke"),
    # The details seen magnified (measure.py `sides`): along each side's normal, per channel, the
    # highlight just inside the edge (`hi`), the dark line at it (`line`), the colours parting
    # (`chroma`, `tint`: blue less red, less the face's) and the shadow outside it.
    #
    # Prominent glass: the accent lit along its edge, a few pixels a highlight (the Mac's top and
    # bottom: +24 light, +23 dark; iOS's +30 to +40), not a flat fill; and its dark line outside.
    ("macos ios", r"button\.glassProminent\.(regular|large|extraLarge)|press\.button\.glassProminent",
     "base", ["top.hi", "bottom.hi"], 6, BOTH, FLAT, "prominent glass: the highlight at its edge"),
    ("macos ios", r"button\.glassProminent\.(regular|large|extraLarge)|press\.button\.glassProminent",
     "base", ["top.line", "bottom.line"], 12, BOTH, FLAT, "prominent glass: the line at its edge"),
    # A held control's lens on iOS (a switch's, a segmented control's, a slider's thumb): a dark
    # line at its edge (−30 to −42 over grey 128) and no white highlight inside it (+17 to +28 where
    # the colours part); its colours part there (blue less red +6 to +12 on top and bottom, up to
    # 36 apart); a shadow below.
    ("ios", r"press\.(toggle\.switch|segmented|slider)", r"press\.toggle\.switch|press\.segmented|drag\.slider",
     ["top.hi", "bottom.hi"], 8, BOTH, FLAT, "iOS lens: no white rim"),
    ("ios", r"press\.(toggle\.switch|segmented|slider)", r"press\.toggle\.switch|press\.segmented|drag\.slider",
     ["top.line", "bottom.line"], 12, BOTH, FLAT, "iOS lens: the dark line at its edge"),
    ("ios", r"press\.(toggle\.switch|segmented)", r"press\.toggle\.switch|press\.segmented",
     ["top.chroma", "bottom.chroma"], 10, BOTH, FLAT, "iOS lens: its colours part at the edge"),
    ("ios", r"press\.(toggle\.switch|segmented)", r"press\.toggle\.switch|press\.segmented",
     ["top.tint", "bottom.tint"], 6, BOTH, FLAT, "iOS lens: which way they part"),
    ("ios", r"press\.(toggle\.switch|segmented|slider)", r"press\.toggle\.switch|press\.segmented|drag\.slider",
     ["bottom.shadow.depth"], 4, BOTH, FLAT, "iOS lens: the shadow below"),
    ("ios", r"press\.(toggle\.switch|segmented|slider)", r"press\.toggle\.switch|press\.segmented|drag\.slider",
     ["bottom.shadow.at"], 1.5, BOTH, FLAT, "iOS lens: where the shadow is deepest"),
    # Its shadow lies on its own face too, toward its top as toward its bottom (`face`: the lens 8
    # to 12pt in from its top and from its bottom against the backdrop): the web's once showed it
    # in its lower half alone (its face toward the top 9 to 11 levels lighter than this in the light,
    # 24 to 29 in the dark, over grey 128).
    ("ios", r"press\.(toggle\.switch|slider)", r"press\.toggle\.switch|drag\.slider",
     ["top.face", "bottom.face"], 5, BOTH, FLAT, "iOS lens: the shadow on its face, top and bottom"),
    # The Mac's held slider thumb: a lens with a dark line (−30 to −39) and no highlight.
    ("macos~", r"press\.slider", r"drag\.slider", ["top.hi", "bottom.hi"], 8, BOTH, FLAT,
     "Mac held thumb: no white rim"),
    ("macos~", r"press\.slider", r"drag\.slider", ["top.line", "bottom.line"], 12, BOTH, FLAT,
     "Mac held thumb: the dark line at its edge"),
    # A slider as the platform draws it: its thumb's size at rest (the Mac's 20 by 16, iOS's 37 by
    # 24; read 0.78 of the way down, clear of the track) and held (the Mac's 28 by 24, iOS's 58 by
    # 38), and its track left as it is while the thumb is held (no bulge, no glass along it).
    ("macos~ ios", r"slider(\.disabled)?|press\.slider", "base", ["thumb.width", "thumb.height"], 1,
     BOTH, FLAT, "slider: thumb at rest"),
    ("macos~ ios", r"press\.slider", r"drag\.slider", ["thumb.width", "thumb.height"], 1, BOTH, FLAT,
     "slider: thumb held"),
    ("macos ios", r"press\.slider", r"drag\.slider", ["track.height"], 1, BOTH, FLAT,
     "slider held: the track as it was"),
    ("macos ios", r"press\.slider", r"drag\.slider", ["track.deltaE"], 3, BOTH, FLAT,
     "slider held: the track's colour as it was"),
    # --- switch
    # At rest iOS's thumb casts no shadow on its track (the track's bottom rows under it read as
    # the track's own colour: native − web was 2 to 17 levels with a shadow); the Mac's casts a
    # soft one past the track, 3 to 4 levels deep just below and reaching 10 to 12pt.
    ("ios", r"toggle\.switch\.(on|off)", "base", ["edge.bottom.rim"], 4, BOTH, FLAT,
     "iOS switch: no shadow under its thumb"),
    # Off, its track over grey 128: the Mac's (117, 117, 117) light, (140, 140, 140) dark; iOS's
    # (108, 108, 110) light, (160, 160, 163) dark.
    ("macos~ ios", r"toggle\.switch\.off", "base", ["ink.colour"], 3, BOTH, FLAT,
     "switch: off, its track"),
    ("macos~", r"toggle\.switch\.(on|off|disabled)|press\.toggle\.switch", "base",
     ["shadow.depth"], 1, BOTH, FLAT, "Mac switch: its thumb's soft shadow, how deep"),
    ("macos~", r"toggle\.switch\.(on|off|disabled)|press\.toggle\.switch", "base",
     ["shadow.reach"], 3, BOTH, FLAT, "Mac switch: its thumb's soft shadow, how far"),
    # Disabled: iOS's whole switch at 0.5 (its thumb 192 over grey 128); the Mac's track alone
    # faded, 0.81 to 0.83 of the enabled switch's strength, its thumb as white as it was.
    ("macos~ ios", r"toggle\.switch\.disabled", "base", ["opacity"], 0.05, BOTH, FLAT,
     "disabled switch: how faded"),
    ("macos~ ios", r"toggle\.switch\.disabled", "base", ["ink.colour"], 5, BOTH, FLAT,
     "disabled switch: its track's colour"),
    ("macos~", r"toggle\.switch\.disabled", "base", ["edge.top.rim", "edge.bottom.rim"], 12, BOTH,
     FLAT, "Mac disabled switch: its thumb stays white"),
    # Held, the Mac's switch is as it was at rest (its thumb white, nothing turned to glass): across
    # its thumb, top and bottom, the track's edge as bright as at rest (−108 and −110 light, −89
    # and −91 dark) and as blue (+171 and +167 light, +142 and +138 dark). Its ends are not read:
    # native's switch lies a third of a pixel further right in this slot than in its rest one.
    ("macos~", r"press\.toggle\.switch", r"press\.toggle\.switch", ["top.hi", "bottom.hi"], 8,
     BOTH, FLAT, "Mac held switch: unchanged"),
    ("macos~", r"press\.toggle\.switch", r"press\.toggle\.switch", ["top.tint", "bottom.tint"],
     10, BOTH, FLAT, "Mac held switch: its thumb not tinted by the track"),
    # iOS's held lens down its free end (the one past the track): the dark line (−56 light, −68
    # dark), no highlight inside it (+4 and −3); its shadow as deep below it as the platform's
    # over its whole reach (−69 light, −185 dark levels·pt).
    ("ios", r"press\.toggle\.switch", r"press\.toggle\.switch", ["right.line"], 15, BOTH, FLAT,
     "iOS held switch: the dark line down its end"),
    ("ios", r"press\.toggle\.switch", r"press\.toggle\.switch", ["right.hi"], 8, BOTH, FLAT,
     "iOS held switch: no white rim down its end"),
    ("ios", r"press\.toggle\.switch", r"press\.toggle\.switch", ["bottom.shadow.sum"], 25, BOTH,
     FLAT, "iOS held switch: the shadow below, all of it"),
    # --- segmented
    # Held on a segment that is not selected, the Mac's segment darkens under the press (light: the
    # track 120 over grey 128 to 102) or lightens (dark: 139 to 159), the selection beside it as it
    # was: read as one thumb, the selection and the pressed segment 120 wide (60 each); across
    # its middle the accent's tint (−14.8 light, −14 dark), no highlight (+3.1, +0.6); down the
    # pressed segment's end the line −23 light and +26 dark.
    ("macos~", r"press\.segmented", r"press\.segmented", ["thumb.width"], 3, BOTH, FLAT,
     "Mac held segmented: the pressed segment shaded beside the selection"),
    ("macos~", r"press\.segmented", r"press\.segmented", ["top.tint", "bottom.tint"], 6, BOTH, FLAT,
     "Mac held segmented: across it the accent"),
    ("macos~", r"press\.segmented", r"press\.segmented", ["top.hi", "bottom.hi"], 8, BOTH, FLAT,
     "Mac held segmented: no glass, no highlight"),
    ("macos~", r"press\.segmented", r"press\.segmented", ["right.line"], 6, BOTH, FLAT,
     "Mac held segmented: the pressed segment's end"),
    # iOS's held lens down its ends: the dark line (−57.9 dark, −56.9 light), no highlight inside
    # it (−1.1 and −2.2); its colours part there too (blue less red up to 10.7 and 13.5 dark, 11.7
    # and 12 light: the labels beside it seen through its edge parting).
    ("ios", r"press\.segmented", r"press\.segmented", ["left.line", "right.line"], 15, BOTH, FLAT,
     "iOS held segmented: the dark line down its ends"),
    ("ios", r"press\.segmented", r"press\.segmented", ["left.hi", "right.hi"], 8, BOTH, FLAT,
     "iOS held segmented: no white rim down its ends"),
    ("ios", r"press\.segmented", r"press\.segmented", ["left.chroma", "right.chroma"], 10, BOTH,
     FLAT, "iOS held segmented: its colours part down its ends"),
    # --- slider
    # At rest its thumb casts a soft shadow all round, deepest just below it: iOS's (37 by 24,
    # white in either appearance) 9 levels deep 1pt below it, reaching 8.7pt (−38 levels·pt), 6
    # above and beside it (−23, −27); the Mac's (20 by 16) 10 below it reaching 10 to 12pt (−40
    # light, −48 dark), 4 or 5 above (−20, −23), 7 or 8 beside (−29, −37).
    ("macos~ ios", r"^slider$", "base", ["top.shadow.sum", "bottom.shadow.sum", "left.shadow.sum"],
     10, BOTH, FLAT, "slider: its thumb's shadow at rest"),
    ("macos~ ios", r"^slider$", "base", ["bottom.shadow.depth"], 3, BOTH, FLAT,
     "slider: its thumb's shadow just below it at rest"),
    # Held, iOS's lens: down its ends a dark line (−61 light, −72 and −67 dark) and no highlight
    # (+4 and +2.7 light, −4.1 and −4.7 dark); nothing parts (blue less red 0 all round); its
    # shadow as deep under it as the switch's (−69 light, −186 dark levels·pt).
    ("ios", r"press\.slider", r"drag\.slider", ["left.line", "right.line"], 15, BOTH, FLAT,
     "iOS held slider: the dark line down its ends"),
    ("ios", r"press\.slider", r"drag\.slider", ["left.hi", "right.hi"], 8, BOTH, FLAT,
     "iOS held slider: no white rim down its ends"),
    ("ios", r"press\.slider", r"drag\.slider", ["top.chroma", "bottom.chroma", "left.chroma",
     "right.chroma"], 6, BOTH, FLAT, "iOS held slider: its colours do not part"),
    ("ios", r"press\.slider", r"drag\.slider", ["bottom.shadow.sum"], 25, BOTH, FLAT,
     "iOS held slider: the shadow below, all of it"),
    # The Mac's: down its sides, read in its corner, a dark line two pixels wide (−22 light, −32
    # dark), its outer 2pt darker than its face (−29.4 and −30 light, −26 dark); a shadow below it
    # deepest 5pt down (−9 light, −23 dark), a faint one beside it (−5 light, −13 dark, reaching 3
    # or 4pt).
    ("macos~", r"press\.slider", r"drag\.slider", ["left.line", "right.line"], 12, BOTH, FLAT,
     "Mac held slider: the dark line down its sides"),
    ("macos~", r"press\.slider", r"drag\.slider", ["left.hi", "right.hi"], 8, BOTH, FLAT,
     "Mac held slider: no white rim down its sides"),
    ("macos~", r"press\.slider", r"drag\.slider", ["bottom.shadow.depth", "left.shadow.depth"], 4,
     BOTH, FLAT, "Mac held slider: its shadow, how deep"),
    ("macos~", r"press\.slider", r"drag\.slider", ["bottom.shadow.at"], 1.5, BOTH, FLAT,
     "Mac held slider: where its shadow is deepest"),
    # --- button-glass
    # A button's glass seen magnified, the Mac's and iOS's: lit along its top and bottom alone
    # (iOS's +30 to +42 there and nothing down a side, where a ring lit all round gave +25 to +36),
    # a dark line down each side, whole on both (the Mac's −56 to −64, iOS's −76 over grey 128; a
    # width between device pixels halved the right one, −27 to −31), and a faint shadow below
    # (iOS's −2 at 2pt and −1 out to 9pt, the Mac's −1 out to 8pt: −8 to −10 levels·pt in all).
    # Over the picture its tone: dark, darker than a light backdrop (the Mac's 184 and iOS's 175
    # over 230, where the old tone gave 240: ΔE 12 to 14).
    ("macos ios", BUTTON_GLASS, "base", ["left.hi", "right.hi"], 8, BOTH, FLAT,
     "button glass: no highlight down its sides"),
    ("macos ios", BUTTON_GLASS, "base", ["top.hi", "bottom.hi"], 6, BOTH, FLAT,
     "button glass: the highlight along its top and bottom"),
    ("macos ios", BUTTON_GLASS, "base", ["left.line", "right.line"], 8, BOTH, FLAT,
     "button glass: the dark line down each side"),
    ("macos ios", BUTTON_GLASS, "base", ["bottom.shadow.sum"], 4, BOTH, FLAT,
     "button glass: a faint shadow below"),
    ("macos ios", BUTTON_GLASS, "base", ["body.deltaE"], 4, BOTH, ("picture",),
     "button glass over the picture: its tone"),
    # The Mac's label where AppKit's lies, its baseline 5 below the box's middle (Chromium centres a
    # 13pt line 4 below it). A CJK label, drawn a row taller in the dark, is left out.
    ("macos", r"button\.glass\.(regular|large|extraLarge|disabled\.\w+)", "base", ["ink.baseline"],
     0.5, BOTH, FLAT, "Mac button glass: where the label sits"),
    # --- button-prominent
    # The prominent glass seen magnified: its edge lit (above) and the line at it the accent's own,
    # darker, not grey (light, the Mac's (0, 96, 206) over its top and (0, 87, 193) down its sides,
    # iOS's (0, 99, 195) and (0, 86, 174): blue less red at the edge 12 to 29 under the face's,
    # where a grey line takes 85 to 135); dark, the plain glass's grey line down the sides alone; no
    # highlight down a side. Its face the accent as the glass shows it, which lightens with what
    # lies behind (the Mac's (0, 118, 240) over grey 128 and (0, 129, 255) over the picture light,
    # (0, 141, 255) and (0, 145, 255) dark; iOS's (0, 121, 231) and (0, 131, 247), (19, 151, 251)
    # and (27, 154, 250)): held to 3 of each. The Mac's label vibrant and thin: (229, 255, 255) with
    # a stroke of 1.01 light, (242, 255, 255) and 1.24 dark.
    ("macos ios", PROMINENT, "base", ["top.tint", "bottom.tint", "left.tint", "right.tint"], 10,
     BOTH, FLAT, "prominent glass: the line at its edge the accent's"),
    ("macos ios", PROMINENT, "base", ["left.line", "right.line"], 8, BOTH, FLAT,
     "prominent glass: the line down each side"),
    ("macos ios", PROMINENT, "base", ["left.hi", "right.hi"], 8, BOTH, FLAT,
     "prominent glass: no highlight down its sides"),
    ("macos ios", PROMINENT, "base", ["body.deltaE"], 3, BOTH, ALL,
     "prominent glass: the accent through the glass"),
    ("macos", PROMINENT, "base", ["ink.colour"], 5, BOTH, FLAT, "Mac prominent glass: a vibrant label"),
    ("macos", PROMINENT, "base", ["ink.stroke"], 0.15, BOTH, FLAT,
     "Mac prominent glass: a thin label"),
    ("macos", PROMINENT, "base", ["ink.baseline"], 0.5, BOTH, FLAT,
     "Mac prominent glass: where the label sits"),
    # --- button-destructive
    # The destructive button is the plain glass, seen magnified as a button's glass is: lit along
    # its top and bottom alone (the Mac's +21 light, +29 dark; iOS's +33 and +42), a dark line down
    # each side (the Mac's −56 to −64, iOS's −76), a faint shadow below (−8 to −10 levels·pt). Two
    # deviations (docs/controls.md): its label red, and its glass passing none of the backdrop's
    # colour, so that the red never lies on red: over the picture (the platform's (203, 176, 135)
    # on the Mac, (200, 166, 117) on iOS, darker than a light backdrop in the dark) it is held to
    # the platform's lightness alone.
    ("macos ios", r"button\.glass\.destructive\.\w+", "base", ["left.hi", "right.hi"], 8, BOTH,
     FLAT, "destructive: no highlight down its sides"),
    ("macos ios", r"button\.glass\.destructive\.\w+", "base", ["top.hi", "bottom.hi"], 6, BOTH,
     FLAT, "destructive: the highlight along its top and bottom"),
    ("macos ios", r"button\.glass\.destructive\.\w+", "base", ["left.line", "right.line"], 8, BOTH,
     FLAT, "destructive: the dark line down each side"),
    ("macos ios", r"button\.glass\.destructive\.\w+", "base", ["bottom.shadow.sum"], 4, BOTH,
     FLAT, "destructive: a faint shadow below"),
    ("macos ios", r"button\.glass\.destructive\.\w+", "base", ["body.L"], 4, BOTH,
     ("picture",), "destructive over the picture: its lightness"),
    ("macos", r"button\.glass\.destructive\.\w+", "base", ["ink.baseline"], 0.5, BOTH, FLAT,
     "Mac destructive: where the label sits"),
    # --- press
    # Held, seen magnified. The Mac's prominent glass darkens in the light ((0, 118, 240) →
    # (0, 96, 222)) and lightens in the dark ((0, 141, 255) → (0, 162, 255): no grey mixed in), lit
    # and lined at its edge as at rest (+27 light, +22 dark; light, its accent line −44 and blue
    # less red as at rest), its label as it was; iOS's lightens toward a pale cyan ((84, 176, 255)
    # light, (91, 197, 255) dark). iOS's plain glass held lightens its face to 223 (light) and its
    # label only to 98. Over the picture, the plain glass held keeps the platform's tone.
    ("macos ios", r"press\.button\.glassProminent", "press.button.glassProminent",
     ["body.deltaE"], 3, BOTH, FLAT, "held prominent glass: lighter or darker, its hue kept"),
    ("macos", r"press\.button\.glassProminent", "press.button.glassProminent", ["ink.colour"], 5,
     BOTH, FLAT, "Mac held prominent glass: its label as it was"),
    ("macos", r"press\.button\.glassProminent", "press.button.glassProminent",
     ["top.hi", "bottom.hi"], 6, BOTH, FLAT, "Mac held prominent glass: its edge lit"),
    ("macos", r"press\.button\.glassProminent", "press.button.glassProminent",
     ["top.line", "bottom.line"], 12, BOTH, FLAT, "Mac held prominent glass: the line at its edge"),
    ("macos", r"press\.button\.glassProminent", "press.button.glassProminent",
     ["top.tint", "bottom.tint"], 10, BOTH, FLAT,
     "Mac held prominent glass: the line at its edge the accent's"),
    ("ios", r"press\.button\.glass", "press.button.glass", ["ink.colour"], 5, BOTH, FLAT,
     "iOS held glass: its label greyed"),
    ("macos ios", r"press\.button\.glass", "press.button.glass", ["body.deltaE"], 4, BOTH,
     ("picture",), "held glass over the picture: its tone"),
    # --- glass-text
    # The plain glass shapes (a capsule, a circle) are a button's glass, seen magnified as it is
    # and over the picture; two circles fused in a container the same glass (the group drew the
    # Dock's glass: ΔE 17 over grey 128; a group draws nothing outside its shape, so not the line
    # down its sides, −61). The Mac's circle and capsule lose 8 to 10 levels in the pixel inside
    # each side, and its circle as much at its top and bottom (216 for 206): the line outside a
    # round edge, clipped where it is tangent, shows through the glass's own pixel there.
    ("macos ios", r"glass\.regular\.(capsule|circle)", "base", ["left.hi", "right.hi"], 8, BOTH,
     FLAT, "glass shape: no highlight down its sides"),
    ("macos ios", r"glass\.regular\.(capsule|circle)", "base", ["top.hi", "bottom.hi"], 6, BOTH,
     FLAT, "glass shape: the highlight along its top and bottom"),
    ("macos ios", r"glass\.regular\.(capsule|circle)", "base", ["left.line", "right.line"], 8,
     BOTH, FLAT, "glass shape: the dark line down each side"),
    ("macos ios", r"glass\.regular\.(capsule|circle)", "base", ["bottom.shadow.sum"], 4, BOTH,
     FLAT, "glass shape: a faint shadow below"),
    ("macos ios", r"glass\.regular\.(capsule|circle)|glass\.container\.fusion", "base",
     ["body.deltaE"], 4, BOTH, ALL, "glass shape: its tone"),
    # --- glass-clear
    # Clear glass over the picture (measure.py lensing()): what lies behind it all but sharp, and
    # bent at its edge as a lens. Read off the README's composites (docs/media/native-*.webp: both
    # sides shown at 2x and encoded lossy; no raw capture was at hand): the native's face keeps 0.27
    # to 0.44 of the backdrop's detail (under a tone that lifts the light picture near white),
    # where a 1.75 or 2pt blur kept 0.19 to 0.40; 4pt in from its top and bottom it shows what lies
    # 24pt further in on a 100pt panel and 9.6pt in a 44pt capsule, the bend 2pt or more for 15.25
    # and 10.25pt, where the bends it had (normalized λ 2.7 on iOS, the Dock's on the Mac) gave 3.8
    # to 8.3pt and 5.25 to 9.25pt. Read on iOS's rectangle, capsule and circle and on the Mac's
    # rectangle: the Mac's capsule lies past the composite's edge.
    ("macos ios", r"glass\.clear\.(rect|capsule|circle)", "base", ["sharp"], 0.05, BOTH,
     ("picture",), "clear glass: as sharp as the platform's"),
    ("macos ios", r"glass\.clear\.(rect|capsule)", "base", ["bend.top.pull", "bend.bottom.pull"], 3,
     BOTH, ("picture",), "clear glass: its edge shows what lies as far in"),
    ("macos ios", r"glass\.clear\.(rect|capsule)", "base", ["bend.top.reach", "bend.bottom.reach"],
     2, BOTH, ("picture",), "clear glass: its bend reaches as far in"),
    # The Mac's toolbar glass lies on its band, and the lines outside it take as many levels off the
    # band as a button's off grey 128 (light 19 above and below and 58 beside, dark 37 beside): 216
    # and 177 over the light band's 235, where a button's lines gave 200 and 121. (Dark, AppKit
    # lights its bottom edge more than its top, +49 for +36; a rim lit alike above and below
    # cannot.)
    ("macos", r"toolbar\.group", "base", ["left.line", "right.line"], 8, BOTH, FLAT,
     "Mac toolbar: the line beside its glass"),
    ("macos", r"toolbar\.group", "base", ["top.line", "bottom.line"], 8, LIGHT, FLAT,
     "Mac toolbar: the line above and below its glass"),
    # iOS's tab bar: 62pt tall (its padding was laid outside that: 70), the glass a button's; its
    # selected chip darker than the bar in either appearance (169 on 195 light, 99 on 134 dark,
    # where a light fill gave 148).
    ("ios", r"tabbar", "base", ["height"], 1, BOTH, FLAT, "iOS tab bar: its height"),
    ("ios", r"tabbar", "base", ["body.deltaE"], 4, BOTH, ALL, "iOS tab bar: its glass and chip"),
    # The Mac's disclosure: its chevron and label in the label colour (23 over grey 128, where the
    # text's own gave 5), no heavier than AppKit's in the dark (a stroke of 1.86 closed, 2.32 at
    # the text's weight).
    ("macos", r"disclosure\.closed", "base", ["ink.colour"], 3, BOTH, FLAT,
     "Mac disclosure: its colour"),
    ("macos", r"disclosure\.(open|closed)", "base", ["ink.stroke"], 0.15, BOTH, FLAT,
     "Mac disclosure: its stroke"),
    # --- menu
    # The Mac's menu an app opens: lit on top and bottom alone, a little (+21 and +19 light over
    # grey 128, +30 and +29 dark; +11 and +28 over the picture), with nothing down its sides (−0.5
    # light, −0.4 dark over the picture; dark over grey 128 its sides are not read). Was +24 light,
    # +42 dark on top and bottom, and +5 light, +15 dark down the sides.
    ("macos", r"menu", "menu", ["top.hi", "bottom.hi"], 3, BOTH, ALL,
     "Mac menu: lit on top and bottom"),
    ("macos", r"menu", "menu", ["left.hi", "right.hi"], 2, LIGHT, ALL,
     "Mac menu: no rim down its sides"),
    ("macos", r"menu", "menu", ["left.hi", "right.hi"], 2, DARK, ("picture",),
     "Mac menu, dark: no rim down its sides"),
    # --- sidebar-toolbar
    # iOS's navigation bar: its leading button 44 across (read as 45.3, its edge's lines with it),
    # its trailing group of two read as 104 (312 px), so 102.7 (its icons' centres 54.3 apart:
    # 10.7 between its buttons), both 44 tall. Was 93.3 as read (280 px), its buttons side by side.
    ("ios", r"toolbar\.(leading|trailing)", "base", ["width", "height"], 1, BOTH, FLAT,
     "iOS navigation bar: size"),
    # --- sheet-alert
    # iOS's sheet, alert, confirmation dialog and menu (one glass) over flat grey: no rim down
    # their sides (+0 to +2 levels; was +21 to +40), a dark line just outside them instead (−51 to
    # −88 against what lies beyond); on top and bottom a highlight inside the edge (+24 to +46 over
    # the face 3–5pt in) and, light, a faint line outside it (−23 to −31), none dark (+10 to +43).
    ("ios", r"sheet|alert|dialog|menu", None, ["left.hi", "right.hi"], 6, BOTH, FLAT,
     "iOS sheet: no rim down its sides"),
    ("ios", r"sheet|alert|dialog|menu", None, ["left.line", "right.line"], 15, BOTH, FLAT,
     "iOS sheet: the dark line outside its sides"),
    ("ios", r"alert|dialog|menu", None, ["top.hi", "bottom.hi"], 5, BOTH, FLAT,
     "iOS alert: lit on top and bottom"),
    # A sheet's top is lit less at its outermost row (+22 light, +37 dark, against an alert's +36
    # and +50); its bottom is lit its own way (+24 light, +46 dark, falling faster inward), which
    # the sheet's rim table states apart from its top (RimTable.below).
    ("ios", r"sheet", None, ["top.hi", "bottom.hi"], 5, BOTH, FLAT,
     "iOS sheet: lit on top and bottom"),
    ("ios", r"sheet|alert|dialog|menu", None, ["top.line", "bottom.line"], 12, BOTH, FLAT,
     "iOS sheet: a faint line above and below it (light), none (dark)"),
    # Their shadow: soft, broad and low (a box-shadow 8pt down, 35 blur at 0.125 light, 32 at
    # 0.17 dark fits all four within 0.3 levels rms): light −2 to −4 above, −6 to −9 below, −4
    # to −6 beside them, deepest 1–4pt out and still −2 to −6 12pt out (was −10 to −32 at 1pt).
    ("ios", r"sheet|alert|dialog|menu", None,
     ["top.shadow.depth", "bottom.shadow.depth", "left.shadow.depth", "right.shadow.depth"], 3,
     BOTH, FLAT, "iOS sheet: how deep its shadow is beside it"),
    ("ios", r"sheet|alert|dialog|menu", None,
     ["bottom.shadow.sum", "left.shadow.sum", "right.shadow.sum"], 25, BOTH, FLAT,
     "iOS sheet: how far its shadow spreads"),
    # --- button-plain-bordered
    # The Mac's plain and bordered labels in the label colour, black (white) at 0.85: (20, 20, 20)
    # over grey 128 and (17, 17, 17) over the bordered fill, 237 and 238 dark; not the text's
    # whole black (0) or white (254). Dark, the plain label's colour and weight are not read: the
    # platform draws it a third of a pixel right of where it draws the bordered one's (its B's
    # stem in one column, not across two) and the web draws both at one place, which the measure
    # of a label alone over grey reads as colour (224 for 237, its core 236) and weight (2.5 for
    # 1.8).
    ("macos", r"button\.bordered\.\w+", "base", ["ink.colour"], 1.5, BOTH, FLAT,
     "Mac bordered: the label's colour"),
    ("macos", r"button\.plain\.\w+", "base", ["ink.colour"], 1.5, LIGHT, FLAT,
     "Mac plain: the label's colour"),
    # Its label where AppKit's lies, its baseline 5 below the box's middle (the web's 4); a plain
    # one's box is its label, which this does not read.
    ("macos", r"button\.(bordered|borderedProminent)\.\w+", "base", ["ink.baseline"], 0.5, BOTH,
     FLAT, "Mac bordered: where the label sits"),
    # And as heavy: 1.05 (1.31 dark) bordered, 1.51 in both on the accent.
    ("macos", r"button\.(bordered|borderedProminent)\.\w+", "base", ["ink.stroke"], 0.15,
     BOTH, FLAT, "Mac bordered: the label's weight"),
    # Bordered prominent is not glass: the accent to its edge, its colours not parting there
    # (chroma 0 to 11, the glass's grey line 255 and more), and no line round it: its sides read
    # the accent's own luminance over grey 128 (the Mac's −21 to −22, iOS's −12 light and −6 dark;
    # the glass's −64; the web's, the accent being the platform's, within 4 of them). iOS's large
    # one's top and bottom are not read: it is a continuous capsule, its top row only partly
    # covered as near as 25pt to its middle (0.5 at 30, 0.8 at 20), where the measure reads chroma
    # 25 to 35; CSS's corners draw no such curve, and a circle's is the nearest of them (rendered
    # at 3x: summed coverage off the platform's 293 along its edges, an elliptical superellipse
    # corner's 494 or more).
    ("macos ios", r"button\.borderedProminent\.(regular|large|extraLarge)", "base",
     ["left.chroma", "right.chroma"], 12, BOTH, ALL, "bordered prominent: the accent to its edge"),
    ("macos", r"button\.borderedProminent\.(regular|large|extraLarge)", "base",
     ["top.chroma", "bottom.chroma"], 12, BOTH, ALL,
     "Mac bordered prominent: the accent to its top and bottom"),
    ("ios", r"button\.borderedProminent\.regular", "base", ["top.chroma", "bottom.chroma"], 12,
     BOTH, ALL, "iOS bordered prominent: the accent to its top and bottom"),
    ("macos ios", r"button\.borderedProminent\.(regular|large|extraLarge)", "base",
     ["top.line", "bottom.line", "left.line", "right.line"], 6, BOTH, FLAT,
     "bordered prominent: no line round it"),
    # iOS's: 75 by 34⅓ (225 by 103 at 3x) and 91 by 50⅓, the glass's outline not round it.
    ("ios", r"button\.borderedProminent\.(regular|large)", "base", ["width", "height"], 1, BOTH,
     FLAT, "iOS bordered prominent: size"),
    # iOS's bordered: a capsule of the secondary fill, 120 120 128 at 0.16 (0.32 dark): 127 over
    # grey 128 (125 dark), (225, 182, 119) over the picture's (246, 194, 118); not the accent's
    # tint.
    ("ios", r"button\.bordered\.(regular|large)", "base", ["body.deltaE"], 1.5, BOTH, ALL,
     "iOS bordered: the secondary fill"),
    # --- stepper
    # The Mac's arrows in the label colour ((16, 16, 16) over its fill, 243 dark), 11 wide, their
    # apex on a pixel's middle, 18 from the up arrow's apex to the down arrow's (the web's 10 and
    # 17: an even width, its apex two pixels wide).
    ("macos", r"stepper", "base", ["ink.colour"], 1.5, BOTH, FLAT, "Mac stepper: arrows' colour"),
    ("macos", r"stepper", "base", ["ink.width", "ink.height"], 0.5, BOTH, FLAT,
     "Mac stepper: arrows' size"),
    # iOS's is not glass: a 93 by 32 capsule of a faint fill (122 over grey 128, 136 dark), no rim
    # (its top and bottom rows 0.2 levels off its body; glass's −88 and +37), − and + 13pt across
    # (the ink from one to the other 59⅔ by 13), a 1pt line between them 24 tall.
    ("ios", r"stepper", "base", ["body.deltaE"], 1.5, BOTH, ALL, "iOS stepper: a faint fill"),
    ("ios", r"stepper", "base", ["width", "height"], 1, BOTH, FLAT, "iOS stepper: size"),
    ("ios", r"stepper", "base", ["edge.top.outline", "edge.bottom.outline"], 4, BOTH, FLAT,
     "iOS stepper: no rim"),
    ("ios", r"stepper", "base", ["ink.width", "ink.height"], 0.5, BOTH, FLAT,
     "iOS stepper: − and +"),
    # --- textfield
    # The Mac's text in the label colour, black (white) at 0.85: (52, 52, 52) over its 237, 224
    # over its dark 40 (the web's black 16 and white 253, ΔE 11 and 6). Its placeholder is already
    # the platform's 0.5 (what is left, ΔE 3, is how Chromium draws text at 1x: as much as the
    # text's own).
    ("macos", r"textfield\.(roundedBorder|automatic|cjk)", "base", ["ink.colour"], 3, BOTH, FLAT,
     "Mac text field: the text's colour"),
    # The Mac search field's magnifier half a pixel below the field's middle: its ink 13 rows of
    # the 26 (7 to 19), the web's 12 (7 to 18), its baseline 7 for the web's 6.
    ("macos", r"searchfield", "base", ["ink.height", "ink.baseline"], 0.5, BOTH, FLAT,
     "Mac search field: the magnifier's place"),
    # --- picker
    # The Mac's pop-up button: its label and chevrons in the label colour ((17, 17, 17) over its
    # fill, 239 dark). Disabled, not faded whole: its fill a little lighter than enabled (123 over
    # grey 128, 133 dark), its label and chevrons the tertiary label, 0.26 (93 there, 165 dark;
    # the web's whole at 0.4: 125 and 76, 132 and 179).
    ("macos", r"picker\.menu", "base", ["ink.colour"], 1.5, BOTH, FLAT,
     "Mac pop-up button: label's colour"),
    ("macos", r"picker\.menu\.disabled", "base", ["body.deltaE"], 1.5, BOTH, FLAT,
     "Mac pop-up button, disabled: fill and label"),
    ("macos", r"picker\.menu\.disabled", "base", ["opacity"], 0.05, BOTH, FLAT,
     "Mac pop-up button, disabled: as strong as the platform's"),
    # iOS's: its chevrons 26 by 38 as drawn (3x px: two of 15 with 8 between, 1.375pt strokes),
    # 19 past the label and ending 4 short of the label's mirror in its frame: label and chevrons
    # span 240 (180 to 419 of the slot's 603); the web's chevrons 24 by 34 (4 between, 1.5pt),
    # 238 (183 to 420). (The Mac's lower chevron sits half a pixel further down than the web's
    # did: its rows' weights 31 350 423 369 153 for 234 412 423 259 57; not a metric here.)
    ("ios", r"picker\.menu", "base", ["ink.width"], 0.5, BOTH, FLAT,
     "iOS pop-up button: label and chevrons' span"),
    # --- form
    # iOS's group: its strongest ink (3x px, the strongest 30% off its white) the labels' black and
    # the switch's green, (35, 130, 59): the green's 203 off white is the 70th percentile exactly.
    # Its pop-up's value and chevrons are the secondary label's grey (138, 138, 142), not the
    # accent: the web's accent value made it (0, 31, 64), ΔE 49. With the value grey, what is left
    # is the web switch's: its thumb's shadow on its track (1619 pixels 204 to 210 off white, the
    # native none) lifts the percentile to 206 and leaves the green out ((9, 28, 14), ΔE 34).
    # Measured off the crops, no metric here (the group's ink box is all of it): on the Mac the
    # header and labels are the label colour (17 to 23 over the group, 237 dark; the web's black and
    # white before), the label beside the pop-up a pixel above its middle and the pop-up's chevrons
    # a pixel higher than a bordered one's; on iOS the value on the label's line (the web's a point
    # above it) and the switch 18 from the group's end, not 20.
    ("ios", r"form\.grouped", "base", ["ink.colour"], 5, LIGHT, FLAT,
     "iOS form: its strongest ink"),
]

def lightness(rgb: list[float]) -> float:
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
              for c in (v / 255 for v in rgb)]
    y = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
    return 116 * (y ** (1 / 3) if y > 216 / 24389 else (24389 / 27 * y + 16) / 116) - 16


def delta(row: dict, metric: str) -> float | None:
    if metric == "body.L":
        body = row.get("body")
        return round(lightness(body["native"]) - lightness(body["web"]), 2) if body else None
    return row.get("delta", {}).get(metric)


failed = 0
for platforms, pattern, state, metrics, bound, themes, backdrops, what in ASSERTIONS:
    away = f"{platform}~" in platforms.split()
    if platform not in platforms.split() and not away:
        continue
    slot = re.compile(f"^({pattern})$")
    for metric in metrics:
        limit = bound * SCALE if metric in LENGTHS else bound
        rows = [
            r for r in results["slots"]
            if slot.match(r["slot"]) and r["slot"] not in WEBLESS
            and (state is None or re.fullmatch(state, r["state"]))
            and r["theme"] in themes and r["backdrop"] in backdrops
        ]
        measured = [(r, delta(r, metric)) for r in rows]
        missing = [r for r, value in measured if value is None]
        worst = max(((r, v) for r, v in measured if v is not None), key=lambda m: abs(m[1]),
                    default=None)
        ok = bool(rows) and not missing and worst is not None and abs(worst[1]) <= limit
        failed += not ok and not away
        where = (f"{worst[0]['slot']} {worst[0]['theme']}/{worst[0]['backdrop']}: {worst[1]:g}"
                 if worst else "no measurement")
        if missing:
            where += f"; unmeasured {len(missing)} ({missing[0]['slot']} {missing[0]['theme']})"
        print(f"{'AWAY' if away else 'PASS' if ok else 'FAIL'}  {what} · {metric}"
              f" |native − web| ≤ {limit:g}"
              f"  worst {where}")
print(f"{failed} failed")
sys.exit(1 if failed else 0)
