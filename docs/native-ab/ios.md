# iOS native A/B

iOS 27.2, meniscus-native-ab, scale 3 (lengths in pixels, tolerances a point's worth); system accent sRGB dark (0, 145, 255), light (0, 136, 255). Native − web; severity is |delta| over the tolerance below. Colour (body ΔE2000) is read over the flat backdrop only.

Noise floor: native capture vs backdrop where no control lies, after converting from the display profile to sRGB: max 0, p99 0 levels; web max 0.

Tolerances: width 3, height 3, radius 3, ink.height 1.5, ink.width 6, ink.left 3, ink.baseline 1.5, ink.stroke 0.45, ink.colour 3, body.deltaE 2, edge.top.outline 6, edge.top.rim 4, edge.bottom.outline 6, edge.bottom.rim 4, shadow.depth 2, shadow.reach 6, opacity 0.05, scrim 3, sharp 0.1, bend.top.pull 3, bend.bottom.pull 3, bend.top.reach 1.5, bend.bottom.reach 1.5.

## Ranked (worst theme and backdrop per slot and metric)

| # | slot | metric | native | web | native − web | severity | where |
|---|---|---|---|---|---|---|---|
| 1 | glass.container.fusion | edge.top.rim | -86.5 | 13.4 | -99.9 | 24.98 | light/flat |
| 2 | glass.container.fusion | edge.bottom.rim | -86.5 | 13.4 | -99.9 | 24.98 | light/flat |
| 3 | button.glass.disabled.large | ink.width | 145 | 4 | 141 | 23.5 | dark/picture |
| 4 | menu | radius | 163.85 | 97.22 | 66.63 | 22.21 | light/flat/menu |
| 5 | button.glass.disabled.large | ink.height | 36 | 3 | 33 | 22 | dark/picture |
| 6 | button.glassProminent.disabled.regular | edge.top.rim | 25.1 | -49.9 | 75 | 18.75 | light/picture |
| 7 | button.glassProminent.disabled.large | edge.top.rim | 21.3 | -44.4 | 65.7 | 16.43 | light/picture |
| 8 | glass.regular.rect | edge.bottom.rim | 92.3 | 28.2 | 64.1 | 16.02 | dark/picture |
| 9 | button.glass.destructive.regular | ink.colour | (0, 0, 0) | (221, 32, 35) | 45.01 | 15 | light/flat |
| 10 | button.glass.destructive.large | ink.colour | (0, 0, 0) | (221, 32, 35) | 45.01 | 15 | light/flat |
| 11 | glass.regular.rect | height | 339 | 300 | 39 | 13 | dark/picture |
| 12 | press.button.glassProminent | edge.top.outline | -22.6 | 51.2 | -73.8 | 12.3 | light/picture/press.button.glassProminent |
| 13 | button.glass.disabled.regular | ink.height | 36 | 18 | 18 | 12 | dark/picture |
| 14 | button.glass.disabled.large | ink.left | 67 | 101 | -34 | 11.33 | dark/picture |
| 15 | glass.container.fusion | edge.bottom.outline | -76.8 | -14.5 | -62.3 | 10.38 | light/flat |
| 16 | glass.regular.rect | ink.baseline | 11.5 | 27 | -15.5 | 10.33 | dark/picture |
| 17 | glass.container.fusion | edge.top.outline | -75.1 | -14.5 | -60.6 | 10.1 | light/flat |
| 18 | press.button.glassProminent | edge.bottom.outline | -26.5 | 30 | -56.5 | 9.42 | light/picture/press.button.glassProminent |
| 19 | glass.clear.circle | edge.top.outline | 31.9 | -22.9 | 54.8 | 9.13 | dark/picture |
| 20 | glass.regular.rect | radius | 76.05 | 49.08 | 26.97 | 8.99 | dark/picture |
| 21 | glass.regular.rect | edge.bottom.outline | 92.5 | 41.3 | 51.2 | 8.53 | dark/picture |
| 22 | button.plain.regular | ink.colour | (118, 89, 46) | (33, 25, 13) | 24.81 | 8.27 | light/picture |
| 23 | press.button.glassProminent | edge.top.rim | 18.1 | -11.8 | 29.9 | 7.47 | dark/flat/press.button.glassProminent |
| 24 | button.plain.regular | edge.top.rim | -137.5 | -166.9 | 29.4 | 7.35 | light/picture |
| 25 | slider | width | 874 | 896 | -22 | 7.33 | dark/picture |
| 26 | glass.regular.rect | width | 506 | 484 | 22 | 7.33 | dark/picture |
| 27 | glass.clear.circle | edge.bottom.outline | 30.3 | -13.5 | 43.8 | 7.3 | dark/picture |
| 28 | press.button.glass | edge.top.outline | -44.9 | -2.7 | -42.2 | 7.03 | dark/flat/press.button.glass |
| 29 | glass.regular.rect | edge.top.outline | 0 | 42 | -42 | 7 | dark/flat |
| 30 | picker.segmented.disabled | opacity | 0.603 | 0.944 | -0.341 | 6.82 | dark/picture |
| 31 | glass.regular.circle | edge.top.outline | 22.5 | -14.9 | 37.4 | 6.23 | dark/flat |
| 32 | button.glassProminent.disabled.regular | edge.bottom.rim | -26.1 | -50.7 | 24.6 | 6.15 | light/picture |
| 33 | toolbar.leading | edge.bottom.outline | 38.9 | 3 | 35.9 | 5.98 | dark/picture |
| 34 | button.glassProminent.disabled.large | edge.bottom.rim | -21.6 | -44.3 | 22.7 | 5.67 | light/picture |
| 35 | button.glass.disabled.regular | ink.left | 43 | 59 | -16 | 5.33 | dark/picture |
| 36 | toolbar.leading | edge.top.outline | 39.2 | 7.2 | 32 | 5.33 | dark/picture |
| 37 | glass.regular.circle | edge.bottom.outline | 31.5 | 0.7 | 30.8 | 5.13 | dark/picture |
| 38 | dialog | shadow.depth | -42.9 | -52.6 | 9.7 | 4.85 | light/picture/dialog |
| 39 | toolbar.leading | edge.top.rim | -24.9 | -42.8 | 17.9 | 4.47 | light/picture |
| 40 | button.glassProminent.disabled.regular | edge.bottom.outline | -6.4 | -31.9 | 25.5 | 4.25 | light/picture |
| 41 | button.glass.regular | edge.top.rim | -33.4 | -50.3 | 16.9 | 4.22 | light/picture |
| 42 | toolbar.trailing | edge.top.rim | -32.7 | -49.5 | 16.8 | 4.2 | light/picture |
| 43 | tabbar | edge.top.rim | -29 | -45.8 | 16.8 | 4.2 | light/picture |
| 44 | button.glassProminent.disabled.regular | edge.top.outline | -6.3 | -31.3 | 25 | 4.17 | light/picture |
| 45 | button.glassProminent.regular | edge.top.outline | 46.3 | 22.7 | 23.6 | 3.93 | light/picture |
| 46 | tabbar | edge.bottom.rim | -30.7 | -46.4 | 15.7 | 3.92 | light/picture |
| 47 | toolbar.trailing | edge.bottom.rim | -37.6 | -52.9 | 15.3 | 3.83 | light/picture |
| 48 | sheet | shadow.depth | -49.5 | -57.1 | 7.6 | 3.8 | light/picture/sheet |
| 49 | button.glass.regular | edge.bottom.rim | -38.2 | -53.2 | 15 | 3.75 | light/picture |
| 50 | button.glass.disabled.large | ink.stroke | 3.611 | 1.925 | 1.686 | 3.75 | dark/picture |
| 51 | glass.regular.circle | edge.top.rim | 28.1 | 13.1 | 15 | 3.75 | dark/flat |
| 52 | glass.clear.circle | edge.bottom.rim | 38.3 | 23.3 | 15 | 3.75 | dark/picture |
| 53 | glass.regular.capsule | edge.top.rim | -38.3 | -53.2 | 14.9 | 3.73 | light/picture |
| 54 | toolbar.leading | edge.bottom.rim | 26.5 | 11.6 | 14.9 | 3.73 | dark/flat |
| 55 | button.glassProminent.disabled.large | edge.bottom.outline | -5.3 | -27.4 | 22.1 | 3.68 | light/picture |
| 56 | button.glass.disabled.regular | edge.top.rim | -39.4 | -54.1 | 14.7 | 3.67 | light/picture |
| 57 | button.glass.disabled.regular | edge.bottom.rim | -36.9 | -51.5 | 14.6 | 3.65 | light/picture |
| 58 | button.borderedProminent.large | edge.top.outline | 22.9 | 1.1 | 21.8 | 3.63 | light/picture |
| 59 | glass.regular.circle | edge.bottom.rim | 27.2 | 12.8 | 14.4 | 3.6 | dark/flat |
| 60 | button.glassProminent.disabled.large | edge.top.outline | -5 | -26.4 | 21.4 | 3.57 | light/picture |
| 61 | button.plain.large | edge.top.rim | -153.5 | -167.5 | 14 | 3.5 | light/picture |
| 62 | glass.clear.circle | edge.top.rim | 81.2 | 67.2 | 14 | 3.5 | dark/flat |
| 63 | button.glassProminent.regular | edge.bottom.outline | 40.7 | 20.3 | 20.4 | 3.4 | light/picture |
| 64 | button.borderedProminent.large | edge.bottom.outline | 22.3 | 1.9 | 20.4 | 3.4 | light/picture |
| 65 | glass.regular.rect | ink.left | 170 | 160 | 10 | 3.33 | dark/picture |
| 66 | button.glass.large | edge.bottom.rim | -34.4 | -47.5 | 13.1 | 3.27 | light/picture |
| 67 | button.glass.destructive.regular | edge.bottom.rim | -43.3 | -56.2 | 12.9 | 3.23 | light/picture |
| 68 | glass.regular.rect | edge.top.rim | -36.7 | -49.5 | 12.8 | 3.2 | light/picture |
| 69 | glass.regular.capsule | edge.bottom.rim | -47.1 | -59.8 | 12.7 | 3.17 | light/picture |
| 70 | button.glass.destructive.regular | edge.top.rim | -48 | -60.5 | 12.5 | 3.12 | light/picture |
| 71 | button.glass.disabled.large | edge.bottom.rim | -32.8 | -45 | 12.2 | 3.05 | light/picture |
| 72 | press.button.glass | edge.top.rim | -30.7 | -42.9 | 12.2 | 3.05 | light/picture |
| 73 | button.glass.disabled.large | edge.top.rim | -33.9 | -44.9 | 11 | 2.75 | light/picture |
| 74 | glass.regular.rect | body.deltaE | (119, 119, 119) | (133, 133, 133) | 5.4 | 2.7 | dark/flat |
| 75 | press.button.glass | edge.bottom.rim | -34.8 | -45.6 | 10.8 | 2.7 | light/picture |
| 76 | button.glass.disabled.regular | ink.width | 145 | 129 | 16 | 2.67 | dark/picture |
| 77 | button.glass.cjk | edge.bottom.rim | -51.8 | -61.9 | 10.1 | 2.52 | light/picture |
| 78 | button.glass.destructive.large | edge.bottom.rim | -38.4 | -48.4 | 10 | 2.5 | light/picture |
| 79 | button.glass.disabled.large | ink.colour | (173, 164, 150) | (148, 143, 136) | 7.44 | 2.48 | light/picture |
| 80 | button.glass.disabled.regular | ink.stroke | 3.608 | 2.518 | 1.09 | 2.42 | dark/picture |
| 81 | button.glass.cjk | edge.top.rim | -55.7 | -65.3 | 9.6 | 2.4 | light/picture |
| 82 | button.glass.destructive.large | edge.top.rim | -41.9 | -51.4 | 9.5 | 2.38 | light/picture |
| 83 | button.glass.disabled.regular | ink.colour | (173, 160, 140) | (149, 142, 131) | 7.03 | 2.34 | light/picture |
| 84 | button.plain.regular | edge.bottom.rim | -163.6 | -172.5 | 8.9 | 2.23 | light/picture |
| 85 | button.bordered.regular | shadow.reach | 0 | 12 | -12 | 2 | light/flat |
| 86 | button.bordered.large | shadow.reach | 0 | 12 | -12 | 2 | light/flat |
| 87 | toggle.switch.off | width | 183 | 189 | -6 | 2 | dark/picture |
| 88 | glass.container.fusion | width | 406 | 400 | 6 | 2 | dark/flat |
| 89 | press.slider [drag.slider] | height | 152 | 146 | 6 | 2 | dark/picture/drag.slider |
| 90 | button.glassProminent.large | edge.top.outline | 55.6 | 44 | 11.6 | 1.93 | light/picture |
| 91 | press.button.glassProminent | edge.bottom.rim | 22.9 | 15.4 | 7.5 | 1.88 | dark/picture/press.button.glassProminent |
| 92 | button.glass.regular | edge.top.outline | -20.5 | -31.6 | 11.1 | 1.85 | light/picture |
| 93 | button.glassProminent.disabled.large | opacity | 0.401 | 0.49 | -0.089 | 1.78 | light/flat |
| 94 | button.glassProminent.large | edge.bottom.outline | 50.8 | 40.4 | 10.4 | 1.73 | light/picture |
| 95 | button.glassProminent.disabled.regular | body.deltaE | (180, 180, 180) | (193, 193, 193) | 3.41 | 1.71 | light/flat |
| 96 | button.glassProminent.disabled.regular | opacity | 0.392 | 0.476 | -0.084 | 1.68 | light/flat |
| 97 | glass.container.fusion | shadow.reach | 10 | 0 | 10 | 1.67 | dark/picture |
| 98 | button.glass.disabled.regular | edge.top.outline | -25.9 | -35.8 | 9.9 | 1.65 | light/picture |
| 99 | button.glass.disabled.regular | opacity | 0.709 | 0.791 | -0.082 | 1.64 | light/picture |
| 100 | button.glassProminent.disabled.large | body.deltaE | (181, 181, 181) | (193, 193, 193) | 3.26 | 1.63 | light/flat |
| 101 | glass.clear.rect | edge.bottom.outline | 0 | 9.8 | -9.8 | 1.63 | light/picture |
| 102 | button.glassProminent.disabled.regular | ink.colour | (104, 104, 104) | (116, 116, 116) | 4.71 | 1.57 | light/flat |
| 103 | button.glass.disabled.regular | edge.bottom.outline | -24.1 | -33.4 | 9.3 | 1.55 | light/picture |
| 104 | toolbar.trailing | edge.top.outline | -21.3 | -30.5 | 9.2 | 1.53 | light/picture |
| 105 | toolbar.trailing | edge.bottom.outline | -25.2 | -34.4 | 9.2 | 1.53 | light/picture |
| 106 | glass.regular.rect | shadow.depth | -5 | -2 | -3 | 1.5 | dark/flat |
| 107 | button.glass.large | edge.bottom.outline | 33.1 | 41.9 | -8.8 | 1.47 | dark/picture |
| 108 | button.glass.destructive.regular | edge.bottom.outline | -30.2 | -38.9 | 8.7 | 1.45 | light/picture |
| 109 | tabbar | edge.top.outline | -18.7 | -27.2 | 8.5 | 1.42 | light/picture |
| 110 | glass.regular.capsule | edge.top.outline | -27.3 | -35.7 | 8.4 | 1.4 | light/picture |
| 111 | button.glass.destructive.regular | edge.top.outline | -35.8 | -43.9 | 8.1 | 1.35 | light/picture |
| 112 | glass.container.fusion | height | 196 | 192 | 4 | 1.33 | light/flat |
| 113 | press.toggle.switch | height | 155 | 151 | 4 | 1.33 | dark/picture/press.toggle.switch |
| 114 | button.plain.large | edge.bottom.rim | -182.4 | -187.7 | 5.3 | 1.32 | light/picture |
| 115 | press.button.glassProminent | body.deltaE | (84, 176, 255) | (84, 180, 246) | 2.62 | 1.31 | light/flat/press.button.glassProminent |
| 116 | button.glass.destructive.large | edge.bottom.outline | -24.9 | -32.7 | 7.8 | 1.3 | light/picture |
| 117 | button.glassProminent.disabled.large | ink.colour | (106, 106, 106) | (116, 116, 116) | 3.91 | 1.3 | light/flat |
| 118 | picker.menu.disabled | edge.top.rim | -13.9 | -19.1 | 5.2 | 1.3 | light/picture |
| 119 | picker.segmented.disabled | radius | 51.7 | 47.81 | 3.89 | 1.3 | light/picture |
| 120 | tabbar | edge.bottom.outline | -20.3 | -27.8 | 7.5 | 1.25 | light/picture |
| 121 | alert | shadow.depth | -38.8 | -41.3 | 2.5 | 1.25 | light/picture/alert |
| 122 | glass.regular.capsule | edge.bottom.outline | 36.7 | 44.1 | -7.4 | 1.23 | dark/picture |
| 123 | press.button.glass | edge.bottom.outline | -112.8 | -105.4 | -7.4 | 1.23 | light/flat/press.button.glass |
| 124 | button.glass.cjk | edge.top.outline | 33.4 | 40.7 | -7.3 | 1.22 | dark/picture |
| 125 | press.button.glass | ink.colour | (99, 99, 99) | (109, 108, 105) | 3.66 | 1.22 | light/picture/press.button.glass |
| 126 | button.glass.regular | edge.bottom.outline | -28.3 | -35.2 | 6.9 | 1.15 | light/picture |
| 127 | button.bordered.large | edge.top.outline | 9 | 2.1 | 6.9 | 1.15 | dark/picture |
| 128 | glass.container.fusion | radius | 97.81 | 94.64 | 3.17 | 1.06 | light/flat |
| 129 | menu | body.deltaE | (126, 126, 126) | (131, 131, 131) | 2.11 | 1.05 | dark/flat/menu |
| 130 | button.glassProminent.regular | body.deltaE | (0, 121, 231) | (1, 126, 239) | 2.06 | 1.03 | light/flat |
| 131 | button.glassProminent.large | body.deltaE | (0, 121, 231) | (1, 126, 239) | 2.06 | 1.03 | light/flat |
| 132 | button.glass.destructive.regular | ink.baseline | 19.5 | 18 | 1.5 | 1 | dark/picture |
| 133 | button.glass.destructive.large | ink.baseline | 19.5 | 18 | 1.5 | 1 | dark/picture |
| 134 | button.glass.disabled.large | ink.baseline | 18.5 | 17 | 1.5 | 1 | dark/picture |
| 135 | slider.disabled | height | 87 | 84 | 3 | 1 | dark/picture |
| 136 | picker.segmented | width | 495 | 498 | -3 | 1 | dark/picture |
| 137 | picker.segmented.disabled | width | 495 | 498 | -3 | 1 | dark/picture |
| 138 | form.grouped | height | 552 | 549 | 3 | 1 | dark/picture |
| 139 | searchbar | width | 239 | 236 | 3 | 1 | dark/flat |
| 140 | press.button.glass | height | 179 | 176 | 3 | 1 | dark/flat/press.button.glass |
| 141 | press.button.glassProminent | height | 179 | 176 | 3 | 1 | dark/picture/press.button.glassProminent |
| 142 | press.segmented | width | 495 | 498 | -3 | 1 | dark/picture |
| 143 | button.glass.destructive.large | edge.top.outline | -29.2 | -35.1 | 5.9 | 0.98 | light/picture |
| 144 | dialog | body.deltaE | (144, 144, 144) | (138, 138, 138) | 1.95 | 0.97 | dark/flat/dialog |
| 145 | button.glassProminent.large | edge.bottom.rim | 31.1 | 27.3 | 3.8 | 0.95 | light/flat |
| 146 | picker.menu.disabled | edge.top.outline | -5.6 | -11.3 | 5.7 | 0.95 | light/picture |
| 147 | button.glass.cjk | edge.bottom.outline | -40.8 | -46.5 | 5.7 | 0.95 | light/picture |
| 148 | button.plain.regular | edge.bottom.outline | -34.2 | -39.8 | 5.6 | 0.93 | light/picture |
| 149 | button.glass.large | edge.top.rim | 30.6 | 34.3 | -3.7 | 0.93 | dark/picture |
| 150 | button.glass.disabled.large | opacity | 0.736 | 0.782 | -0.046 | 0.92 | light/picture |
| 151 | button.borderedProminent.large | edge.top.rim | 3.6 | 0 | 3.6 | 0.9 | light/picture |
| 152 | label.cjk | ink.colour | (122, 120, 115) | (116, 113, 108) | 2.67 | 0.89 | light/picture |
| 153 | button.glassProminent.large | edge.top.rim | 31.1 | 27.6 | 3.5 | 0.88 | light/flat |
| 154 | picker.segmented.disabled | body.deltaE | (143, 143, 146) | (138, 138, 142) | 1.76 | 0.88 | dark/flat |
| 155 | button.glass.large | edge.top.outline | 25.4 | 30.6 | -5.2 | 0.87 | dark/picture |
| 156 | button.plain.large | ink.colour | (116, 99, 74) | (108, 92, 68) | 2.6 | 0.87 | light/picture |
| 157 | press.button.glassProminent | radius | 90.61 | 93.16 | -2.55 | 0.85 | light/picture/press.button.glassProminent |
| 158 | glass.regular.rect | shadow.reach | 12 | 7 | 5 | 0.83 | light/flat |
| 159 | button.borderedProminent.regular | edge.top.outline | 4.9 | 0 | 4.9 | 0.82 | light/picture |
| 160 | button.borderedProminent.large | edge.bottom.rim | 3.2 | 0 | 3.2 | 0.8 | light/picture |
| 161 | button.glass.disabled.large | edge.bottom.outline | -22.9 | -27.6 | 4.7 | 0.78 | light/picture |
| 162 | picker.menu | edge.top.outline | -43.2 | -38.6 | -4.6 | 0.77 | dark/picture |
| 163 | picker.menu | ink.stroke | 1.59 | 1.903 | -0.313 | 0.7 | dark/flat |
| 164 | picker.menu | edge.top.rim | -68.2 | -71 | 2.8 | 0.7 | light/picture |
| 165 | button.glass.regular | ink.height | 36 | 37 | -1 | 0.67 | dark/picture |
| 166 | button.glass.destructive.regular | ink.height | 37 | 36 | 1 | 0.67 | dark/picture |
| 167 | button.glassProminent.disabled.regular | ink.height | 36 | 37 | -1 | 0.67 | light/picture |
| 168 | button.glass.destructive.large | ink.height | 37 | 36 | 1 | 0.67 | dark/picture |
| 169 | button.glassProminent.disabled.large | ink.height | 36 | 37 | -1 | 0.67 | light/picture |
| 170 | slider | height | 104 | 102 | 2 | 0.67 | dark/picture |
| 171 | button.glass.cjk | ink.baseline | 24 | 23 | 1 | 0.67 | dark/flat |
| 172 | textfield.roundedBorder | ink.baseline | 20 | 19 | 1 | 0.67 | dark/flat |
| 173 | textfield.roundedBorder.placeholder | ink.baseline | 19 | 18 | 1 | 0.67 | dark/flat |
| 174 | textfield.cjk | ink.baseline | 24 | 23 | 1 | 0.67 | dark/flat |
| 175 | glass.regular.rect | ink.height | 48 | 47 | 1 | 0.67 | dark/picture |
| 176 | glass.clear.rect | radius | 47.39 | 49.41 | -2.02 | 0.67 | dark/flat |
| 177 | glass.clear.rect | ink.baseline | 20 | 19 | 1 | 0.67 | dark/flat |
| 178 | glass.regular.capsule | ink.baseline | 28 | 27 | 1 | 0.67 | dark/flat |
| 179 | glass.clear.capsule | ink.baseline | 28 | 27 | 1 | 0.67 | dark/flat |
| 180 | press.button.glass | ink.left | 77 | 79 | -2 | 0.67 | light/picture/press.button.glass |
| 181 | press.button.glassProminent | ink.left | 77 | 79 | -2 | 0.67 | dark/picture/press.button.glassProminent |
| 182 | press.button.glassProminent | ink.height | 43 | 44 | -1 | 0.67 | dark/flat/press.button.glassProminent |
| 183 | press.slider | height | 104 | 102 | 2 | 0.67 | dark/picture |
| 184 | press.segmented | height | 157 | 155 | 2 | 0.67 | dark/flat/press.segmented |
| 185 | glass.container.fusion | shadow.depth | -1.3 | 0 | -1.3 | 0.65 | dark/picture |
| 186 | button.glassProminent.regular | edge.bottom.rim | 32.5 | 34.9 | -2.4 | 0.6 | light/picture |
| 187 | button.glass.cjk | radius | 50.14 | 51.88 | -1.74 | 0.58 | dark/flat |
| 188 | tabbar | radius | 92.76 | 94.51 | -1.75 | 0.58 | dark/flat |
| 189 | button.glass.disabled.large | edge.top.outline | -24.9 | -28.3 | 3.4 | 0.57 | light/picture |
| 190 | sheet | body.deltaE | (184, 184, 184) | (188, 188, 188) | 1.15 | 0.57 | light/flat/sheet |
| 191 | toolbar.trailing | radius | 64.84 | 66.42 | -1.58 | 0.53 | dark/picture |
| 192 | glass.regular.capsule | radius | 65.35 | 66.92 | -1.57 | 0.52 | dark/flat |
| 193 | press.button.glass | radius | 91.12 | 92.67 | -1.55 | 0.52 | light/flat/press.button.glass |
| 194 | press.button.glass | body.deltaE | (182, 182, 182) | (179, 179, 179) | 1.01 | 0.51 | dark/flat/press.button.glass |
| 195 | press.toggle.switch | radius | 88.33 | 86.79 | 1.54 | 0.51 | dark/picture/press.toggle.switch |
| 196 | button.bordered.regular | shadow.depth | -0.9 | -1.9 | 1 | 0.5 | light/flat |
| 197 | button.bordered.large | shadow.depth | -0.9 | -1.9 | 1 | 0.5 | light/flat |
| 198 | toolbar.leading | shadow.reach | 7 | 4 | 3 | 0.5 | dark/flat |
| 199 | press.button.glass | shadow.reach | 7 | 10 | -3 | 0.5 | dark/flat/press.button.glass |
| 200 | press.button.glassProminent | shadow.reach | 7 | 10 | -3 | 0.5 | dark/flat/press.button.glassProminent |
| 201 | stepper | radius | 50.39 | 48.92 | 1.47 | 0.49 | light/flat |
| 202 | glass.container.fusion | body.deltaE | (132, 132, 132) | (135, 135, 135) | 0.96 | 0.48 | dark/flat |
| 203 | glass.clear.capsule | radius | 65.37 | 66.69 | -1.32 | 0.44 | dark/flat |
| 204 | button.glass.large | radius | 75.04 | 76.26 | -1.22 | 0.41 | dark/flat |
| 205 | button.glass.destructive.large | radius | 75.04 | 76.27 | -1.23 | 0.41 | dark/flat |
| 206 | button.glass.disabled.large | radius | 75.04 | 76.26 | -1.22 | 0.41 | dark/flat |
| 207 | button.glassProminent.disabled.large | radius | 75.03 | 76.26 | -1.23 | 0.41 | dark/flat |
| 208 | menu | scrim | -5 | -3.8 | -1.2 | 0.4 | dark/picture/menu |
| 209 | picker.segmented | radius | 48.23 | 47.1 | 1.13 | 0.38 | dark/picture |
| 210 | alert | body.deltaE | (179, 179, 179) | (176, 176, 176) | 0.74 | 0.37 | light/flat/alert |
| 211 | press.button.glass | ink.stroke | 4.53 | 4.362 | 0.168 | 0.37 | dark/flat/press.button.glass |
| 212 | press.button.glassProminent | ink.stroke | 4.503 | 4.338 | 0.165 | 0.37 | dark/flat/press.button.glassProminent |
| 213 | button.glass.regular | radius | 50.81 | 51.88 | -1.07 | 0.36 | dark/flat |
| 214 | button.glass.destructive.regular | radius | 50.81 | 51.88 | -1.07 | 0.36 | dark/flat |
| 215 | button.glass.disabled.regular | radius | 50.81 | 51.88 | -1.07 | 0.36 | dark/flat |
| 216 | button.glassProminent.disabled.regular | radius | 50.79 | 51.88 | -1.09 | 0.36 | dark/flat |
| 217 | button.bordered.large | radius | 75.57 | 74.48 | 1.09 | 0.36 | light/picture |
| 218 | slider.disabled | opacity | 0.672 | 0.69 | -0.018 | 0.36 | dark/picture |
| 219 | press.segmented | radius | 48.15 | 47.06 | 1.09 | 0.36 | dark/picture |
| 220 | button.glassProminent.regular | edge.top.rim | 27.8 | 26.4 | 1.4 | 0.35 | dark/flat |
| 221 | button.bordered.regular | edge.top.outline | 4.3 | 2.2 | 2.1 | 0.35 | dark/picture |
| 222 | button.bordered.large | edge.bottom.outline | -40.1 | -42.2 | 2.1 | 0.35 | dark/picture |
| 223 | button.borderedProminent.large | radius | 74.47 | 73.43 | 1.04 | 0.35 | dark/picture |
| 224 | toolbar.leading | shadow.depth | -2.9 | -2.2 | -0.7 | 0.35 | light/picture |
| 225 | button.bordered.regular | body.deltaE | (125, 125, 128) | (126, 126, 128) | 0.68 | 0.34 | dark/flat |
| 226 | button.bordered.large | body.deltaE | (125, 125, 128) | (126, 126, 128) | 0.68 | 0.34 | dark/flat |
| 227 | searchbar | body.deltaE | (126, 126, 128) | (125, 125, 128) | 0.68 | 0.34 | dark/flat |
| 228 | button.glass.regular | ink.left | 42 | 43 | -1 | 0.33 | dark/flat |
| 229 | button.glass.regular | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 230 | button.glass.regular | height | 103 | 102 | 1 | 0.33 | dark/flat |
| 231 | button.glass.regular | ink.baseline | 19.5 | 19 | 0.5 | 0.33 | dark/flat |
| 232 | button.glassProminent.regular | ink.left | 42 | 43 | -1 | 0.33 | dark/flat |
| 233 | button.glassProminent.regular | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 234 | button.glassProminent.regular | height | 103 | 102 | 1 | 0.33 | dark/flat |
| 235 | button.glassProminent.regular | ink.baseline | 19.5 | 19 | 0.5 | 0.33 | dark/flat |
| 236 | button.bordered.regular | height | 103 | 102 | 1 | 0.33 | dark/picture |
| 237 | button.bordered.regular | edge.top.rim | -2.4 | -3.7 | 1.3 | 0.33 | dark/flat |
| 238 | button.bordered.regular | edge.bottom.outline | -0.5 | -2.5 | 2 | 0.33 | dark/picture |
| 239 | button.bordered.regular | ink.baseline | 19.5 | 19 | 0.5 | 0.33 | dark/picture |
| 240 | button.borderedProminent.regular | ink.left | 40 | 39 | 1 | 0.33 | dark/flat |
| 241 | button.borderedProminent.regular | height | 103 | 102 | 1 | 0.33 | dark/flat |
| 242 | button.borderedProminent.regular | ink.baseline | 19.5 | 19 | 0.5 | 0.33 | dark/flat |
| 243 | button.plain.regular | width | 145 | 146 | -1 | 0.33 | dark/flat |
| 244 | button.glass.destructive.regular | ink.left | 42 | 43 | -1 | 0.33 | dark/flat |
| 245 | button.glass.destructive.regular | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 246 | button.glass.destructive.regular | height | 103 | 102 | 1 | 0.33 | dark/flat |
| 247 | button.glass.disabled.regular | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 248 | button.glass.disabled.regular | height | 103 | 102 | 1 | 0.33 | dark/flat |
| 249 | button.glass.disabled.regular | ink.baseline | 18.5 | 18 | 0.5 | 0.33 | dark/flat |
| 250 | button.glassProminent.disabled.regular | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 251 | button.glassProminent.disabled.regular | height | 103 | 102 | 1 | 0.33 | dark/flat |
| 252 | button.glassProminent.disabled.regular | ink.baseline | 18.5 | 18 | 0.5 | 0.33 | dark/flat |
| 253 | button.glass.large | ink.left | 66 | 67 | -1 | 0.33 | dark/flat |
| 254 | button.glass.large | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 255 | button.glass.large | height | 151 | 150 | 1 | 0.33 | dark/flat |
| 256 | button.glass.large | ink.baseline | 19.5 | 19 | 0.5 | 0.33 | dark/flat |
| 257 | button.glassProminent.large | radius | 74.47 | 75.47 | -1 | 0.33 | dark/picture |
| 258 | button.glassProminent.large | ink.left | 66 | 67 | -1 | 0.33 | dark/flat |
| 259 | button.glassProminent.large | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 260 | button.glassProminent.large | height | 151 | 150 | 1 | 0.33 | dark/flat |
| 261 | button.glassProminent.large | ink.baseline | 19.5 | 19 | 0.5 | 0.33 | dark/flat |
| 262 | button.bordered.large | width | 146 | 145 | 1 | 0.33 | dark/flat |
| 263 | button.bordered.large | height | 151 | 150 | 1 | 0.33 | dark/picture |
| 264 | button.bordered.large | ink.baseline | 19.5 | 19 | 0.5 | 0.33 | dark/picture |
| 265 | button.borderedProminent.large | ink.left | 64 | 65 | -1 | 0.33 | dark/flat |
| 266 | button.borderedProminent.large | height | 151 | 150 | 1 | 0.33 | dark/flat |
| 267 | button.borderedProminent.large | ink.baseline | 19.5 | 19 | 0.5 | 0.33 | dark/flat |
| 268 | button.glass.destructive.large | ink.left | 66 | 67 | -1 | 0.33 | dark/flat |
| 269 | button.glass.destructive.large | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 270 | button.glass.destructive.large | height | 151 | 150 | 1 | 0.33 | dark/flat |
| 271 | button.glass.disabled.large | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 272 | button.glass.disabled.large | height | 151 | 150 | 1 | 0.33 | dark/flat |
| 273 | button.glassProminent.disabled.large | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 274 | button.glassProminent.disabled.large | height | 151 | 150 | 1 | 0.33 | dark/flat |
| 275 | button.glassProminent.disabled.large | ink.baseline | 18.5 | 18 | 0.5 | 0.33 | dark/flat |
| 276 | slider.disabled | width | 886 | 887 | -1 | 0.33 | dark/picture |
| 277 | picker.menu | width | 240 | 241 | -1 | 0.33 | dark/flat |
| 278 | picker.menu.disabled | width | 240 | 241 | -1 | 0.33 | dark/flat |
| 279 | button.glass.cjk | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 280 | textfield.cjk | ink.left | 22 | 21 | 1 | 0.33 | dark/flat |
| 281 | glass.clear.rect | height | 301 | 300 | 1 | 0.33 | dark/picture |
| 282 | glass.regular.capsule | ink.left | 152 | 153 | -1 | 0.33 | dark/flat |
| 283 | glass.regular.capsule | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 284 | glass.clear.capsule | ink.left | 152 | 153 | -1 | 0.33 | dark/flat |
| 285 | toolbar.trailing | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 286 | searchbar | height | 50 | 51 | -1 | 0.33 | dark/flat |
| 287 | tabbar | shadow.reach | 7 | 9 | -2 | 0.33 | dark/flat |
| 288 | dialog | height | 625 | 624 | 1 | 0.33 | dark/flat/dialog |
| 289 | press.button.glass | ink.width | 171 | 169 | 2 | 0.33 | dark/flat/press.button.glass |
| 290 | press.button.glass | ink.baseline | 19.5 | 19 | 0.5 | 0.33 | dark/flat |
| 291 | press.button.glassProminent | width | 325 | 326 | -1 | 0.33 | light/picture/press.button.glassProminent |
| 292 | press.button.glassProminent | ink.width | 172 | 170 | 2 | 0.33 | dark/picture/press.button.glassProminent |
| 293 | press.button.glassProminent | ink.baseline | 19.5 | 19 | 0.5 | 0.33 | dark/flat |
| 294 | press.toggle.switch | width | 229 | 228 | 1 | 0.33 | dark/picture/press.toggle.switch |
| 295 | button.glassProminent.regular | radius | 50.2 | 51.12 | -0.92 | 0.31 | dark/picture |
| 296 | picker.segmented | body.deltaE | (126, 126, 127) | (126, 126, 128) | 0.6 | 0.3 | light/flat |
| 297 | dialog | scrim | -3 | -2.1 | -0.9 | 0.3 | dark/picture/dialog |
| 298 | searchbar | radius | 66.53 | 65.62 | 0.91 | 0.3 | light/picture |
| 299 | press.segmented | body.deltaE | (126, 126, 127) | (126, 126, 128) | 0.6 | 0.3 | light/flat |
| 300 | button.bordered.regular | edge.bottom.rim | -2.7 | -3.8 | 1.1 | 0.28 | dark/flat |
| 301 | button.bordered.large | edge.top.rim | 2.8 | 1.7 | 1.1 | 0.28 | dark/picture |
| 302 | button.bordered.regular | radius | 51.3 | 50.52 | 0.78 | 0.26 | light/picture |
| 303 | button.bordered.large | edge.bottom.rim | -2.7 | -3.7 | 1 | 0.25 | dark/flat |
| 304 | tabbar | body.deltaE | (125, 125, 125) | (126, 126, 126) | 0.5 | 0.25 | dark/flat |
| 305 | button.borderedProminent.regular | radius | 50.21 | 49.53 | 0.68 | 0.23 | dark/flat |
| 306 | button.glass.destructive.large | body.deltaE | (133, 133, 133) | (132, 132, 132) | 0.45 | 0.23 | dark/flat |
| 307 | glass.clear.rect | bend.top.reach | 15.17 | 14.83 | 0.34 | 0.23 | dark/picture |
| 308 | glass.clear.rect | bend.bottom.reach | 15.17 | 14.83 | 0.34 | 0.23 | dark/picture |
| 309 | picker.menu.disabled | ink.colour | (191, 140, 67) | (193, 142, 70) | 0.67 | 0.22 | light/picture |
| 310 | toolbar.leading | radius | 64.01 | 64.68 | -0.67 | 0.22 | dark/picture |
| 311 | toggle.switch.on | radius | 40.44 | 41.07 | -0.63 | 0.21 | dark/flat |
| 312 | glass.regular.circle | radius | 94.12 | 94.76 | -0.64 | 0.21 | dark/picture |
| 313 | button.plain.large | edge.bottom.outline | -28 | -26.8 | -1.2 | 0.2 | light/flat |
| 314 | toggle.switch.disabled | opacity | 0.505 | 0.495 | 0.01 | 0.2 | dark/flat |
| 315 | stepper | body.deltaE | (122, 122, 123) | (121, 121, 122) | 0.39 | 0.2 | light/flat |
| 316 | textfield.roundedBorder | radius | 13.31 | 13.91 | -0.6 | 0.2 | light/flat |
| 317 | textfield.roundedBorder.placeholder | radius | 13.31 | 13.91 | -0.6 | 0.2 | light/flat |
| 318 | textfield.cjk | radius | 13.31 | 13.91 | -0.6 | 0.2 | light/flat |
| 319 | button.plain.regular | ink.stroke | 1.303 | 1.389 | -0.086 | 0.19 | dark/picture |
| 320 | button.glassProminent.disabled.regular | ink.stroke | 3.581 | 3.667 | -0.086 | 0.19 | light/flat |
| 321 | toggle.switch.disabled | radius | 40.44 | 41.01 | -0.57 | 0.19 | light/picture |
| 322 | glass.clear.circle | radius | 94.54 | 95.12 | -0.58 | 0.19 | dark/flat |
| 323 | button.glass.regular | ink.width | 146 | 145 | 1 | 0.17 | dark/flat |
| 324 | button.glassProminent.regular | ink.width | 146 | 145 | 1 | 0.17 | dark/flat |
| 325 | button.borderedProminent.regular | edge.bottom.outline | 1 | 0 | 1 | 0.17 | light/flat |
| 326 | button.plain.regular | ink.width | 145 | 146 | -1 | 0.17 | dark/flat |
| 327 | button.glass.destructive.regular | ink.width | 146 | 145 | 1 | 0.17 | dark/flat |
| 328 | button.glass.large | ink.width | 146 | 145 | 1 | 0.17 | dark/flat |
| 329 | button.glassProminent.large | ink.width | 146 | 145 | 1 | 0.17 | dark/flat |
| 330 | button.bordered.large | ink.width | 146 | 145 | 1 | 0.17 | dark/flat |
| 331 | button.borderedProminent.large | ink.width | 146 | 145 | 1 | 0.17 | dark/flat |
| 332 | button.glass.destructive.large | ink.width | 146 | 145 | 1 | 0.17 | dark/flat |
| 333 | picker.menu | ink.width | 240 | 241 | -1 | 0.17 | dark/flat |
| 334 | textfield.roundedBorder | ink.width | 92 | 93 | -1 | 0.17 | dark/flat |
| 335 | textfield.roundedBorder.placeholder | ink.width | 264 | 265 | -1 | 0.17 | dark/flat |
| 336 | label.cjk | ink.width | 395 | 396 | -1 | 0.17 | dark/picture |
| 337 | picker.menu.disabled | ink.width | 239 | 240 | -1 | 0.17 | dark/picture |
| 338 | glass.regular.rect | ink.width | 169 | 170 | -1 | 0.17 | dark/flat |
| 339 | glass.clear.rect | ink.width | 116 | 117 | -1 | 0.17 | dark/flat |
| 340 | glass.regular.capsule | ink.width | 181 | 180 | 1 | 0.17 | dark/flat |
| 341 | glass.clear.capsule | ink.width | 181 | 180 | 1 | 0.17 | dark/flat |
| 342 | glass.regular.circle | shadow.reach | 7 | 6 | 1 | 0.17 | dark/flat |
| 343 | glass.clear.capsule | sharp | 0.291 | 0.274 | 0.017 | 0.17 | light/picture |
| 344 | sheet | scrim | -87.1 | -86.6 | -0.5 | 0.17 | dark/picture/sheet |
| 345 | toggle.switch.off | radius | 40.9 | 41.38 | -0.48 | 0.16 | dark/flat |
| 346 | glass.clear.rect | sharp | 0.367 | 0.351 | 0.016 | 0.16 | light/picture |
| 347 | button.glass.destructive.regular | body.deltaE | (133, 133, 133) | (132, 132, 132) | 0.3 | 0.15 | dark/flat |
| 348 | glass.regular.circle | shadow.depth | -2.2 | -1.9 | -0.3 | 0.15 | light/picture |
| 349 | glass.regular.circle | body.deltaE | (194, 194, 194) | (193, 193, 193) | 0.31 | 0.15 | light/flat |
| 350 | button.plain.large | ink.stroke | 1.393 | 1.454 | -0.061 | 0.14 | light/picture |
| 351 | picker.menu.disabled | opacity | 0.158 | 0.165 | -0.007 | 0.14 | light/flat |
| 352 | alert | scrim | -93.3 | -92.9 | -0.4 | 0.13 | dark/picture/alert |
| 353 | button.bordered.regular | ink.colour | (12, 135, 243) | (14, 135, 241) | 0.33 | 0.11 | light/flat |
| 354 | textfield.roundedBorder.placeholder | ink.colour | (70, 70, 73) | (71, 71, 74) | 0.34 | 0.11 | dark/flat |
| 355 | button.bordered.regular | ink.stroke | 1.32 | 1.364 | -0.044 | 0.1 | light/flat |
| 356 | button.glass.large | body.deltaE | (194, 194, 194) | (193, 193, 193) | 0.2 | 0.1 | light/flat |
| 357 | button.bordered.large | ink.stroke | 1.32 | 1.367 | -0.047 | 0.1 | light/flat |
| 358 | button.glass.disabled.large | body.deltaE | (194, 194, 194) | (193, 193, 193) | 0.21 | 0.1 | light/flat |
| 359 | picker.menu.disabled | body.deltaE | (116, 116, 117) | (115, 115, 116) | 0.19 | 0.1 | light/flat |
| 360 | textfield.roundedBorder.placeholder | ink.stroke | 3.516 | 3.469 | 0.047 | 0.1 | dark/flat |
| 361 | glass.regular.capsule | body.deltaE | (194, 194, 194) | (193, 193, 193) | 0.2 | 0.1 | light/flat |
| 362 | toolbar.trailing | body.deltaE | (194, 194, 194) | (193, 193, 193) | 0.19 | 0.1 | light/flat |
| 363 | form.grouped | body.deltaE | (29, 29, 31) | (28, 28, 30) | 0.13 | 0.07 | dark/flat |
| 364 | button.bordered.large | ink.colour | (12, 143, 243) | (13, 143, 242) | 0.19 | 0.06 | dark/flat |
| 365 | button.glass.cjk | body.deltaE | (194, 194, 194) | (193, 193, 193) | 0.12 | 0.06 | light/flat |
| 366 | label.cjk | ink.stroke | 0.93 | 0.956 | -0.026 | 0.06 | dark/picture |
| 367 | glass.regular.rect | ink.stroke | 3.518 | 3.544 | -0.026 | 0.06 | dark/picture |
| 368 | glass.clear.rect | bend.bottom.pull | 24.02 | 24.19 | -0.17 | 0.06 | dark/picture |
| 369 | glass.clear.circle | sharp | 0.255 | 0.261 | -0.006 | 0.06 | dark/picture |
| 370 | button.glassProminent.disabled.regular | shadow.depth | -3 | -2.9 | -0.1 | 0.05 | dark/picture |
| 371 | button.glass.destructive.large | ink.stroke | 3.671 | 3.694 | -0.023 | 0.05 | light/picture |
| 372 | button.glassProminent.disabled.large | shadow.depth | -3 | -2.9 | -0.1 | 0.05 | dark/picture |
| 373 | picker.menu | ink.colour | (35, 153, 238) | (34, 152, 238) | 0.14 | 0.05 | dark/picture |
| 374 | button.glass.cjk | ink.stroke | 3.331 | 3.352 | -0.021 | 0.05 | dark/picture |
| 375 | picker.menu.disabled | ink.stroke | 1.841 | 1.819 | 0.022 | 0.05 | dark/picture |
| 376 | glass.clear.capsule | edge.bottom.rim | 31.1 | 30.9 | 0.2 | 0.05 | dark/picture |
| 377 | glass.clear.capsule | edge.top.rim | 31.1 | 30.9 | 0.2 | 0.05 | dark/picture |
| 378 | tabbar | shadow.depth | -3 | -2.9 | -0.1 | 0.05 | dark/picture |
| 379 | press.button.glassProminent | shadow.depth | -2.9 | -2.8 | -0.1 | 0.05 | dark/picture |
| 380 | button.glass.regular | ink.stroke | 3.666 | 3.685 | -0.019 | 0.04 | dark/picture |
| 381 | button.glass.regular | body.deltaE | (193, 193, 193) | (193, 193, 193) | 0.07 | 0.04 | light/flat |
| 382 | button.glass.disabled.regular | body.deltaE | (193, 193, 193) | (193, 193, 193) | 0.07 | 0.04 | light/flat |
| 383 | button.glass.large | ink.stroke | 3.663 | 3.682 | -0.019 | 0.04 | light/picture |
| 384 | button.glassProminent.disabled.large | ink.stroke | 3.645 | 3.626 | 0.019 | 0.04 | light/picture |
| 385 | glass.clear.rect | ink.stroke | 3.395 | 3.379 | 0.016 | 0.04 | dark/flat |
| 386 | glass.clear.rect | bend.top.pull | 24.04 | 24.17 | -0.13 | 0.04 | dark/picture |
| 387 | toolbar.leading | body.deltaE | (133, 133, 133) | (133, 133, 133) | 0.09 | 0.04 | dark/flat |
| 388 | button.glass.destructive.regular | ink.stroke | 3.691 | 3.679 | 0.012 | 0.03 | dark/picture |
| 389 | textfield.roundedBorder | ink.stroke | 3.354 | 3.366 | -0.012 | 0.03 | dark/flat |
| 390 | glass.clear.rect | edge.bottom.rim | 9.9 | 9.8 | 0.1 | 0.03 | light/picture |
| 391 | glass.clear.rect | edge.top.rim | 9.9 | 9.8 | 0.1 | 0.03 | light/picture |
| 392 | glass.clear.capsule | edge.top.outline | 31.1 | 30.9 | 0.2 | 0.03 | dark/picture |
| 393 | glass.clear.capsule | edge.bottom.outline | 31.1 | 30.9 | 0.2 | 0.03 | dark/picture |
| 394 | button.borderedProminent.regular | ink.stroke | 3.657 | 3.649 | 0.008 | 0.02 | dark/flat |
| 395 | button.borderedProminent.large | ink.stroke | 3.657 | 3.666 | -0.009 | 0.02 | dark/flat |
| 396 | glass.clear.rect | edge.top.outline | 9.9 | 9.8 | 0.1 | 0.02 | light/picture |
| 397 | glass.regular.capsule | ink.stroke | 3.42 | 3.428 | -0.008 | 0.02 | dark/picture |
| 398 | glass.clear.capsule | ink.stroke | 3.386 | 3.393 | -0.007 | 0.02 | dark/flat |
| 399 | glass.clear.capsule | bend.bottom.pull | 9.67 | 9.62 | 0.05 | 0.02 | dark/picture |
| 400 | press.button.glassProminent | ink.colour | (255, 255, 255) | (255, 255, 255) | 0.05 | 0.02 | dark/flat/press.button.glassProminent |
| 401 | button.glassProminent.regular | ink.stroke | 3.659 | 3.662 | -0.003 | 0.01 | light/flat |
| 402 | button.glassProminent.large | ink.stroke | 3.657 | 3.662 | -0.005 | 0.01 | dark/flat |
| 403 | textfield.cjk | ink.stroke | 3.241 | 3.236 | 0.005 | 0.01 | dark/flat |
| 404 | glass.clear.capsule | body.deltaE | (154, 154, 154) | (154, 154, 154) | 0.01 | 0.01 | dark/flat |
| 405 | glass.clear.circle | body.deltaE | (154, 154, 154) | (154, 154, 154) | 0.01 | 0.01 | dark/flat |
| 406 | glass.clear.capsule | bend.top.pull | 9.64 | 9.67 | -0.03 | 0.01 | dark/picture |
| 407 | button.glass.regular | width | 229 | 229 | 0 | 0 | dark/flat |
| 408 | button.glass.regular | shadow.depth | -2 | -2 | 0 | 0 | dark/flat |
| 409 | button.glass.regular | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 410 | button.glassProminent.regular | width | 229 | 229 | 0 | 0 | dark/flat |
| 411 | button.glassProminent.regular | shadow.depth | -2 | -2 | 0 | 0 | dark/flat |
| 412 | button.glassProminent.regular | ink.height | 37 | 37 | 0 | 0 | dark/flat |
| 413 | button.glassProminent.regular | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 414 | button.bordered.regular | width | 146 | 146 | 0 | 0 | dark/flat |
| 415 | button.bordered.regular | ink.width | 146 | 146 | 0 | 0 | dark/flat |
| 416 | button.bordered.regular | ink.left | 0 | 0 | 0 | 0 | dark/flat |
| 417 | button.bordered.regular | ink.height | 37 | 37 | 0 | 0 | dark/flat |
| 418 | button.borderedProminent.regular | width | 225 | 225 | 0 | 0 | dark/flat |
| 419 | button.borderedProminent.regular | ink.width | 146 | 146 | 0 | 0 | dark/flat |
| 420 | button.borderedProminent.regular | edge.bottom.rim | 0 | 0 | 0 | 0 | dark/flat |
| 421 | button.borderedProminent.regular | shadow.reach | 0 | 0 | 0 | 0 | dark/flat |
| 422 | button.borderedProminent.regular | edge.top.rim | 0 | 0 | 0 | 0 | dark/flat |
| 423 | button.borderedProminent.regular | shadow.depth | 0 | 0 | 0 | 0 | dark/flat |
| 424 | button.borderedProminent.regular | ink.height | 37 | 37 | 0 | 0 | dark/flat |
| 425 | button.borderedProminent.regular | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 426 | button.borderedProminent.regular | body.deltaE | (0, 145, 255) | (0, 145, 255) | 0 | 0 | dark/flat |
| 427 | button.plain.regular | ink.left | 0 | 0 | 0 | 0 | dark/flat |
| 428 | button.plain.regular | shadow.reach | 0 | 0 | 0 | 0 | dark/flat |
| 429 | button.plain.regular | edge.top.outline | 0 | 0 | 0 | 0 | dark/flat |
| 430 | button.plain.regular | height | 37 | 37 | 0 | 0 | dark/flat |
| 431 | button.plain.regular | shadow.depth | 0 | 0 | 0 | 0 | dark/flat |
| 432 | button.plain.regular | ink.baseline | 18.5 | 18.5 | 0 | 0 | dark/flat |
| 433 | button.plain.regular | ink.height | 37 | 37 | 0 | 0 | dark/flat |
| 434 | button.plain.regular | body.deltaE | (128, 128, 128) | (128, 128, 128) | 0 | 0 | dark/flat |
| 435 | button.glass.destructive.regular | width | 229 | 229 | 0 | 0 | dark/flat |
| 436 | button.glass.destructive.regular | shadow.depth | -2 | -2 | 0 | 0 | dark/flat |
| 437 | button.glass.disabled.regular | width | 229 | 229 | 0 | 0 | dark/flat |
| 438 | button.glass.disabled.regular | shadow.depth | -2 | -2 | 0 | 0 | dark/flat |
| 439 | button.glassProminent.disabled.regular | width | 229 | 229 | 0 | 0 | dark/flat |
| 440 | button.glassProminent.disabled.regular | ink.width | 145 | 145 | 0 | 0 | dark/flat |
| 441 | button.glassProminent.disabled.regular | ink.left | 43 | 43 | 0 | 0 | dark/flat |
| 442 | button.glass.large | width | 277 | 277 | 0 | 0 | dark/flat |
| 443 | button.glass.large | shadow.depth | -2 | -2 | 0 | 0 | dark/flat |
| 444 | button.glass.large | ink.height | 37 | 37 | 0 | 0 | dark/flat |
| 445 | button.glass.large | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 446 | button.glassProminent.large | width | 277 | 277 | 0 | 0 | dark/flat |
| 447 | button.glassProminent.large | shadow.depth | -2 | -2 | 0 | 0 | dark/flat |
| 448 | button.glassProminent.large | ink.height | 37 | 37 | 0 | 0 | dark/flat |
| 449 | button.glassProminent.large | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 450 | button.bordered.large | ink.left | 0 | 0 | 0 | 0 | dark/flat |
| 451 | button.bordered.large | ink.height | 37 | 37 | 0 | 0 | dark/flat |
| 452 | button.borderedProminent.large | width | 273 | 273 | 0 | 0 | dark/flat |
| 453 | button.borderedProminent.large | shadow.reach | 0 | 0 | 0 | 0 | dark/flat |
| 454 | button.borderedProminent.large | shadow.depth | 0 | 0 | 0 | 0 | dark/flat |
| 455 | button.borderedProminent.large | ink.height | 37 | 37 | 0 | 0 | dark/flat |
| 456 | button.borderedProminent.large | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 457 | button.borderedProminent.large | body.deltaE | (0, 145, 255) | (0, 145, 255) | 0 | 0 | dark/flat |
| 458 | button.plain.large | width | 145 | 145 | 0 | 0 | dark/flat |
| 459 | button.plain.large | ink.width | 145 | 145 | 0 | 0 | dark/flat |
| 460 | button.plain.large | ink.left | 0 | 0 | 0 | 0 | dark/flat |
| 461 | button.plain.large | shadow.reach | 0 | 0 | 0 | 0 | dark/flat |
| 462 | button.plain.large | edge.top.outline | 0 | 0 | 0 | 0 | dark/flat |
| 463 | button.plain.large | height | 37 | 37 | 0 | 0 | dark/flat |
| 464 | button.plain.large | shadow.depth | 0 | 0 | 0 | 0 | dark/flat |
| 465 | button.plain.large | ink.baseline | 18.5 | 18.5 | 0 | 0 | dark/flat |
| 466 | button.plain.large | ink.height | 37 | 37 | 0 | 0 | dark/flat |
| 467 | button.plain.large | body.deltaE | (128, 128, 128) | (128, 128, 128) | 0 | 0 | dark/flat |
| 468 | button.glass.destructive.large | width | 277 | 277 | 0 | 0 | dark/flat |
| 469 | button.glass.destructive.large | shadow.depth | -2 | -2 | 0 | 0 | dark/flat |
| 470 | button.glass.disabled.large | width | 277 | 277 | 0 | 0 | dark/flat |
| 471 | button.glass.disabled.large | shadow.depth | -2 | -2 | 0 | 0 | dark/flat |
| 472 | button.glassProminent.disabled.large | width | 277 | 277 | 0 | 0 | dark/flat |
| 473 | button.glassProminent.disabled.large | ink.width | 145 | 145 | 0 | 0 | dark/flat |
| 474 | button.glassProminent.disabled.large | ink.left | 67 | 67 | 0 | 0 | dark/flat |
| 475 | toggle.switch.off | height | 84 | 84 | 0 | 0 | dark/flat |
| 476 | toggle.switch.on | width | 189 | 189 | 0 | 0 | dark/flat |
| 477 | toggle.switch.on | height | 84 | 84 | 0 | 0 | dark/flat |
| 478 | toggle.switch.disabled | width | 189 | 189 | 0 | 0 | dark/flat |
| 479 | toggle.switch.disabled | height | 84 | 84 | 0 | 0 | dark/flat |
| 480 | picker.segmented | height | 84 | 84 | 0 | 0 | dark/flat |
| 481 | picker.segmented.disabled | height | 84 | 84 | 0 | 0 | dark/flat |
| 482 | picker.menu | edge.bottom.rim | 0 | 0 | 0 | 0 | dark/flat |
| 483 | picker.menu | ink.left | 0 | 0 | 0 | 0 | dark/flat |
| 484 | picker.menu | shadow.reach | 0 | 0 | 0 | 0 | dark/flat |
| 485 | picker.menu | height | 47 | 47 | 0 | 0 | dark/flat |
| 486 | picker.menu | edge.bottom.outline | 0 | 0 | 0 | 0 | dark/flat |
| 487 | picker.menu | shadow.depth | 0 | 0 | 0 | 0 | dark/flat |
| 488 | picker.menu | ink.baseline | 23.5 | 23.5 | 0 | 0 | dark/flat |
| 489 | picker.menu | ink.height | 47 | 47 | 0 | 0 | dark/flat |
| 490 | picker.menu | body.deltaE | (128, 128, 128) | (128, 128, 128) | 0 | 0 | dark/flat |
| 491 | picker.menu.disabled | edge.bottom.rim | 0 | 0 | 0 | 0 | dark/flat |
| 492 | picker.menu.disabled | shadow.reach | 0 | 0 | 0 | 0 | dark/flat |
| 493 | picker.menu.disabled | height | 47 | 47 | 0 | 0 | dark/flat |
| 494 | picker.menu.disabled | edge.bottom.outline | 0 | 0 | 0 | 0 | dark/flat |
| 495 | picker.menu.disabled | shadow.depth | 0 | 0 | 0 | 0 | dark/flat |
| 496 | stepper | width | 279 | 279 | 0 | 0 | dark/flat |
| 497 | stepper | height | 96 | 96 | 0 | 0 | dark/flat |
| 498 | button.glass.cjk | width | 279 | 279 | 0 | 0 | dark/flat |
| 499 | button.glass.cjk | ink.width | 195 | 195 | 0 | 0 | dark/flat |
| 500 | button.glass.cjk | ink.left | 43 | 43 | 0 | 0 | dark/flat |
| 501 | button.glass.cjk | height | 102 | 102 | 0 | 0 | dark/flat |
| 502 | button.glass.cjk | shadow.depth | -2 | -2 | 0 | 0 | dark/flat |
| 503 | button.glass.cjk | ink.height | 46 | 46 | 0 | 0 | dark/flat |
| 504 | button.glass.cjk | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 505 | textfield.roundedBorder | width | 900 | 900 | 0 | 0 | dark/flat |
| 506 | textfield.roundedBorder | edge.bottom.rim | 0 | 0 | 0 | 0 | dark/flat |
| 507 | textfield.roundedBorder | ink.left | 23 | 23 | 0 | 0 | dark/flat |
| 508 | textfield.roundedBorder | shadow.reach | 0 | 0 | 0 | 0 | dark/flat |
| 509 | textfield.roundedBorder | edge.top.outline | 51 | 51 | 0 | 0 | dark/flat |
| 510 | textfield.roundedBorder | height | 102 | 102 | 0 | 0 | dark/flat |
| 511 | textfield.roundedBorder | edge.top.rim | 0 | 0 | 0 | 0 | dark/flat |
| 512 | textfield.roundedBorder | edge.bottom.outline | 51 | 51 | 0 | 0 | dark/flat |
| 513 | textfield.roundedBorder | shadow.depth | 0 | 0 | 0 | 0 | dark/flat |
| 514 | textfield.roundedBorder | ink.height | 37 | 37 | 0 | 0 | dark/flat |
| 515 | textfield.roundedBorder | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 516 | textfield.roundedBorder | body.deltaE | (0, 0, 0) | (0, 0, 0) | 0 | 0 | dark/flat |
| 517 | textfield.roundedBorder.placeholder | width | 900 | 900 | 0 | 0 | dark/flat |
| 518 | textfield.roundedBorder.placeholder | edge.bottom.rim | 0 | 0 | 0 | 0 | dark/flat |
| 519 | textfield.roundedBorder.placeholder | ink.left | 26 | 26 | 0 | 0 | dark/flat |
| 520 | textfield.roundedBorder.placeholder | shadow.reach | 0 | 0 | 0 | 0 | dark/flat |
| 521 | textfield.roundedBorder.placeholder | edge.top.outline | 51 | 51 | 0 | 0 | dark/flat |
| 522 | textfield.roundedBorder.placeholder | height | 102 | 102 | 0 | 0 | dark/flat |
| 523 | textfield.roundedBorder.placeholder | edge.top.rim | 0 | 0 | 0 | 0 | dark/flat |
| 524 | textfield.roundedBorder.placeholder | edge.bottom.outline | 51 | 51 | 0 | 0 | dark/flat |
| 525 | textfield.roundedBorder.placeholder | shadow.depth | 0 | 0 | 0 | 0 | dark/flat |
| 526 | textfield.roundedBorder.placeholder | ink.height | 37 | 37 | 0 | 0 | dark/flat |
| 527 | textfield.roundedBorder.placeholder | body.deltaE | (0, 0, 0) | (0, 0, 0) | 0 | 0 | dark/flat |
| 528 | textfield.cjk | width | 510 | 510 | 0 | 0 | dark/flat |
| 529 | textfield.cjk | ink.width | 249 | 249 | 0 | 0 | dark/flat |
| 530 | textfield.cjk | edge.bottom.rim | 0 | 0 | 0 | 0 | dark/flat |
| 531 | textfield.cjk | shadow.reach | 0 | 0 | 0 | 0 | dark/flat |
| 532 | textfield.cjk | edge.top.outline | 51 | 51 | 0 | 0 | dark/flat |
| 533 | textfield.cjk | height | 102 | 102 | 0 | 0 | dark/flat |
| 534 | textfield.cjk | edge.top.rim | 0 | 0 | 0 | 0 | dark/flat |
| 535 | textfield.cjk | edge.bottom.outline | 51 | 51 | 0 | 0 | dark/flat |
| 536 | textfield.cjk | shadow.depth | 0 | 0 | 0 | 0 | dark/flat |
| 537 | textfield.cjk | ink.height | 46 | 46 | 0 | 0 | dark/flat |
| 538 | textfield.cjk | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 539 | textfield.cjk | body.deltaE | (0, 0, 0) | (0, 0, 0) | 0 | 0 | dark/flat |
| 540 | label.cjk | ink.left | 0 | 0 | 0 | 0 | dark/flat |
| 541 | label.cjk | ink.baseline | 25.5 | 25.5 | 0 | 0 | dark/flat |
| 542 | label.cjk | ink.height | 51 | 51 | 0 | 0 | dark/flat |
| 543 | picker.menu.disabled | ink.left | 1 | 1 | 0 | 0 | dark/picture |
| 544 | picker.menu.disabled | ink.baseline | 23.5 | 23.5 | 0 | 0 | dark/picture |
| 545 | picker.menu.disabled | ink.height | 47 | 47 | 0 | 0 | dark/picture |
| 546 | glass.regular.rect | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 547 | glass.clear.rect | width | 484 | 484 | 0 | 0 | dark/flat |
| 548 | glass.clear.rect | ink.left | 185 | 185 | 0 | 0 | dark/flat |
| 549 | glass.clear.rect | shadow.reach | 0 | 0 | 0 | 0 | dark/flat |
| 550 | glass.clear.rect | shadow.depth | 0 | 0 | 0 | 0 | dark/flat |
| 551 | glass.clear.rect | ink.height | 39 | 39 | 0 | 0 | dark/flat |
| 552 | glass.clear.rect | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 553 | glass.clear.rect | body.deltaE | (154, 154, 154) | (154, 154, 154) | 0 | 0 | dark/flat |
| 554 | glass.regular.capsule | width | 484 | 484 | 0 | 0 | dark/flat |
| 555 | glass.regular.capsule | height | 132 | 132 | 0 | 0 | dark/flat |
| 556 | glass.regular.capsule | shadow.depth | -2 | -2 | 0 | 0 | dark/flat |
| 557 | glass.regular.capsule | ink.height | 47 | 47 | 0 | 0 | dark/flat |
| 558 | glass.regular.capsule | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 559 | glass.clear.capsule | width | 484 | 484 | 0 | 0 | dark/flat |
| 560 | glass.clear.capsule | shadow.reach | 0 | 0 | 0 | 0 | dark/flat |
| 561 | glass.clear.capsule | height | 132 | 132 | 0 | 0 | dark/flat |
| 562 | glass.clear.capsule | shadow.depth | 0 | 0 | 0 | 0 | dark/flat |
| 563 | glass.clear.capsule | ink.height | 47 | 47 | 0 | 0 | dark/flat |
| 564 | glass.clear.capsule | ink.colour | (255, 255, 255) | (255, 255, 255) | 0 | 0 | dark/flat |
| 565 | glass.regular.circle | width | 196 | 196 | 0 | 0 | dark/flat |
| 566 | glass.regular.circle | height | 192 | 192 | 0 | 0 | dark/flat |
| 567 | glass.clear.circle | width | 196 | 196 | 0 | 0 | dark/flat |
| 568 | glass.clear.circle | shadow.reach | 0 | 0 | 0 | 0 | dark/flat |
| 569 | glass.clear.circle | height | 192 | 192 | 0 | 0 | dark/flat |
| 570 | glass.clear.circle | shadow.depth | 0 | 0 | 0 | 0 | dark/flat |
| 571 | form.grouped | width | 1110 | 1110 | 0 | 0 | dark/flat |
| 572 | glass.clear.capsule | bend.top.reach | 10.17 | 10.17 | 0 | 0 | dark/picture |
| 573 | glass.clear.capsule | bend.bottom.reach | 10.17 | 10.17 | 0 | 0 | dark/picture |
| 574 | toolbar.leading | width | 136 | 136 | 0 | 0 | dark/flat |
| 575 | toolbar.leading | height | 132 | 132 | 0 | 0 | dark/flat |
| 576 | toolbar.trailing | width | 312 | 312 | 0 | 0 | dark/flat |
| 577 | toolbar.trailing | height | 132 | 132 | 0 | 0 | dark/flat |
| 578 | toolbar.trailing | shadow.depth | -2 | -2 | 0 | 0 | dark/flat |
| 579 | tabbar | width | 1084 | 1084 | 0 | 0 | dark/flat |
| 580 | tabbar | height | 186 | 186 | 0 | 0 | dark/flat |
| 581 | sheet | width | 1158 | 1158 | 0 | 0 | dark/flat/sheet |
| 582 | sheet | shadow.reach | 12 | 12 | 0 | 0 | dark/flat/sheet |
| 583 | sheet | height | 1353 | 1353 | 0 | 0 | dark/flat/sheet |
| 584 | alert | width | 960 | 960 | 0 | 0 | dark/flat/alert |
| 585 | alert | shadow.reach | 12 | 12 | 0 | 0 | dark/flat/alert |
| 586 | alert | height | 456 | 456 | 0 | 0 | dark/flat/alert |
| 587 | dialog | width | 720 | 720 | 0 | 0 | dark/flat/dialog |
| 588 | dialog | shadow.reach | 12 | 12 | 0 | 0 | dark/flat/dialog |
| 589 | menu | width | 750 | 750 | 0 | 0 | dark/flat/menu |
| 590 | menu | height | 753 | 753 | 0 | 0 | dark/flat/menu |
| 591 | press.button.glass | width | 277 | 277 | 0 | 0 | dark/flat |
| 592 | press.button.glass | shadow.depth | -2 | -2 | 0 | 0 | dark/flat |
| 593 | press.button.glass | ink.height | 37 | 37 | 0 | 0 | dark/flat |
| 594 | press.slider | width | 900 | 900 | 0 | 0 | dark/flat |
| 595 | press.slider [drag.slider] | width | 900 | 900 | 0 | 0 | dark/flat/drag.slider |

## Per slot (flat backdrop)

| slot | theme | box N / W | radius N / W | ink h N / W | stroke N / W | body N / W (ΔE) | edge top rows 0–3 N / W | shadow N / W | opacity N / W |
|---|---|---|---|---|---|---|---|---|---|
| button.glass.mini | dark | 201×84 / – | 40.97 / – | 33 / – | 3.23 / – | – | (40, 32, 22, 9) / – | -2 / – | – / – |
| button.glass.small | dark | 201×84 / – | 40.97 / – | 33 / – | 3.23 / – | – | (40, 32, 22, 9) / – | -2 / – | – / – |
| button.glass.regular | dark | 229×103 / 229×102 | 50.81 / 51.88 | 37 / 37 | 3.664 / 3.665 | (133, 133, 133) / (133, 133, 133) (0.06) | (37, 32, 22, 9) / (37, 32, 22, 10) | -2 / -2 | – / – |
| button.glassProminent.mini | dark | 201×84 / – | 40.79 / – | 33 / – | 3.228 / – | – | (34, 27, 18, 8) / – | -2 / – | – / – |
| button.glassProminent.small | dark | 201×84 / – | 40.79 / – | 33 / – | 3.228 / – | – | (34, 27, 18, 8) / – | -2 / – | – / – |
| button.glassProminent.regular | dark | 229×103 / 229×102 | 50.62 / 51.47 | 37 / 37 | 3.661 / 3.662 | (19, 151, 251) / (23, 152, 251) (0.28) | (33, 28, 18, 8) / (35, 26, 17, 7) | -2 / -2 | – / – |
| button.bordered.mini | dark | 130×33 / – | – / – | 33 / – | 1.354 / – | – | (0, 0, -3, -3) / – | -2.8 / – | – / – |
| button.bordered.small | dark | 130×33 / – | – / – | 33 / – | 1.354 / – | – | (0, 0, -3, -3) / – | -2.8 / – | – / – |
| button.bordered.regular | dark | 146×37 / 146×37 | – / – | 37 / 37 | 1.326 / 1.364 | (125, 125, 128) / (126, 126, 128) (0.68) | (0, 0, -2, -2) / (0, 0, -3, -4) | -2.8 / -1.9 | – / – |
| button.borderedProminent.mini | dark | 197×84 / – | 40.44 / – | 33 / – | 3.227 / – | – | (0, -0, -0, -0) / – | 0 / – | – / – |
| button.borderedProminent.small | dark | 197×84 / – | 40.44 / – | 33 / – | 3.227 / – | – | (0, -0, -0, -0) / – | 0 / – | – / – |
| button.borderedProminent.regular | dark | 225×103 / 225×102 | 50.21 / 49.53 | 37 / 37 | 3.657 / 3.649 | (0, 145, 255) / (0, 145, 255) (0) | (0, 0, 0, 0) / (0, 0, 0, 0) | 0 / 0 | – / – |
| button.plain.mini | dark | 145×37 / – | – / – | 37 / – | 1.317 / – | – | (0, 0, 75, 95) / – | 0 / – | – / – |
| button.plain.small | dark | 145×37 / – | – / – | 37 / – | 1.317 / – | – | (0, 0, 75, 95) / – | 0 / – | – / – |
| button.plain.regular | dark | 145×37 / 146×37 | – / – | 37 / 37 | 1.317 / 1.364 | (128, 128, 128) / (128, 128, 128) (0) | (0, 0, 75, 95) / (0, 0, 90, 114) | 0 / 0 | – / – |
| button.glass.destructive.mini | dark | 201×84 / – | 40.97 / – | 33 / – | 3.23 / – | – | (40, 32, 22, 9) / – | -2 / – | – / – |
| button.glass.destructive.small | dark | 201×84 / – | 40.97 / – | 33 / – | 3.23 / – | – | (40, 32, 22, 9) / – | -2 / – | – / – |
| button.glass.destructive.regular | dark | 229×103 / 229×102 | 50.81 / 51.88 | 37 / 37 | 3.664 / 3.665 | (133, 133, 133) / (132, 132, 132) (0.3) | (37, 32, 22, 9) / (37, 32, 22, 9) | -2 / -2 | – / – |
| button.glass.disabled.mini | dark | 201×84 / – | 40.97 / – | 31 / – | 3.112 / – | – | (40, 32, 22, 9) / – | -2 / – | 0.673 / – |
| button.glass.disabled.small | dark | 201×84 / – | 40.97 / – | 31 / – | 3.112 / – | – | (40, 32, 22, 9) / – | -2 / – | 0.673 / – |
| button.glass.disabled.regular | dark | 229×103 / 229×102 | 50.81 / 51.88 | 36 / 36 | 3.615 / 3.662 | (133, 133, 133) / (133, 133, 133) (0.05) | (37, 32, 22, 9) / (37, 32, 22, 10) | -2 / -2 | 0.677 / 0.664 |
| button.glassProminent.disabled.mini | dark | 201×84 / – | 40.94 / – | 31 / – | 3.112 / – | – | (39, 31, 21, 9) / – | -2 / – | 0.137 / – |
| button.glassProminent.disabled.small | dark | 201×84 / – | 40.94 / – | 31 / – | 3.112 / – | – | (39, 31, 21, 9) / – | -2 / – | 0.137 / – |
| button.glassProminent.disabled.regular | dark | 229×103 / 229×102 | 50.79 / 51.88 | 36 / 36 | 3.615 / 3.662 | (137, 137, 137) / (133, 133, 133) (1.39) | (36, 32, 22, 9) / (36, 30, 22, 10) | -2 / -2 | 0.131 / 0.097 |
| button.glass.large | dark | 277×151 / 277×150 | 75.04 / 76.26 | 37 / 37 | 3.657 / 3.665 | (133, 133, 133) / (133, 133, 133) (0.09) | (29, 32, 24, 12) / (30, 32, 25, 12) | -2 / -2 | – / – |
| button.glass.extraLarge | dark | 277×151 / – | 75.04 / – | 37 / – | 3.657 / – | – | (29, 32, 24, 12) / – | -2 / – | – / – |
| button.glassProminent.large | dark | 277×151 / 277×150 | 74.92 / 75.85 | 37 / 37 | 3.657 / 3.662 | (20, 151, 251) / (23, 152, 251) (0.32) | (26, 28, 21, 10) / (30, 29, 20, 10) | -2 / -2 | – / – |
| button.glassProminent.extraLarge | dark | 277×151 / – | 74.92 / – | 37 / – | 3.657 / – | – | (26, 28, 21, 10) / – | -2 / – | – / – |
| button.bordered.large | dark | 146×37 / 145×37 | – / – | 37 / 37 | 1.326 / 1.368 | (125, 125, 128) / (126, 126, 128) (0.68) | (0, 0, -2, -2) / (0, 0, -3, -3) | -2.8 / -1.9 | – / – |
| button.bordered.extraLarge | dark | 146×37 / – | – / – | 37 / – | 1.326 / – | – | (0, 0, -2, -2) / – | -2.8 / – | – / – |
| button.borderedProminent.large | dark | 273×151 / 273×150 | 74.5 / 73.53 | 37 / 37 | 3.657 / 3.666 | (0, 145, 255) / (0, 145, 255) (0) | (1, 0, 0, 0) / (0, -0, -0, -0) | 0 / 0 | – / – |
| button.borderedProminent.extraLarge | dark | 273×151 / – | 74.5 / – | 37 / – | 3.657 / – | – | (1, 0, 0, 0) / – | 0 / – | – / – |
| button.plain.large | dark | 145×37 / 145×37 | – / – | 37 / 37 | 1.317 / 1.34 | (128, 128, 128) / (128, 128, 128) (0) | (0, 0, 75, 95) / (0, 0, 82, 103) | 0 / 0 | – / – |
| button.plain.extraLarge | dark | 145×37 / – | – / – | 37 / – | 1.317 / – | – | (0, 0, 75, 95) / – | 0 / – | – / – |
| button.glass.destructive.large | dark | 277×151 / 277×150 | 75.04 / 76.27 | 37 / 37 | 3.657 / 3.665 | (133, 133, 133) / (132, 132, 132) (0.45) | (29, 32, 24, 12) / (30, 32, 25, 12) | -2 / -2 | – / – |
| button.glass.destructive.extraLarge | dark | 277×151 / – | 75.04 / – | 37 / – | 3.657 / – | – | (29, 32, 24, 12) / – | -2 / – | – / – |
| button.glass.disabled.large | dark | 277×151 / 277×150 | 75.04 / 76.26 | 36 / 36 | 3.653 / 3.662 | (133, 133, 133) / (133, 133, 133) (0.09) | (29, 32, 24, 12) / (30, 32, 25, 12) | -2 / -2 | 0.747 / 0.729 |
| button.glass.disabled.extraLarge | dark | 277×151 / – | 75.04 / – | 36 / – | 3.653 / – | – | (29, 32, 24, 12) / – | -2 / – | 0.747 / – |
| button.glassProminent.disabled.large | dark | 277×151 / 277×150 | 75.03 / 76.26 | 36 / 36 | 3.653 / 3.662 | (137, 137, 137) / (133, 133, 133) (1.53) | (28, 31, 24, 12) / (30, 30, 24, 13) | -2 / -2 | 0.111 / 0.076 |
| button.glassProminent.disabled.extraLarge | dark | 277×151 / – | 75.03 / – | 36 / – | 3.653 / – | – | (28, 31, 24, 12) / – | -2 / – | 0.111 / – |
| toggle.switch.off | dark | 189×84 / 189×84 | 40.9 / 41.38 | 56 / 56 | 22.28 / 22.328 | (255, 255, 255) / (255, 255, 255) (0) | (-97, -95, -95, -95) / (-96, -96, -96, -96) | 0 / 0 | – / – |
| toggle.switch.on | dark | 189×84 / 189×84 | 40.44 / 41.07 | 56 / 56 | 22.28 / 22.325 | (255, 255, 255) / (255, 255, 255) (0) | (-90, -89, -89, -89) / (-89, -89, -89, -89) | 0 / 0 | – / – |
| toggle.switch.disabled | dark | 189×84 / 189×84 | 40.73 / 41.27 | 56 / 56 | 22.282 / 22.325 | (192, 192, 192) / (191, 191, 191) (0.26) | (-45, -45, -45, -45) / (-44, -44, -44, -44) | 0 / 0 | 0.505 / 0.495 |
| slider | dark | 900×88 / 900×88 | – / – | 72 / 72 | 23.469 / 23.591 | (138, 138, 138) / (139, 139, 139) (0.33) | (-16, -16, -16, -17) / (-17, -17, -17, -17) | -0.9 / -1 | – / – |
| slider.disabled | dark | 900×72 / 900×72 | – / – | 72 / 72 | 24.674 / 25.436 | (134, 134, 134) / (134, 134, 134) (0) | (39, 54, 54, 56) / (50, 54, 55, 56) | -1 / -1 | 0.611 / 0.6 |
| picker.segmented | dark | 416×84 / 418×84 | – / – | 30 / 30 | 3.329 / 3.205 | (157, 157, 162) / (157, 157, 162) (0.02) | (-5, -1, 0, 0) / (-1, 0, 0, 1) | -2.8 / -2.8 | – / – |
| picker.segmented.disabled | dark | 416×84 / 418×84 | – / – | 29 / 28 | 3.182 / 2.547 | (143, 143, 146) / (138, 138, 142) (1.76) | (-2, -0, 0, 0) / (-0, 0, 0, 0) | -1.9 / -2.8 | 0.523 / 0.467 |
| picker.menu | dark | 240×47 / 241×47 | – / – | 47 / 47 | 1.59 / 1.903 | (128, 128, 128) / (128, 128, 128) (0) | (-4, -5, -5, -5) / (-4, -5, -5, -5) | 0 / 0 | – / – |
| picker.menu.disabled | dark | 240×47 / 241×47 | – / – | – / – | – / – | (148, 148, 150) / (148, 148, 150) (0.01) | (3, 8, 6, 7) / (3, 8, 6, 8) | 0 / 0 | 0.274 / 0.273 |
| stepper | dark | 279×96 / 279×96 | 49.18 / 48.69 | 39 / 39 | 4.666 / 4.676 | (136, 136, 137) / (136, 136, 137) (0) | (-0, -0, -0, -0) / (-0, -0, -0, -0) | 0 / 0 | – / – |
| button.glass.cjk | dark | 279×102 / 279×102 | 50.14 / 51.88 | 46 / 46 | 3.33 / 3.343 | (133, 133, 133) / (133, 133, 133) (0.01) | (42, 31, 21, 9) / (42, 31, 21, 9) | -2 / -2 | – / – |
| textfield.roundedBorder | dark | 900×102 / 900×102 | 13.31 / 13.82 | 37 / 37 | 3.354 / 3.366 | (0, 0, 0) / (0, 0, 0) (0) | (51, 0, 0, 0) / (51, 0, 0, 0) | 0 / 0 | – / – |
| textfield.roundedBorder.placeholder | dark | 900×102 / 900×102 | 13.31 / 13.82 | 37 / 37 | 3.516 / 3.469 | (0, 0, 0) / (0, 0, 0) (0) | (51, 0, 0, 0) / (51, 0, 0, 0) | 0 / 0 | – / – |
| textfield.automatic | dark | 93×37 / – | – / – | 37 / – | 1.164 / – | – | (119, 127, 127, 127) / – | 0 / – | – / – |
| textfield.cjk | dark | 510×102 / 510×102 | 13.31 / 13.82 | 46 / 46 | 3.241 / 3.236 | (0, 0, 0) / (0, 0, 0) (0) | (51, 0, 0, 0) / (51, 0, 0, 0) | 0 / 0 | – / – |
| label.cjk | dark | 412×51 / 412×51 | – / – | 51 / 51 | 1.241 / 1.26 | (128, 128, 128) / (128, 128, 128) (0) | (0, 0, 0, 75) / (0, 0, 0, 92) | 0 / 0 | – / – |
| glass.regular.rect | dark | 484×320 / 484×300 | 55.86 / 49.78 | 48 / 48 | 3.512 / 3.518 | (119, 119, 119) / (133, 133, 133) (5.4) | (0, 40, 28, 19) / (42, 30, 21, 9) | -5 / -2 | – / – |
| glass.clear.rect | dark | 484×300 / 484×300 | 47.39 / 49.41 | 39 / 39 | 3.395 / 3.379 | (154, 154, 154) / (154, 154, 154) (0) | (101, 101, 72, 30) / (101, 101, 72, 29) | 0 / 0 | – / – |
| glass.regular.capsule | dark | 484×132 / 484×132 | 65.35 / 66.92 | 47 / 47 | 3.392 / 3.392 | (133, 133, 133) / (133, 133, 133) (0.08) | (44, 31, 21, 9) / (42, 30, 21, 9) | -2 / -2 | – / – |
| glass.clear.capsule | dark | 484×132 / 484×132 | 65.37 / 66.69 | 47 / 47 | 3.386 / 3.393 | (154, 154, 154) / (154, 154, 154) (0.01) | (101, 101, 72, 30) / (101, 101, 72, 29) | 0 / 0 | – / – |
| glass.regular.circle | dark | 196×192 / 196×192 | 94.6 / 95.05 | – / – | – / – | (134, 134, 134) / (133, 133, 133) (0.19) | (22, 28, 24, 16) / (-15, 11, 13, 8) | -1.7 / -1.6 | – / – |
| glass.clear.circle | dark | 196×192 / 196×192 | 94.54 / 95.12 | – / – | – / – | (154, 154, 154) / (154, 154, 154) (0.01) | (61, 81, 78, 54) / (7, 63, 67, 48) | 0 / 0 | – / – |
| glass.container.fusion | dark | 406×192 / 400×192 | 94.62 / – | – / 192 | – / 1.929 | (132, 132, 132) / (135, 135, 135) (0.96) | (18, 28, 25, 18) / (11, 22, 19, 13) | -0.9 / 0 | – / – |
| form.grouped | dark | 1110×552 / 1110×550 | 198.73 / 199.24 | 342 / 341 | 8.228 / 8.255 | (29, 29, 31) / (28, 28, 30) (0.13) | (0, 0, 0, 0) / (0, 0, 0, 0) | 0 / 0 | – / – |
| toolbar.leading | dark | 136×132 / 136×132 | 64.42 / 65.04 | 60 / 44 | 5.064 / 6.09 | (133, 133, 133) / (133, 133, 133) (0.09) | (22, 28, 24, 14) / (-9, 12, 10, 7) | -1.7 / -1.5 | – / – |
| toolbar.trailing | dark | 312×132 / 312×132 | 65.35 / 66.92 | 64 / 50 | 4.66 / 4.398 | (133, 133, 133) / (133, 133, 133) (0.07) | (38, 32, 21, 9) / (37, 30, 21, 10) | -2 / -2 | – / – |
| searchbar | dark | 239×50 / 236×51 | – / – | 50 / 50 | 1.24 / 1.245 | (126, 126, 128) / (125, 125, 128) (0.68) | (0, 0, 0, 0) / (0, 0, 0, 0) | -1.9 / -2.8 | – / – |
| tabbar | dark | 1084×186 / 1084×186 | 92.76 / 94.51 | 111 / 97 | 6.797 / 3.504 | (125, 125, 125) / (126, 126, 126) (0.5) | (52, 39, 29, 17) / (49, 37, 28, 16) | -2 / -2 | – / – |
| sheet (sheet) | dark | 1158×1353 / 1158×1353 | 132.06 / 125.48 | 46 / 48 | 3.298 / 3.399 | (87, 87, 87) / (84, 84, 84) (1.01) | (36, 35, 23, 9) / (37, 36, 24, 11) | -7.5 / -7.7 | – / – |
| alert (alert) | dark | 960×456 / 960×456 | 99.46 / 98.64 | 280 / 302 | 5.648 / 5.113 | (93, 93, 93) / (94, 94, 94) (0.27) | (36, 23, 12, -1) / (40, 26, 14, 1) | -7.3 / -7.3 | – / – |
| dialog (dialog) | dark | 720×625 / 720×624 | – / – | 539 / 607 | 4.864 / 4.933 | (144, 144, 144) / (138, 138, 138) (1.95) | (20, 8, 0, 0) / (23, 10, 0, 0) | -14 / -13.4 | – / – |
| menu (menu) | dark | 750×753 / 750×753 | – / – | 721 / 736 | 3.385 / 2.5 | (126, 126, 126) / (131, 131, 131) (2.11) | (40, 28, 18, 6) / (31, 18, 9, -2) | -12.7 / -12.3 | – / – |
| press.button.glass | dark | 277×151 / 277×150 | 75.04 / 76.26 | 37 / 37 | 3.657 / 3.665 | (133, 133, 133) / (133, 133, 133) (0.09) | (29, 32, 24, 12) / (30, 32, 25, 12) | -2 / -2 | – / – |
| press.button.glassProminent | dark | 277×151 / 277×150 | 74.92 / 75.85 | 37 / 37 | 3.657 / 3.662 | (20, 151, 251) / (23, 152, 251) (0.32) | (26, 28, 21, 10) / (30, 29, 20, 10) | -2 / -2 | – / – |
| press.toggle.switch | dark | 189×84 / 189×84 | 40.44 / 41.09 | 56 / 56 | 22.28 / 22.326 | (255, 255, 255) / (255, 255, 255) (0) | (-90, -89, -89, -89) / (-89, -89, -89, -89) | 0 / 0 | – / – |
| press.slider | dark | 900×88 / 900×88 | – / – | 72 / 72 | 23.469 / 23.591 | (138, 138, 138) / (139, 139, 139) (0.33) | (-16, -16, -16, -17) / (-17, -17, -17, -17) | -0.9 / -1 | – / – |
| press.segmented | dark | 416×84 / 418×84 | – / – | 30 / 30 | 3.329 / 3.205 | (157, 157, 162) / (157, 157, 162) (0.02) | (-5, -1, 0, 0) / (-1, 0, 0, 1) | -2.8 / -2.8 | – / – |
| press.button.glass (press.button.glass) | dark | 325×179 / 325×176 | 90.15 / 90.44 | 43 / 43 | 4.53 / 4.362 | (182, 182, 182) / (179, 179, 179) (1.01) | (-45, 16, 21, 16) / (-3, 11, 13, 7) | -2 / -2 | – / – |
| press.button.glassProminent (press.button.glassProminent) | dark | 325×179 / 325×177 | 90.03 / 90.48 | 43 / 44 | 4.503 / 4.338 | (91, 197, 255) / (94, 190, 252) (2.19) | (-42, 13, 18, 14) / (-39, -12, 10, 12) | -2 / -2 | – / – |
| press.toggle.switch (press.toggle.switch) | dark | 226×152 / 226×149 | 86.73 / 85.92 | 102 / 101 | 12.04 / 13.617 | (49, 191, 84) / (49, 191, 84) (0.11) | (-57, -60, -18, 2) / (-61, -64, -0, 4) | -3.5 / -3.7 | – / – |
| press.slider (drag.slider) | dark | 900×149 / 900×144 | – / – | 114 / 111 | 10.808 / 12.679 | (130, 131, 131) / (132, 132, 132) (0.46) | (-12, -37, -30, 5) / (-40, -35, 4, 23) | -0.9 / -1 | – / – |
| press.segmented (press.segmented) | dark | 416×157 / 418×155 | – / – | 136 / 133 | 3.63 / 2.421 | (123, 124, 125) / (124, 124, 126) (0.33) | (-30, -30, 0, 15) / (-15, -32, -9, 19) | -3.8 / -4 | – / – |
| button.glass.mini | light | 201×88 / – | 44.32 / – | 33 / – | 3.228 / – | – | (-78, -89, 29, 26) / – | -2 / – | – / – |
| button.glass.small | light | 201×88 / – | 44.32 / – | 33 / – | 3.228 / – | – | (-78, -89, 29, 26) / – | -2 / – | – / – |
| button.glass.regular | light | 229×107 / 229×106 | 54.06 / 54.12 | 37 / 37 | 3.665 / 3.666 | (193, 193, 193) / (193, 193, 193) (0.07) | (-78, -89, 23, 26) / (-78, -88, 24, 26) | -2 / -2 | – / – |
| button.glassProminent.mini | light | 201×88 / – | 43.92 / – | 33 / – | 3.23 / – | – | (-3, -18, 38, 31) / – | -2 / – | – / – |
| button.glassProminent.small | light | 201×88 / – | 43.92 / – | 33 / – | 3.23 / – | – | (-3, -18, 38, 31) / – | -2 / – | – / – |
| button.glassProminent.regular | light | 229×107 / 229×106 | 53.6 / 52.99 | 37 / 37 | 3.659 / 3.662 | (0, 121, 231) / (1, 126, 239) (2.06) | (-1, -18, 36, 32) / (-11, -22, 35, 25) | -2 / -2 | – / – |
| button.bordered.mini | light | 130×33 / – | – / – | 33 / – | 1.358 / – | – | (0, 0, -9, -11) / – | -0.9 / – | – / – |
| button.bordered.small | light | 130×33 / – | – / – | 33 / – | 1.358 / – | – | (0, 0, -9, -11) / – | -0.9 / – | – / – |
| button.bordered.regular | light | 146×37 / 146×37 | – / – | 37 / 37 | 1.32 / 1.364 | (127, 127, 128) / (126, 126, 128) (0.69) | (0, 0, -7, -8) / (0, 0, -8, -10) | -0.9 / -1.9 | – / – |
| button.borderedProminent.mini | light | 197×84 / – | 40.44 / – | 33 / – | 3.227 / – | – | (0, 0, 0, 0) / – | 0 / – | – / – |
| button.borderedProminent.small | light | 197×84 / – | 40.44 / – | 33 / – | 3.227 / – | – | (0, 0, 0, 0) / – | 0 / – | – / – |
| button.borderedProminent.regular | light | 225×103 / 225×102 | 50.21 / 49.53 | 37 / 37 | 3.657 / 3.649 | (0, 136, 255) / (0, 136, 255) (0) | (1, 0, 0, 0) / (0, 0, 0, 0) | 0 / 0 | – / – |
| button.plain.mini | light | 145×37 / – | – / – | 37 / – | 1.325 / – | – | (0, 0, -76, -96) / – | 0 / – | – / – |
| button.plain.small | light | 145×37 / – | – / – | 37 / – | 1.325 / – | – | (0, 0, -76, -96) / – | 0 / – | – / – |
| button.plain.regular | light | 145×37 / 146×37 | – / – | 37 / 37 | 1.325 / 1.37 | (128, 128, 128) / (128, 128, 128) (0) | (0, 0, -76, -96) / (0, 0, -91, -115) | 0 / 0 | – / – |
| button.glass.destructive.mini | light | 201×88 / – | 44.32 / – | 33 / – | 3.228 / – | – | (-78, -89, 29, 26) / – | -2 / – | – / – |
| button.glass.destructive.small | light | 201×88 / – | 44.32 / – | 33 / – | 3.228 / – | – | (-78, -89, 29, 26) / – | -2 / – | – / – |
| button.glass.destructive.regular | light | 229×107 / 229×106 | 54.06 / 54.12 | 37 / 37 | 3.665 / 3.67 | (193, 193, 193) / (193, 193, 193) (0.07) | (-78, -89, 23, 26) / (-78, -88, 23, 25) | -2 / -2 | – / – |
| button.glass.disabled.mini | light | 201×88 / – | 44.32 / – | 32 / – | 3.196 / – | – | (-78, -89, 29, 26) / – | -2 / – | 0.874 / – |
| button.glass.disabled.small | light | 201×88 / – | 44.32 / – | 32 / – | 3.196 / – | – | (-78, -89, 29, 26) / – | -2 / – | 0.874 / – |
| button.glass.disabled.regular | light | 229×107 / 229×106 | 54.06 / 54.12 | 36 / 36 | 3.618 / 3.667 | (193, 193, 193) / (193, 193, 193) (0.07) | (-78, -89, 23, 26) / (-78, -88, 24, 26) | -2 / -2 | 0.882 / 0.881 |
| button.glassProminent.disabled.mini | light | 201×88 / – | 44.41 / – | 32 / – | 3.204 / – | – | (-62, -67, 31, 27) / – | -2 / – | 0.391 / – |
| button.glassProminent.disabled.small | light | 201×88 / – | 44.41 / – | 32 / – | 3.204 / – | – | (-62, -67, 31, 27) / – | -2 / – | 0.391 / – |
| button.glassProminent.disabled.regular | light | 229×107 / 229×106 | 54.17 / 54.12 | 36 / 36 | 3.581 / 3.667 | (180, 180, 180) / (193, 193, 193) (3.41) | (-62, -67, 26, 28) / (-78, -88, 23, 25) | -2 / -2 | 0.392 / 0.476 |
| button.glass.large | light | 277×155 / 277×154 | 78.38 / 78.36 | 37 / 37 | 3.658 / 3.666 | (194, 194, 194) / (193, 193, 193) (0.2) | (-78, -88, -9, 22) / (-77, -85, -10, 23) | -2 / -2 | – / – |
| button.glass.extraLarge | light | 277×155 / – | 78.38 / – | 37 / – | 3.658 / – | – | (-78, -88, -9, 22) / – | -2 / – | – / – |
| button.glassProminent.large | light | 277×155 / 277×154 | 77.92 / 77.18 | 37 / 37 | 3.657 / 3.662 | (0, 121, 231) / (1, 126, 239) (2.06) | (1, -14, 20, 31) / (-5, -19, 24, 28) | -2 / -2 | – / – |
| button.glassProminent.extraLarge | light | 277×155 / – | 77.92 / – | 37 / – | 3.657 / – | – | (1, -14, 20, 31) / – | -2 / – | – / – |
| button.bordered.large | light | 146×37 / 145×37 | – / – | 37 / 37 | 1.32 / 1.367 | (127, 127, 128) / (126, 126, 128) (0.69) | (0, 0, -7, -8) / (0, 0, -7, -8) | -0.9 / -1.9 | – / – |
| button.bordered.extraLarge | light | 146×37 / – | – / – | 37 / – | 1.32 / – | – | (0, 0, -7, -8) / – | -0.9 / – | – / – |
| button.borderedProminent.large | light | 273×151 / 273×150 | 74.5 / 73.53 | 37 / 37 | 3.657 / 3.666 | (0, 136, 255) / (0, 136, 255) (0) | (3, 0, 0, 0) / (0, 0, 0, 0) | 0 / 0 | – / – |
| button.borderedProminent.extraLarge | light | 273×151 / – | 74.5 / – | 37 / – | 3.657 / – | – | (3, 0, 0, 0) / – | 0 / – | – / – |
| button.plain.large | light | 145×37 / 145×37 | – / – | 37 / 37 | 1.325 / 1.364 | (128, 128, 128) / (128, 128, 128) (0) | (0, 0, -76, -96) / (0, 0, -82, -104) | 0 / 0 | – / – |
| button.plain.extraLarge | light | 145×37 / – | – / – | 37 / – | 1.325 / – | – | (0, 0, -76, -96) / – | 0 / – | – / – |
| button.glass.destructive.large | light | 277×155 / 277×154 | 78.38 / 78.36 | 37 / 37 | 3.658 / 3.67 | (194, 194, 194) / (193, 193, 193) (0.2) | (-78, -88, -9, 22) / (-77, -85, -10, 22) | -2 / -2 | – / – |
| button.glass.destructive.extraLarge | light | 277×155 / – | 78.38 / – | 37 / – | 3.658 / – | – | (-78, -88, -9, 22) / – | -2 / – | – / – |
| button.glass.disabled.large | light | 277×155 / 277×154 | 78.38 / 78.36 | 36 / 36 | 3.66 / 3.667 | (194, 194, 194) / (193, 193, 193) (0.21) | (-78, -88, -9, 22) / (-77, -85, -10, 23) | -2 / -2 | 0.93 / 0.929 |
| button.glass.disabled.extraLarge | light | 277×155 / – | 78.38 / – | 36 / – | 3.66 / – | – | (-78, -88, -9, 22) / – | -2 / – | 0.93 / – |
| button.glassProminent.disabled.large | light | 277×155 / 277×154 | 78.46 / 78.36 | 36 / 36 | 3.66 / 3.667 | (181, 181, 181) / (193, 193, 193) (3.26) | (-63, -67, -1, 24) / (-77, -85, -10, 22) | -2 / -2 | 0.401 / 0.49 |
| button.glassProminent.disabled.extraLarge | light | 277×155 / – | 78.46 / – | 36 / – | 3.66 / – | – | (-63, -67, -1, 24) / – | -2 / – | 0.401 / – |
| toggle.switch.off | light | 189×84 / 189×84 | 41.63 / 41.59 | 56 / 56 | 22.28 / 22.328 | (255, 255, 255) / (255, 255, 255) (0) | (-146, -147, -147, -147) / (-148, -148, -148, -148) | 0 / 0 | – / – |
| toggle.switch.on | light | 189×84 / 189×84 | 40.44 / 41.07 | 56 / 56 | 22.28 / 22.325 | (255, 255, 255) / (255, 255, 255) (0) | (-98, -95, -95, -95) / (-95, -95, -95, -95) | 0 / 0 | – / – |
| toggle.switch.disabled | light | 189×84 / 189×84 | 40.76 / 41.27 | 56 / 56 | 22.281 / 22.325 | (192, 192, 192) / (191, 191, 191) (0.26) | (-49, -48, -48, -48) / (-48, -48, -48, -48) | 0 / 0 | 0.502 / 0.498 |
| slider | light | 900×88 / 900×88 | – / – | 72 / 72 | 24.491 / 26.215 | (115, 115, 115) / (116, 116, 116) (0.37) | (6, 6, 6, 6) / (6, 6, 5, 5) | -0.9 / -1 | – / – |
| slider.disabled | light | 900×72 / 899×72 | – / – | 72 / 72 | 27.495 / 28.954 | (122, 122, 122) / (122, 122, 122) (0.01) | (51, 66, 67, 68) / (62, 66, 67, 68) | -1 / -1 | 0.607 / 0.605 |
| picker.segmented | light | 416×84 / 418×84 | – / – | 84 / 84 | 3.215 / 2.898 | (126, 126, 127) / (126, 126, 128) (0.6) | (101, 121, 123, 124) / (118, 125, 125, 125) | -1.9 / -1.9 | – / – |
| picker.segmented.disabled | light | 416×84 / 418×84 | – / – | 84 / 84 | 3.485 / 1.974 | (127, 127, 128) / (126, 126, 128) (0.69) | (52, 61, 62, 62) / (50, 53, 54, 54) | -0.9 / -1.9 | 0.503 / 0.409 |
| picker.menu | light | 240×47 / 241×47 | – / – | 47 / 47 | 1.59 / 1.903 | (128, 128, 128) / (128, 128, 128) (0) | (-7, -10, -10, -10) / (-7, -10, -10, -11) | 0 / 0 | – / – |
| picker.menu.disabled | light | 240×47 / 241×47 | – / – | – / – | – / – | (116, 116, 117) / (115, 115, 116) (0.19) | (-2, -7, -6, -5) / (-2, -7, -5, -6) | 0 / 0 | 0.158 / 0.165 |
| stepper | light | 279×96 / 279×96 | 50.39 / 48.92 | 39 / 39 | 4.666 / 4.68 | (122, 122, 123) / (121, 121, 122) (0.39) | (0, 0, 0, 0) / (0, 0, 0, 0) | 0 / 0 | – / – |
| button.glass.cjk | light | 279×106 / 279×106 | 53.5 / 54.12 | 47 / 47 | 3.334 / 3.348 | (194, 194, 194) / (193, 193, 193) (0.12) | (-79, -90, 33, 26) / (-79, -89, 34, 25) | -2 / -2 | – / – |
| textfield.roundedBorder | light | 900×102 / 900×102 | 13.31 / 13.91 | 37 / 37 | 3.354 / 3.366 | (255, 255, 255) / (255, 255, 255) (0) | (-51, 0, 0, 0) / (-51, 0, 0, 0) | 0 / 0 | – / – |
| textfield.roundedBorder.placeholder | light | 900×102 / 900×102 | 13.31 / 13.91 | 37 / 37 | 3.515 / 3.499 | (255, 255, 255) / (255, 255, 255) (0) | (-51, 0, 0, 0) / (-51, 0, 0, 0) | 0 / 0 | – / – |
| textfield.automatic | light | 93×37 / – | – / – | 37 / – | 1.17 / – | – | (-119, -128, -128, -128) / – | 0 / – | – / – |
| textfield.cjk | light | 510×102 / 510×102 | 13.31 / 13.91 | 46 / 46 | 3.241 / 3.236 | (255, 255, 255) / (255, 255, 255) (0) | (-51, 0, 0, 0) / (-51, 0, 0, 0) | 0 / 0 | – / – |
| label.cjk | light | 412×51 / 412×51 | – / – | 51 / 51 | 1.243 / 1.264 | (128, 128, 128) / (128, 128, 128) (0) | (0, 0, 0, -75) / (0, 0, 0, -75) | 0 / 0 | – / – |
| glass.regular.rect | light | 484×304 / 484×304 | 51.17 / 51.92 | 48 / 48 | 3.512 / 3.517 | (198, 198, 198) / (193, 193, 193) (1.25) | (-85, -95, 30, 22) / (-79, -89, 35, 25) | -5 / -2 | – / – |
| glass.clear.rect | light | 484×300 / 484×300 | 47.39 / 49.41 | 39 / 39 | 3.396 / 3.379 | (154, 154, 154) / (154, 154, 154) (0) | (101, 101, 72, 30) / (101, 101, 72, 29) | 0 / 0 | – / – |
| glass.regular.capsule | light | 484×136 / 484×136 | 68.62 / 69.17 | 47 / 47 | 3.388 / 3.392 | (194, 194, 194) / (193, 193, 193) (0.2) | (-80, -90, 35, 25) / (-79, -89, 35, 25) | -2 / -2 | – / – |
| glass.clear.capsule | light | 484×132 / 484×132 | 65.37 / 66.69 | 47 / 47 | 3.387 / 3.392 | (154, 154, 154) / (154, 154, 154) (0.01) | (101, 101, 72, 30) / (101, 101, 72, 29) | 0 / 0 | – / – |
| glass.regular.circle | light | 196×196 / 196×196 | 97.8 / 98.03 | – / – | – / – | (194, 194, 194) / (193, 193, 193) (0.31) | (-77, -87, -38, -13) / (-75, -82, -66, -24) | -1.6 / -1.5 | – / – |
| glass.clear.circle | light | 196×192 / 196×192 | 94.54 / 95.12 | – / – | – / – | (154, 154, 154) / (154, 154, 154) (0.01) | (61, 81, 78, 54) / (7, 63, 67, 48) | 0 / 0 | – / – |
| glass.container.fusion | light | 406×196 / 402×192 | 97.81 / 94.64 | 132 / – | 2.068 / – | (194, 194, 194) / (193, 193, 193) (0.23) | (-75, -86, -49, -18) / (-14, 11, 13, 9) | -0.9 / 0 | – / – |
| form.grouped | light | 1110×552 / 1110×549 | 198.74 / 197.97 | 342 / 341 | 6.687 / 6.678 | (254, 254, 254) / (255, 255, 255) (0.06) | (0, 0, 0, 0) / (0, 0, 0, 0) | 0 / 0 | – / – |
| toolbar.leading | light | 136×136 / 136×136 | 67.65 / 68.03 | 60 / 46 | 4.889 / 6.083 | (193, 193, 193) / (193, 193, 193) (0.04) | (-77, -86, -37, -12) / (-76, -84, -60, -22) | -1.6 / -1.4 | – / – |
| toolbar.trailing | light | 312×136 / 312×136 | 68.62 / 69.17 | 64 / 50 | 4.567 / 4.391 | (194, 194, 194) / (193, 193, 193) (0.19) | (-79, -90, 26, 26) / (-78, -88, 25, 25) | -2 / -2 | – / – |
| searchbar | light | 239×50 / 236×51 | – / – | 50 / 50 | 5.796 / 5.604 | (127, 127, 128) / (126, 126, 128) (0.69) | (0, 0, 0, 0) / (0, 0, 0, 0) | -0.9 / -1.9 | – / – |
| tabbar | light | 1084×190 / 1084×190 | 96.07 / 96.71 | 112 / 98 | 6.59 / 3.639 | (188, 188, 188) / (189, 189, 189) (0.22) | (-74, -84, 41, 31) / (-74, -84, 40, 30) | -2 / -2 | – / – |
| sheet (sheet) | light | 1158×1353 / 1158×1353 | 129.6 / 124.23 | 46 / 48 | 3.298 / 3.399 | (184, 184, 184) / (188, 188, 188) (1.15) | (18, 23, 14, 5) / (19, 25, 17, 7) | -27.5 / -26.6 | – / – |
| alert (alert) | light | 960×456 / 960×456 | 97.95 / 97.4 | 280 / 302 | 3.196 / 3.299 | (179, 179, 179) / (176, 176, 176) (0.74) | (42, 33, 26, 16) / (47, 37, 29, 19) | -27.4 / -26.2 | – / – |
| dialog (dialog) | light | 720×625 / 720×624 | 97.76 / 97.27 | 417 / 416 | 4.856 / 6.103 | (185, 185, 185) / (180, 180, 180) (1.22) | (48, 39, 31, 22) / (53, 44, 36, 27) | -32.2 / -32.7 | – / – |
| menu (menu) | light | 750×753 / 750×753 | 163.85 / 97.22 | 363 / 363 | 3.395 / 3.433 | (203, 203, 203) / (199, 199, 199) (0.96) | (30, 22, 14, 5) / (41, 32, 24, 15) | -31.3 / -31.8 | – / – |
| press.button.glass | light | 277×155 / 277×154 | 78.38 / 78.36 | 37 / 37 | 3.658 / 3.666 | (194, 194, 194) / (193, 193, 193) (0.2) | (-78, -88, -9, 22) / (-77, -85, -10, 23) | -2 / -2 | – / – |
| press.button.glassProminent | light | 277×155 / 277×154 | 77.92 / 77.18 | 37 / 37 | 3.657 / 3.662 | (0, 121, 231) / (1, 126, 239) (2.06) | (1, -14, 20, 31) / (-5, -19, 24, 28) | -2 / -2 | – / – |
| press.toggle.switch | light | 189×84 / 189×84 | 40.44 / 41.09 | 56 / 56 | 22.28 / 22.325 | (255, 255, 255) / (255, 255, 255) (0) | (-98, -95, -95, -95) / (-95, -95, -95, -95) | 0 / 0 | – / – |
| press.slider | light | 900×88 / 900×88 | – / – | 72 / 72 | 24.491 / 26.216 | (115, 115, 115) / (116, 116, 116) (0.37) | (6, 6, 6, 6) / (6, 6, 5, 5) | -0.9 / -1 | – / – |
| press.segmented | light | 416×84 / 418×84 | – / – | 84 / 84 | 3.215 / 2.898 | (126, 126, 127) / (126, 126, 128) (0.6) | (101, 121, 123, 124) / (118, 125, 125, 125) | -1.9 / -1.9 | – / – |
| press.button.glass (press.button.glass) | light | 325×181 / 325×180 | 91.12 / 92.67 | 43 / 43 | 4.114 / 4.282 | (223, 223, 223) / (220, 220, 220) (0.61) | (-112, -102, -10, 15) / (-105, -112, -38, 2) | -2 / -2 | – / – |
| press.button.glassProminent (press.button.glassProminent) | light | 325×181 / 325×180 | 90.66 / 91.46 | 43 / 43 | 4.438 / 4.372 | (84, 176, 255) / (84, 180, 246) (2.62) | (-66, -68, -0, 18) / (-64, -74, -28, 7) | -2 / -2 | – / – |
| press.toggle.switch (press.toggle.switch) | light | 219×145 / 220×143 | 80.41 / 80.26 | 97 / 97 | 9.476 / 9.791 | (59, 202, 95) / (59, 202, 95) (0.03) | (-67, -71, -27, -6) / (-72, -74, -10, -5) | -4.1 / -4.2 | – / – |
| press.slider (drag.slider) | light | 900×142 / 900×138 | – / – | 114 / 111 | 13.629 / 13.565 | (126, 126, 126) / (128, 128, 128) (0.52) | (-11, -35, -28, 7) / (-38, -33, 6, 25) | -1.2 / -1.2 | – / – |
| press.segmented (press.segmented) | light | 416×157 / 418×155 | – / – | 136 / 133 | 3.491 / 2.42 | (124, 124, 124) / (125, 125, 126) (0.57) | (-31, -30, -0, 14) / (-15, -33, -10, 18) | -3.8 / -4 | – / – |

## Sides (flat backdrop): highlight, dark line, colours parting, shadow

Per side, native / web: `hi` the outer 2pt's brightest lift over the face, `line` the outermost point against the backdrop, `tint` blue − red over the outer 2pt less the face's, `chroma` the largest |blue − red| there, `shift` (pt) red's lift centred less blue's, the shadow outside: deepest level @ how far out (pt), reach (pt), and `face` the shape 8 to 12pt in against the backdrop.

| slot | theme | side | hi N / W | line N / W | tint N / W | chroma N / W | shift N / W | shadow N / W | face N / W |
|---|---|---|---|---|---|---|---|---|---|
| button.glass.regular | dark | top | 41.5 / 42.4 | 26 / 26 | -0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 4 / 5.9 |
| button.glass.regular | dark | bottom | 39.6 / 41.7 | 25 / 25 | 0 / 0 | 0 / 0 | 0 / 0 | -2@2.33 r2.33 / -2@3 r3 | 23.6 / 22.7 |
| button.glass.regular | dark | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.2 / 5 |
| button.glass.regular | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.2 / 5 |
| button.glassProminent.regular | dark | top | 35.9 / 34.9 | 20.1 / 20.5 | -3 / -1.7 | 7.7 / 4 | -0.07 / -0.09 | 0@12 r0 / 0@12 r0 | 2.2 / 4.7 |
| button.glassProminent.regular | dark | bottom | 36.1 / 34.9 | 19.9 / 20.5 | -1 / -1.7 | 5.7 / 4 | -0.25 / -0.09 | -2@2.33 r2.33 / -2@3 r3 | 20.5 / 21.6 |
| button.glassProminent.regular | dark | left | 0.2 / 0 | -75.2 / -77 | -77.3 / -76 | 232 / 228 | – / – | 0@12 r0 / 0@12 r0 | 2.2 / 3.7 |
| button.glassProminent.regular | dark | right | 0.2 / 0 | -75.2 / -77 | -77.3 / -76 | 232 / 228 | – / – | 0@12 r0 / 0@12 r0 | 2.2 / 3.7 |
| button.bordered.regular | dark | top | 0.9 / 1.2 | -3.4 / -2.6 | -63.9 / -65.3 | 71.7 / 73.3 | – / – | -2.8@12 r12 / -1.9@11.67 r11.67 | – / – |
| button.bordered.regular | dark | bottom | 0.1 / 0 | -4.2 / -3.8 | 11.3 / 11.5 | 27.6 / 28.1 | 0.6 / – | -2.8@11 r11 / -1.9@11 r11 | – / – |
| button.bordered.regular | dark | left | 1.6 / 1.6 | -5.9 / -5.9 | -24.5 / -24.5 | 147 / 147 | – / – | -2.8@12 r12 / -1.9@12 r12 | -3.9 / -3.3 |
| button.bordered.regular | dark | right | 0 / -0.4 | -5.9 / -5.9 | 187.2 / 187.5 | 252 / 253 | – / – | -2.8@12 r12 / -1.9@12 r12 | -3.9 / -3.4 |
| button.borderedProminent.regular | dark | top | 0 / 0 | -5.9 / -5.9 | -0.1 / 0 | 0.4 / 0 | – / – | 0@12 r0 / 0@12 r0 | -5.9 / -4.8 |
| button.borderedProminent.regular | dark | bottom | 0 / 0 | -5.9 / -5.9 | -0.1 / 0 | 0.4 / 0 | – / – | 0@12 r0 / 0@12 r0 | 13.4 / 13.7 |
| button.borderedProminent.regular | dark | left | 0.1 / 0.6 | -5.9 / -5.9 | -0.3 / -1.2 | 2 / 7 | – / – | 0@12 r0 / 0@12 r0 | -5.9 / -5.9 |
| button.borderedProminent.regular | dark | right | 0.1 / 0.6 | -5.9 / -5.9 | -0.3 / -1.2 | 2 / 7 | – / – | 0@12 r0 / 0@12 r0 | -5.9 / -5.9 |
| button.plain.regular | dark | top | -31.4 / -32 | 18.4 / 18.5 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | – / – |
| button.plain.regular | dark | bottom | 15.5 / 14.1 | 44.7 / 44.7 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | – / – |
| button.plain.regular | dark | left | 0 / 0 | 53 / 53 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 44.6 / 42 |
| button.plain.regular | dark | right | 127 / 127 | 121 / 56 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 48.2 / 48.3 |
| button.glass.destructive.regular | dark | top | 41.5 / 42.4 | 26 / 25 | -0.3 / 0 | 1.9 / 0 | 0.02 / 0 | 0@12 r0 / 0@12 r0 | 4 / 4.3 |
| button.glass.destructive.regular | dark | bottom | 39.6 / 41.4 | 25 / 24 | 0 / 0 | 0 / 0 | 0 / 0 | -2@2.33 r2.33 / -2@3 r3 | 23.6 / 10.6 |
| button.glass.destructive.regular | dark | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.2 / 4 |
| button.glass.destructive.regular | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.2 / 4 |
| button.glass.disabled.regular | dark | top | 41.5 / 42.4 | 26 / 26 | -0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 4 / 5.4 |
| button.glass.disabled.regular | dark | bottom | 39.6 / 41.7 | 25 / 25 | 0 / 0 | 0 / 0 | 0 / 0 | -2@2.33 r2.33 / -2@3 r3 | 13.4 / 12.1 |
| button.glass.disabled.regular | dark | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.2 / 5 |
| button.glass.disabled.regular | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.2 / 5 |
| button.glassProminent.disabled.regular | dark | top | 40.5 / 40.5 | 30 / 26 | -0.2 / 0 | 1 / 0 | 0.01 / 0 | 0@12 r0 / 0@12 r0 | 8 / 5.4 |
| button.glassProminent.disabled.regular | dark | bottom | 38.6 / 40.8 | 29 / 26 | 0 / 0 | 0 / 0 | 0 / 0 | -2@2.33 r2.33 / -2@3 r3 | 17.4 / 12.1 |
| button.glassProminent.disabled.regular | dark | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 8.2 / 5 |
| button.glassProminent.disabled.regular | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 8.2 / 5 |
| button.glass.large | dark | top | 32.8 / 33.4 | 27 / 27.2 | -0.2 / 0 | 1.2 / 0 | 0.01 / 0 | 0@12 r0 / 0@12 r0 | 4 / 5 |
| button.glass.large | dark | bottom | 30.8 / 32.6 | 26.1 / 26.2 | -0 / 0 | 0 / 0 | -0 / 0 | -2@2.33 r2.33 / -2@2.67 r3 | 6 / 5 |
| button.glass.large | dark | left | 0 / 0 | -77 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.7 / 5 |
| button.glass.large | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.7 / 5 |
| button.glassProminent.large | dark | top | 29.8 / 33.7 | 21.1 / 21.3 | -5.4 / -1.6 | 22.3 / 3.7 | -0.37 / -0.1 | 0@12 r0 / 0@12 r0 | 2.2 / 3.7 |
| button.glassProminent.large | dark | bottom | 29.6 / 33.1 | 20.9 / 21.3 | -3.5 / -1.6 | 20.5 / 4.1 | -0.52 / -0.12 | -2@2.33 r2.33 / -2@2.67 r3 | 2.4 / 3.7 |
| button.glassProminent.large | dark | left | 0.2 / 0 | -76.2 / -77 | -77.3 / -76 | 232 / 228 | – / – | 0@12 r0 / 0@12 r0 | 2.2 / 3.7 |
| button.glassProminent.large | dark | right | 0.2 / 0 | -75.2 / -77 | -77.3 / -76 | 232 / 228 | – / – | 0@12 r0 / 0@12 r0 | 2.2 / 3.7 |
| button.bordered.large | dark | top | 0.9 / 1 | -3.4 / -2.6 | -63.9 / -62.9 | 71.7 / 71 | – / – | -2.8@12 r12 / -1.9@12 r12 | – / – |
| button.bordered.large | dark | bottom | 0.1 / -0 | -4.2 / -3.8 | 11.3 / 13.5 | 27.6 / 29.6 | 0.6 / – | -2.8@12 r12 / -1.9@12 r12 | – / – |
| button.bordered.large | dark | left | 1.6 / 0 | -5.9 / -6 | -24.5 / -3.5 | 147 / 21 | – / – | -2.8@12 r12 / -1.9@12 r12 | -3.9 / -3.2 |
| button.bordered.large | dark | right | 0 / 0 | -5.9 / -5.9 | 187.2 / 187.5 | 252 / 253 | – / – | -2.8@12 r12 / -1.9@12 r12 | -3.9 / -3.5 |
| button.borderedProminent.large | dark | top | 0.6 / 0 | -5.9 / -5.9 | -4.3 / 0 | 25.5 / 0 | – / – | 0@12 r0 / 0@12 r0 | -5.9 / -5.9 |
| button.borderedProminent.large | dark | bottom | 0.6 / 0 | -5.9 / -5.9 | -4.3 / 0 | 25.5 / 0 | – / – | 0@12 r0 / 0@12 r0 | -5.9 / -5.9 |
| button.borderedProminent.large | dark | left | 0 / 0.6 | -5.9 / -5.9 | 0 / -1.2 | 0 / 7 | – / – | 0@12 r0 / 0@12 r0 | -5.9 / -5.9 |
| button.borderedProminent.large | dark | right | 0 / 0.6 | -5.9 / -5.9 | 0 / -1.2 | 0 / 7 | – / – | 0@12 r0 / 0@12 r0 | -5.9 / -5.9 |
| button.plain.large | dark | top | -31.4 / -30.8 | 18.4 / 18.4 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | – / – |
| button.plain.large | dark | bottom | 15.5 / 14.8 | 44.7 / 44.7 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | – / – |
| button.plain.large | dark | left | 0 / 0 | 53 / 117 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 44.6 / 45.9 |
| button.plain.large | dark | right | 127 / 127 | 121 / 120 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 48.2 / 48.2 |
| button.glass.destructive.large | dark | top | 32.7 / 33.5 | 27 / 26.2 | -0 / 0 | 0.2 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 4 / 4 |
| button.glass.destructive.large | dark | bottom | 30.8 / 32.4 | 26.1 / 25.2 | -0 / 0 | 0 / 0 | -0 / 0 | -2@2.33 r2.33 / -2@2.67 r3 | 6 / 4 |
| button.glass.destructive.large | dark | left | 0 / 0 | -77 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.7 / 4 |
| button.glass.destructive.large | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.7 / 4 |
| button.glass.disabled.large | dark | top | 32.8 / 33.4 | 27 / 27.2 | -0.2 / 0 | 1.2 / 0 | 0.01 / 0 | 0@12 r0 / 0@12 r0 | 4 / 5 |
| button.glass.disabled.large | dark | bottom | 30.8 / 32.6 | 26.1 / 26.2 | -0 / 0 | 0 / 0 | -0 / 0 | -2@2.33 r2.33 / -2@2.67 r3 | 6 / 5 |
| button.glass.disabled.large | dark | left | 0 / 0 | -77 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.7 / 5 |
| button.glass.disabled.large | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.7 / 5 |
| button.glassProminent.disabled.large | dark | top | 31.7 / 32.6 | 30.9 / 26.7 | -0 / 0 | 0.2 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 8 / 5 |
| button.glassProminent.disabled.large | dark | bottom | 29.8 / 32.5 | 29.9 / 26.7 | 0 / 0 | 0 / 0 | 0 / 0 | -2@2.33 r2.33 / -2@2.67 r3 | 10 / 5 |
| button.glassProminent.disabled.large | dark | left | 0 / 0 | -77 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 8.7 / 5 |
| button.glassProminent.disabled.large | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 8.7 / 5 |
| toggle.switch.off | dark | top | -56.5 / -56.8 | 32.2 / 31.4 | 1.8 / 3 | 1.8 / 3 | – / – | 0@12 r0 / 0@12 r0 | 110.1 / 109.7 |
| toggle.switch.off | dark | bottom | -56.5 / -56.8 | 32.2 / 31.4 | 1.8 / 3 | 1.8 / 3 | – / – | 0@12 r0 / 0@12 r0 | 110.1 / 109.7 |
| toggle.switch.off | dark | left | -94.8 / -95.6 | 31.2 / 30.2 | 3 / 4.7 | 3 / 5 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| toggle.switch.off | dark | right | 0 / 0 | 31.2 / 30.2 | 0 / -0.3 | 0 / 2 | – / – | 0@12 r0 / 0@12 r0 | 32.2 / 31.4 |
| toggle.switch.on | dark | top | -53 / -52.8 | 38 / 38 | 23.8 / 23.7 | 23.8 / 23.7 | – / – | 0@12 r0 / 0@12 r0 | 111.1 / 111 |
| toggle.switch.on | dark | bottom | -53 / -52.9 | 38 / 38 | 23.8 / 23.8 | 23.8 / 23.8 | – / – | 0@12 r0 / 0@12 r0 | 111.1 / 110.9 |
| toggle.switch.on | dark | left | 0 / 0 | 37.8 / 35.7 | -0.2 / -0.5 | 1 / 3 | – / – | 0@12 r0 / 0@12 r0 | 38 / 38 |
| toggle.switch.on | dark | right | -89 / -89 | 37.8 / 35.7 | 39.8 / 39.5 | 40 / 40 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| toggle.switch.disabled | dark | top | -26.6 / -26.3 | 19.4 / 18.7 | 11.9 / 11.9 | 11.9 / 11.9 | – / – | 0@12 r0 / 0@12 r0 | 56 / 55 |
| toggle.switch.disabled | dark | bottom | -26.6 / -26.4 | 19.4 / 18.7 | 11.9 / 11.9 | 11.9 / 11.9 | – / – | 0@12 r0 / 0@12 r0 | 56 / 55 |
| toggle.switch.disabled | dark | left | 0 / 0 | 18.9 / 17.7 | 0 / -0.2 | 0 / 1 | – / – | 0@12 r0 / 0@12 r0 | 19.4 / 18.7 |
| toggle.switch.disabled | dark | right | -44.6 / -44.3 | 18.9 / 17.7 | 20 / 19.8 | 20 / 20 | – / – | 0@12 r0 / 0@12 r0 | 64 / 63 |
| slider | dark | top | 0 / 0 | 116.1 / 127 | 0 / 0 | 0 / 0 | – / – | -6.1@1 r7 / -7@1 r5.67 | 127 / 127 |
| slider | dark | bottom | 0 / 0 | 115.9 / 127 | 0 / 0 | 0 / 0 | – / – | -9@1 r8.67 / -10@1 r7.67 | 127 / 127 |
| slider | dark | left | 0 / 0 | 42 / 14.6 | 0 / 1 | 0 / 6 | – / – | -6@2 r7.33 / -7@1.33 r7 | 127 / 127 |
| slider | dark | right | 0 / 0 | 42 / 15 | 0 / 0 | 0 / 0 | – / – | -7@1 r7 / -7@1.33 r7 | 127 / 127 |
| slider.disabled | dark | top | 0 / 0 | 58.3 / 63 | 0 / 0 | 0 / 0 | – / – | -3@1.67 r4.67 / -3@2 r4 | 64 / 63 |
| slider.disabled | dark | bottom | 0 / 0 | 58.3 / 63 | 0 / 0 | 0 / 0 | – / – | -4.8@1 r6.67 / -5@1.33 r6 | 64 / 63 |
| slider.disabled | dark | left | 0 / 0 | 21 / 7.6 | 0 / 0.5 | 0 / 3 | – / – | -4@1 r5.33 / -4@1 r4.67 | 64 / 63 |
| slider.disabled | dark | right | 0 / 0 | 21 / 7 | 0 / 0 | 0 / 0 | – / – | -3@3 r5 / -4@1 r4.67 | 64 / 63 |
| picker.segmented | dark | top | -3.6 / -3.2 | 12 / 16.1 | -0.5 / -0.4 | 0.9 / 0.6 | – / – | -2.8@2 r2 / -2.8@2 r2 | 36.6 / 34.3 |
| picker.segmented | dark | bottom | -3.6 / -3.2 | 12 / 15.7 | -0.5 / -0.4 | 0.9 / 0.6 | – / – | -2.8@2 r2 / -2.8@2 r2 | 43 / 42.9 |
| picker.segmented | dark | left | 129.8 / 116.8 | 84.1 / 25.3 | -2 / 0.7 | 3 / 1 | -0 / 0 | -2.8@12 r12 / -2.8@12 r12 | 60.5 / 52 |
| picker.segmented | dark | right | 125.3 / 93.8 | 14.1 / 70.1 | -1.8 / 0.7 | 2.8 / 1.8 | -0 / 0 | -2.8@10.67 r10.67 / -2.8@11 r11 | 25.8 / 15.8 |
| picker.segmented.disabled | dark | left | 65.9 / 46.8 | 42.1 / 8.3 | -1.3 / 0.8 | 2 / 1 | 0 / 0 | -1.9@12 r12 / -2.8@12 r12 | 30.2 / 19.2 |
| picker.segmented.disabled | dark | right | 52.7 / 37.7 | 64 / 26.9 | -0.8 / 0.2 | 1.7 / 0.8 | -0 / 0 | -1.9@11 r11 / -2.8@11 r11 | 8.2 / 4.6 |
| picker.menu | dark | top | -0.2 / -0.2 | -2.8 / -2.9 | 31.2 / 33.1 | 52.7 / 55 | – / – | -0.4@3 r0 / -0.4@3 r0 | – / – |
| picker.menu | dark | bottom | -0.1 / -0.1 | -2.1 / -2.2 | 13.1 / 15 | 23.6 / 26.8 | – / – | 0@12 r0 / 0@12 r0 | – / – |
| picker.menu | dark | left | -0.4 / -0.4 | -5.9 / -5.9 | 193.7 / 193.7 | 255 / 255 | – / – | 0@12 r0 / 0@12 r0 | -2.3 / -2.3 |
| picker.menu | dark | right | 0 / -0.5 | -3.4 / -6.2 | 54.7 / 168.8 | 140 / 231 | – / – | 0@12 r0 / 0@12 r0 | -0.3 / 0 |
| picker.menu.disabled | dark | left | 32.2 / 32.2 | 16.1 / 16.1 | 2.2 / 2.2 | 3 / 3 | -0 / -0 | 0@12 r0 / 0@12 r0 | 12.3 / 12.3 |
| picker.menu.disabled | dark | right | 18.1 / 30.1 | 4 / 31.2 | 0.3 / 1.5 | 1 / 2 | 0 / -0 | 0@12 r0 / 0@12 r0 | 0.2 / 0 |
| stepper | dark | left | 0 / 0 | 124 / 101 | 0 / 0 | 0 / 0 | – / – | 8.1@12 r0 / 8.1@12 r0 | 127 / 127 |
| stepper | dark | right | 0 / 0 | 31.1 / 99.1 | 0.2 / 0.2 | 1 / 1 | – / – | 8.1@12 r0 / 8.1@12 r0 | 127 / 127 |
| button.glass.cjk | dark | top | 42 / 42.7 | 26 / 26 | -0.3 / 0 | 2 / 0 | 0.02 / 0 | 0@12 r0 / 0@12 r0 | 15 / 19.6 |
| button.glass.cjk | dark | bottom | 40 / 42 | 25 / 25 | 0 / 0 | 0 / 0 | 0 / 0 | -2@2.33 r2.33 / -2@3 r3 | 36.9 / 33.6 |
| button.glass.cjk | dark | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.2 / 5 |
| button.glass.cjk | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.2 / 5 |
| textfield.roundedBorder | dark | top | 51 / 51 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -128 / -128 |
| textfield.roundedBorder | dark | bottom | 51 / 51 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -128 / -128 |
| textfield.roundedBorder | dark | left | 51 / 51 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -105.1 / -105.1 |
| textfield.roundedBorder | dark | right | 51 / 51 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -128 / -128 |
| textfield.roundedBorder.placeholder | dark | top | 51 / 51 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -128 / -128 |
| textfield.roundedBorder.placeholder | dark | bottom | 51 / 51 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -128 / -128 |
| textfield.roundedBorder.placeholder | dark | left | 51 / 51 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -101.7 / -101.5 |
| textfield.roundedBorder.placeholder | dark | right | 51 / 51 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -128 / -128 |
| textfield.cjk | dark | top | 51 / 51 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -103.2 / -100.2 |
| textfield.cjk | dark | bottom | 51 / 51 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -98.7 / -100.2 |
| textfield.cjk | dark | left | 51 / 51 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -13.4 / -48.1 |
| textfield.cjk | dark | right | 51 / 51 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -128 / -128 |
| label.cjk | dark | top | 41.6 / 41.4 | 57.4 / 57.4 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | – / – |
| label.cjk | dark | bottom | 15.7 / 15.6 | 37.1 / 37.1 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | – / – |
| label.cjk | dark | left | 58.5 / 54.8 | 127 / 127 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 79 / 80.9 |
| label.cjk | dark | right | 49.2 / 49.2 | 23 / 70 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 39.8 / 39.9 |
| glass.regular.rect | dark | top | 41.1 / 40.7 | 10.5 / 26 | 0 / 0 | 0 / 0 | 0 / 0 | -1@5 r0 / 0@12 r0 | -11 / 5 |
| glass.regular.rect | dark | bottom | 40.6 / 41 | 10.5 / 26 | 0.2 / 0 | 0.2 / 0 | -0 / 0 | -8@1.67 r12 / -2@3 r3 | -9 / 5 |
| glass.regular.rect | dark | left | 0 / 0 | -85 / -77 | 0 / 0 | 0 / 0 | – / – | -4@2 r7.33 / 0@12 r0 | -10 / 5 |
| glass.regular.rect | dark | right | 0 / 0 | -85 / -77 | 0 / 0 | 0 / 0 | – / – | -4@2 r7.33 / 0@12 r0 | -10 / 5 |
| glass.clear.rect | dark | top | 94 / 93.3 | 98 / 98 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.rect | dark | bottom | 94 / 93.3 | 98 / 98 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.rect | dark | left | 0 / 0 | -76 / -76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.rect | dark | right | 0 / 0 | -76 / -76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.regular.capsule | dark | top | 42 / 40.7 | 26 / 26 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 4 / 5 |
| glass.regular.capsule | dark | bottom | 40 / 41 | 25 / 26 | 0 / 0 | 0 / 0 | 0 / 0 | -2@2.33 r2.33 / -2@3 r3 | 6 / 5 |
| glass.regular.capsule | dark | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.6 / 5 |
| glass.regular.capsule | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.6 / 5 |
| glass.clear.capsule | dark | top | 94 / 93.3 | 98 / 98 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.capsule | dark | bottom | 94 / 93.3 | 98 / 98 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.capsule | dark | left | 0 / 0 | -76 / -76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.capsule | dark | right | 0 / 0 | -76 / -76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.regular.circle | dark | top | 41 / 40.7 | 26 / 26 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 4 / 5 |
| glass.regular.circle | dark | bottom | 39 / 41 | 25 / 26 | 0 / 0 | 0 / 0 | 0 / 0 | -2@2.33 r2.33 / -2@2 r2 | 6 / 5 |
| glass.regular.circle | dark | left | 0 / 0 | -77 / -76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.9 / 5 |
| glass.regular.circle | dark | right | 0 / 0 | -77 / -76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.9 / 5 |
| glass.clear.circle | dark | top | 94 / 93.3 | 98 / 98 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.circle | dark | bottom | 94 / 93.3 | 98 / 98 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.circle | dark | left | 0 / 0 | -77 / -75 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.circle | dark | right | 0 / 0 | -77 / -75 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 26 / 26 |
| form.grouped | dark | top | 0 / 0 | -99.9 / -99.9 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | -99.9 / -99.9 |
| form.grouped | dark | bottom | 0 / 0 | -99.9 / -99.9 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | -99.9 / -99.9 |
| form.grouped | dark | left | 0 / 0 | -99.9 / -99.9 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | -99.9 / -99.9 |
| form.grouped | dark | right | 0 / 0 | -99.9 / -99.9 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | -99.9 / -99.9 |
| toolbar.leading | dark | top | 40 / 39.7 | 26 / 26 | -0.3 / 0 | 2 / 0 | 0.02 / 0 | 0@8 r0 / 0@8 r0 | 4 / 5 |
| toolbar.leading | dark | bottom | 38 / 40 | 25 / 26 | 0 / 0 | 0 / 0 | 0 / 0 | -2@2.33 r2.33 / -2@1.33 r1.33 | 16.1 / 5 |
| toolbar.leading | dark | left | 0 / 0 | -76 / -76 | 0 / 0 | 0 / 0 | – / – | 0@7.33 r0 / 0@7.33 r0 | 61.2 / 5 |
| toolbar.leading | dark | right | 0 / 0 | -76 / -76 | 0 / 0 | 0 / 0 | – / – | 0@7.33 r0 / 0@7.33 r0 | 54.8 / 5 |
| toolbar.trailing | dark | top | 42 / 40.7 | 26 / 26 | -0.3 / 0 | 2 / 0 | 0.02 / 0 | 0@8 r0 / 0@8 r0 | 5 / 5 |
| toolbar.trailing | dark | bottom | 40 / 41 | 25 / 26 | 0 / 0 | 0 / 0 | 0 / 0 | -2@2.33 r2.33 / -2@3 r3 | 6 / 5 |
| toolbar.trailing | dark | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.6 / 5 |
| toolbar.trailing | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.6 / 5 |
| searchbar | dark | bottom | 20.6 / 18.3 | 27.5 / 24 | 0.8 / 0.5 | 1.6 / 1 | 0 / -0 | -1.9@12 r12 / -2.8@12 r12 | – / – |
| searchbar | dark | left | 128.9 / 129.8 | 49.1 / 23.2 | -1.8 / -2.5 | 2 / 3 | -0 / 0 | -1.9@12 r12 / -2.8@12 r12 | 13.7 / 3 |
| searchbar | dark | right | 65.4 / 66.3 | 63.5 / 59.6 | 4.8 / 3.2 | 5 / 5 | -0 / 0 | -1.9@12 r12 / -2.8@12 r12 | 27.6 / -2.8 |
| tabbar | dark | top | 42 / 40.7 | 26 / 26 | -0.3 / 0 | 2 / 0 | 0.02 / 0 | 0@9 r0 / 0@9 r0 | 4.2 / 5 |
| tabbar | dark | bottom | 40 / 41 | 25 / 26 | 0 / 0 | 0 / 0 | 0 / 0 | -2@2.33 r2.33 / -2@3 r3 | 6 / 5 |
| tabbar | dark | left | 5.5 / 5.2 | -76 / -77 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -30 / -27 |
| tabbar | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.8 / 5 |
| sheet (sheet) | dark | top | 34.2 / 35 | 43.5 / 41.3 | 0.2 / 0 | 0.2 / 0 | -0 / 0 | -3.5@1.33 r11 / -2.7@3.67 r9 | 19.5 / 17.3 |
| sheet (sheet) | dark | bottom | 45.8 / 45.8 | 40.5 / 38.3 | -0.2 / 0 | 1 / 0 | 0.01 / 0 | -7.5@2.67 r8 / -7.7@1 r8 | 21.8 / 21.2 |
| sheet (sheet) | dark | left | 0 / 0 | -51.5 / -48.7 | 0 / 0 | 0 / 0 | – / – | -5.5@1 r7.33 / -4.7@2.67 r7.33 | 20.5 / 17.3 |
| sheet (sheet) | dark | right | 0 / 0.5 | -51.5 / -48.7 | 0 / 0 | 0 / 0 | – / – | -5.5@1 r7.33 / -4.7@2.67 r7.33 | 20.5 / 17.7 |
| alert (alert) | dark | top | 46.3 / 48 | 39.8 / 41.7 | 0 / 0 | 0 / 0 | 0 / 0 | -2.3@4 r9.33 / -2.3@3.67 r9 | 15.7 / 17.7 |
| alert (alert) | dark | bottom | 45.8 / 48.7 | 39.8 / 42.7 | 0 / 0 | 0 / 0 | 0 / 0 | -7.3@1 r12 / -7.3@1 r12 | 16.7 / 18.1 |
| alert (alert) | dark | left | 0 / 0 | -51.3 / -48.3 | 0 / 0 | 0 / 0 | – / – | -4.3@3 r12 / -4.3@2.67 r12 | 16.6 / 17.7 |
| alert (alert) | dark | right | 0 / 0.5 | -51.3 / -48.3 | 0 / 0 | 0 / 0 | – / – | -4.3@3 r12 / -4.3@2.67 r12 | 16.6 / 18 |
| dialog (dialog) | dark | top | 43.6 / 44 | 10 / 10.6 | 0 / 0 | 0 / 0 | 0 / 0 | -5@1.67 r12 / -4.4@2.33 r10.67 | -12.5 / -11.4 |
| dialog (dialog) | dark | bottom | 43.2 / 44 | 10 / 11.6 | 0 / 0 | 0 / 0 | 0 / 0 | -13@2.33 r12 / -13.4@1 r12 | -10 / -10.4 |
| dialog (dialog) | dark | left | 0.3 / 0 | -88 / -92.4 | -0.2 / 0 | 1 / 0 | – / – | -9@1.33 r12 / -8.4@1.67 r12 | -11.2 / -11.4 |
| dialog (dialog) | dark | right | 0.4 / 0 | -88 / -92.4 | 0 / 0 | 0 / 0 | – / – | -9@1.33 r12 / -8.4@1.67 r12 | -11.2 / -10.4 |
| menu (menu) | dark | top | 44.3 / 44 | 11.6 / 11.7 | 0 / 0 | 0 / 0 | 0 / 0 | -3.7@1.67 r6.67 / -3.3@2.33 r7.67 | -11.1 / -1.8 |
| menu (menu) | dark | bottom | 43.8 / 44 | 11.6 / 12.7 | 0 / 0 | 0 / 0 | 0 / 0 | -11.7@2.33 r12 / -12.3@1 r12 | -8.7 / -9.3 |
| menu (menu) | dark | left | 2 / 0 | -84.8 / -89.5 | -0.2 / 0 | 1 / 0 | – / – | -7.7@1 r12 / -6.4@1.67 r12 | -8.6 / -7.5 |
| menu (menu) | dark | right | 0 / 0.5 | -86.7 / -91.3 | -0.2 / -0.7 | 1 / 2 | – / – | -7.7@1.33 r12 / -7.3@1.67 r12 | -8.6 / -7.5 |
| press.button.glass | dark | top | 32.7 / 33.4 | 27 / 27.2 | -0 / 0 | 0.2 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 4 / 5 |
| press.button.glass | dark | bottom | 30.8 / 32.6 | 26.1 / 26.2 | -0 / 0 | 0 / 0 | -0 / 0 | -2@2.33 r2.33 / -2@2.67 r3 | 6 / 5 |
| press.button.glass | dark | left | 0 / 0 | -77 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.7 / 5 |
| press.button.glass | dark | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 4.7 / 5 |
| press.button.glassProminent | dark | top | 29.8 / 33.7 | 21.1 / 21.3 | -5.4 / -1.6 | 22.3 / 3.7 | -0.37 / -0.1 | 0@12 r0 / 0@12 r0 | 2.2 / 3.7 |
| press.button.glassProminent | dark | bottom | 29.6 / 33.1 | 20.9 / 21.3 | -3.5 / -1.6 | 20.5 / 4.1 | -0.52 / -0.12 | -2@2.33 r2.33 / -2@2.67 r3 | 2.4 / 3.7 |
| press.button.glassProminent | dark | left | 0.2 / 0 | -75.2 / -77 | -77.3 / -76 | 232 / 228 | – / – | 0@12 r0 / 0@12 r0 | 2.2 / 3.7 |
| press.button.glassProminent | dark | right | 0.2 / 0 | -76.2 / -77 | -77.3 / -76 | 232 / 228 | – / – | 0@12 r0 / 0@12 r0 | 2.2 / 3.7 |
| press.toggle.switch | dark | top | -55.1 / -53.4 | 38 / 38 | 24.8 / 24 | 24.8 / 24 | – / – | 0@12 r0 / 0@12 r0 | 114.6 / 112.9 |
| press.toggle.switch | dark | bottom | -55.1 / -53.5 | 38 / 38 | 24.8 / 24 | 24.8 / 24 | – / – | 0@12 r0 / 0@12 r0 | 114.6 / 112.9 |
| press.toggle.switch | dark | left | 0 / 0 | 32.7 / 24.3 | -2 / -2.3 | 12 / 14 | 0 / 0 | 0@12 r0 / 0@12 r0 | 38 / 38 |
| press.toggle.switch | dark | right | -87.7 / -89 | 6.2 / 24.3 | 31.3 / 37.7 | 39.5 / 40 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| press.slider | dark | top | 0 / 0 | 116.1 / 127 | 0 / 0 | 0 / 0 | – / – | -6.3@1 r6.67 / -7@1 r5.67 | 127 / 127 |
| press.slider | dark | bottom | 0 / 0 | 115.9 / 127 | 0 / 0 | 0 / 0 | – / – | -9@1 r8.67 / -10@1 r7.67 | 127 / 127 |
| press.slider | dark | left | 0 / 0 | 42 / 14.6 | 0 / 1 | 0 / 6 | – / – | -7@1 r7.33 / -7@1.33 r7 | 127 / 127 |
| press.slider | dark | right | 0 / 0 | 42 / 15 | 0 / 0 | 0 / 0 | – / – | -7@1 r7 / -7@1.33 r7 | 127 / 127 |
| press.segmented | dark | top | 0 / 0 | 29.1 / 30.4 | -0 / 0 | 0 / 0 | – / – | -2.8@2 r2 / -2.8@2 r2 | 38 / 36.8 |
| press.segmented | dark | bottom | 0 / 0 | 29.1 / 30.4 | -0 / 0 | 0 / 0 | – / – | -2.8@2 r2 / -2.8@2 r2 | 54 / 54.2 |
| press.segmented | dark | left | 0 / 0 | 20.3 / 18.3 | -0.2 / -0.2 | 1 / 1 | – / – | -2.8@12 r12 / -2.8@12 r12 | 30.4 / 30.4 |
| press.segmented | dark | right | 0 / 0 | 20.3 / 18.3 | -0.2 / -0.2 | 1 / 1 | – / – | -2.8@12 r12 / -2.8@12 r12 | 30.4 / 30.4 |
| press.button.glass (press.button.glass) | dark | top | 27 / 18.7 | 68.6 / 53.5 | -0 / 0 | 0.1 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 56 / 49.4 |
| press.button.glass (press.button.glass) | dark | bottom | 25.2 / 18.8 | 67.7 / 11.2 | -0 / 0 | 0.1 / 0 | 0 / 0 | -2@2.33 r2.67 / -2@3 r3.33 | 57.1 / 49.4 |
| press.button.glass (press.button.glass) | dark | left | -1.3 / 0.2 | -77 / -59 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 46.9 / 47.7 |
| press.button.glass (press.button.glass) | dark | right | -0.5 / 0.2 | -77 / -62 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 46.3 / 47.4 |
| press.button.glassProminent (press.button.glassProminent) | dark | top | 23.9 / 18.6 | 6.1 / 6.4 | -21.8 / -20.5 | 117.3 / 123.6 | – / -0.97 | 0@12 r0 / 0@12 r0 | 53.1 / 45.2 |
| press.button.glassProminent (press.button.glassProminent) | dark | bottom | 22.7 / 16.6 | 4.9 / 43 | -20.3 / -4.9 | 117 / 37.1 | – / -0.76 | -2@2 r2.33 / -2@3 r3.33 | 53 / 45.3 |
| press.button.glassProminent (press.button.glassProminent) | dark | left | -1.2 / -0.3 | -76.2 / -52 | -59.8 / -82.5 | 186 / 165.5 | – / – | 0@12 r0 / 0@12 r0 | 43.2 / 43.4 |
| press.button.glassProminent (press.button.glassProminent) | dark | right | -1.4 / -0.1 | -76.2 / -52.1 | -60.7 / -77 | 187.5 / 165.3 | – / – | 0@12 r0 / 0@12 r0 | 42.6 / 43.5 |
| press.toggle.switch (press.toggle.switch) | dark | top | 22.9 / 25.1 | -29.6 / -36.5 | 6.2 / 6.4 | 21.1 / 29.3 | 0.08 / 0.06 | 0@12 r0 / 0@12 r0 | 5 / 6.9 |
| press.toggle.switch (press.toggle.switch) | dark | bottom | 17.1 / 22.2 | -35.1 / -39 | 7.1 / 6 | 21.5 / 27.6 | – / 0.07 | -25@5 r12 / -24.7@5.67 r11.67 | 39.1 / 40.7 |
| press.toggle.switch (press.toggle.switch) | dark | left | 3.2 / 5.1 | 6.2 / 13.5 | -8.3 / -3.3 | 36.3 / 24.8 | -0.07 / -0.2 | 0@12 r0 / 0@12 r0 | 4.2 / 0.2 |
| press.toggle.switch (press.toggle.switch) | dark | right | -3.2 / 2.5 | -68 / -66 | 0.2 / 0 | 1 / 0 | – / – | -25@1 r7.67 / -24@1.33 r7 | 12.4 / 10.8 |
| press.slider (drag.slider) | dark | top | 28.5 / 33 | -42.3 / -41 | 0.1 / 0 | 0.2 / 0 | -0 / 0 | 0@12 r0 / 0@12 r0 | -14.8 / -15.1 |
| press.slider (drag.slider) | dark | bottom | 27 / 26.5 | -41.7 / -33 | 0 / 0 | 0.1 / 0 | 0 / 0 | -25@6 r12 / -25@5.33 r11.33 | 13 / 13 |
| press.slider (drag.slider) | dark | left | -4.1 / -1.8 | -72 / -61 | 0 / 0 | 0 / 0 | – / – | -25@1 r8 / -24@2 r7.67 | 12.5 / 13 |
| press.slider (drag.slider) | dark | right | -4.7 / -1.8 | -67 / -61 | 0 / 0 | 0 / 0 | – / – | -25@1.33 r8 / -24@2 r7.67 | 12.6 / 13 |
| press.segmented (press.segmented) | dark | top | 25 / 27.2 | -40.9 / -39 | 10.2 / 9.8 | 31.9 / 33 | 0.24 / 0.1 | 0@12 r0 / 0@12 r0 | -9 / -9.3 |
| press.segmented (press.segmented) | dark | bottom | 21 / 27.1 | -42.3 / -43 | 12.1 / 9.2 | 36.4 / 31 | 0.36 / 0.1 | -6@7 r11 / -6@6.33 r11.67 | -1.6 / -1.8 |
| press.segmented (press.segmented) | dark | left | -1.1 / 1.2 | -57.9 / -68.9 | 5.8 / -1.5 | 10.7 / 4 | 0.03 / – | -8.8@2.33 r12 / -6.9@1 r12 | -2.8 / -2.8 |
| press.segmented (press.segmented) | dark | right | -2.2 / 1.2 | -57.9 / -68.9 | 1.2 / -2.3 | 13.5 / 9 | -0.28 / – | -8.8@2.33 r12 / -6.9@1 r12 | -2.6 / -2.8 |
| button.glass.regular | light | top | 32.5 / 32.9 | -24 / -24 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 64 / 65 |
| button.glass.regular | light | bottom | 29.8 / 30.2 | -25 / -25 | 0.2 / 0 | 0.2 / 0 | -0 / 0 | -2@1.67 r1.67 / -2@2.33 r2.33 | 58.5 / 56.7 |
| button.glass.regular | light | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 64.4 / 65 |
| button.glass.regular | light | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 64.4 / 65 |
| button.glassProminent.regular | light | top | 40 / 35 | -43.1 / -43.1 | -20 / -26.2 | 113.6 / 113.8 | -0.62 / -0.51 | 0@12 r0 / 0@12 r0 | -25.6 / -20.4 |
| button.glassProminent.regular | light | bottom | 39.9 / 35 | -43.2 / -43.1 | -20.7 / -26.2 | 114.9 / 113.8 | -0.61 / -0.51 | -2@1.67 r1.67 / -2@2.33 r2.33 | -18.2 / -14.1 |
| button.glassProminent.regular | light | left | 0 / 0 | -53.9 / -53.9 | -28.8 / -29.5 | 117 / 113 | – / – | 0@12 r0 / 0@12 r0 | -25.3 / -20.4 |
| button.glassProminent.regular | light | right | 0 / 0 | -53.9 / -53.9 | -28.8 / -29.5 | 117 / 113 | – / – | 0@12 r0 / 0@12 r0 | -25.3 / -20.4 |
| button.bordered.regular | light | top | 3.2 / 3.1 | -3 / -3.8 | -64.3 / -65.3 | 72.2 / 73.3 | – / – | -0.9@12 r0 / -1.9@11.67 r11.67 | – / – |
| button.bordered.regular | light | bottom | 0.2 / 0.1 | -6.2 / -6.8 | 11.4 / 11.5 | 27.8 / 28.1 | – / – | -0.9@11 r0 / -1.9@11 r11 | – / – |
| button.bordered.regular | light | left | 6.8 / 5.2 | -12.3 / -12.3 | -24.7 / -24.5 | 148 / 147 | – / – | -0.9@12 r0 / -1.9@12 r12 | -4.9 / -5.4 |
| button.bordered.regular | light | right | 0 / -0.4 | -12.3 / -12.3 | 188.7 / 187.5 | 254 / 253 | – / – | -0.9@12 r0 / -1.9@12 r12 | -5.3 / -5.9 |
| button.borderedProminent.regular | light | top | 0 / 0 | -12.3 / -12.3 | -0.1 / 0 | 0.4 / 0 | – / – | 0@12 r0 / 0@12 r0 | -12.3 / -11.2 |
| button.borderedProminent.regular | light | bottom | 0 / 0 | -12.3 / -12.3 | -0.1 / 0 | 0.4 / 0 | – / – | 0@12 r0 / 0@12 r0 | 7.9 / 8.2 |
| button.borderedProminent.regular | light | left | 0.1 / 0.6 | -12.3 / -12.3 | -0.3 / -1.2 | 2 / 7 | – / – | 0@12 r0 / 0@12 r0 | -12.3 / -12.3 |
| button.borderedProminent.regular | light | right | 0.1 / 0.6 | -12.3 / -12.3 | -0.3 / -1.2 | 2 / 7 | – / – | 0@12 r0 / 0@12 r0 | -12.3 / -12.3 |
| button.plain.regular | light | top | 36.6 / 37.2 | -23.4 / -23.4 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | – / – |
| button.plain.regular | light | bottom | 0.6 / 1.3 | -59.8 / -60.1 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | – / – |
| button.plain.regular | light | left | 74 / 75 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -45 / -42.2 |
| button.plain.regular | light | right | 0 / -2 | -128 / -128 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | -48.7 / -48.7 |
| button.glass.destructive.regular | light | top | 32.5 / 31.9 | -24 / -24 | -0.1 / 0 | 0.8 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 64 / 65 |
| button.glass.destructive.regular | light | bottom | 29.8 / 29.2 | -25 / -25 | 0 / 0 | 0 / 0 | 0 / 0 | -2@1.67 r1.67 / -2@2.33 r2.33 | 58.5 / 59.8 |
| button.glass.destructive.regular | light | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 64.4 / 65 |
| button.glass.destructive.regular | light | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 64.4 / 65 |
| button.glass.disabled.regular | light | top | 32.5 / 32.9 | -24 / -24 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 64 / 65 |
| button.glass.disabled.regular | light | bottom | 29.8 / 30.2 | -25 / -25 | 0.2 / 0 | 0.2 / 0 | -0 / 0 | -2@1.67 r1.67 / -2@2.33 r2.33 | 63.7 / 61.7 |
| button.glass.disabled.regular | light | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 64.4 / 65 |
| button.glass.disabled.regular | light | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 64.4 / 65 |
| button.glassProminent.disabled.regular | light | top | 34.7 / 32 | -15 / -24 | -0.1 / 0 | 0.8 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 51 / 65 |
| button.glassProminent.disabled.regular | light | bottom | 31.2 / 32 | 70 / -25 | 0 / 0 | 0 / 0 | 0 / 0 | -2@2.33 r2.33 / -2@2.33 r2.33 | 42.9 / 61.7 |
| button.glassProminent.disabled.regular | light | left | 0 / 0 | -54 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 51 / 65 |
| button.glassProminent.disabled.regular | light | right | 0 / 0 | -54 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 51 / 65 |
| button.glass.large | light | top | 24 / 23.6 | -24 / -23 | -0 / 0 | 0.3 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 64 / 65 |
| button.glass.large | light | bottom | 22 / 22.9 | -25 / -23.8 | -0 / 0 | 0.1 / 0 | -0 / 0 | -2@1.67 r1.67 / -2@2 r2.33 | 67 / 65 |
| button.glass.large | light | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65 / 65 |
| button.glass.large | light | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65 / 65 |
| button.glassProminent.large | light | top | 30.4 / 33.6 | -43.1 / -42.2 | -23.4 / -29 | 134.4 / 125.3 | -0.69 / -0.57 | 0@12 r0 / 0@12 r0 | -25.6 / -20.4 |
| button.glassProminent.large | light | bottom | 30.2 / 32.8 | -43.2 / -42 | -24 / -30.1 | 135.2 / 129.6 | -0.69 / -0.59 | -2@1.67 r1.67 / -2@2 r2.33 | -24.8 / -20.4 |
| button.glassProminent.large | light | left | 0 / 0 | -53.9 / -53.9 | -28.8 / -29.5 | 117 / 113 | – / – | 0@12 r0 / 0@12 r0 | -24.9 / -20.4 |
| button.glassProminent.large | light | right | 0 / 0 | -53.9 / -53.9 | -28.8 / -29.5 | 117 / 113 | – / – | 0@12 r0 / 0@12 r0 | -24.9 / -20.4 |
| button.bordered.large | light | top | 3.2 / 3 | -3 / -3.8 | -64.3 / -63 | 72.2 / 71.1 | – / – | -0.9@12 r0 / -1.9@12 r12 | – / – |
| button.bordered.large | light | bottom | 0.2 / 0 | -6.2 / -6.8 | 11.4 / 13.5 | 27.8 / 29.5 | – / – | -0.9@12 r0 / -1.9@12 r12 | – / – |
| button.bordered.large | light | left | 6.8 / 0 | -12.3 / -12.4 | -24.7 / -3.5 | 148 / 21 | – / – | -0.9@12 r0 / -1.9@12 r12 | -4.9 / -5.7 |
| button.bordered.large | light | right | 0 / 0 | -12.3 / -12.3 | 188.7 / 187.5 | 254 / 253 | – / – | -0.9@12 r0 / -1.9@12 r12 | -5.3 / -5.9 |
| button.borderedProminent.large | light | top | 1.2 / 0 | -12.3 / -12.3 | -4.3 / 0 | 25.5 / 0 | – / – | 0@12 r0 / 0@12 r0 | -12.3 / -12.3 |
| button.borderedProminent.large | light | bottom | 1.2 / 0 | -12.3 / -12.3 | -4.3 / 0 | 25.5 / 0 | – / – | 0@12 r0 / 0@12 r0 | -12.3 / -12.3 |
| button.borderedProminent.large | light | left | 0 / 0.6 | -12.3 / -12.3 | 0 / -1.2 | 0 / 7 | – / – | 0@12 r0 / 0@12 r0 | -12.3 / -12.3 |
| button.borderedProminent.large | light | right | 0 / 0.6 | -12.3 / -12.3 | 0 / -1.2 | 0 / 7 | – / – | 0@12 r0 / 0@12 r0 | -12.3 / -12.3 |
| button.plain.large | light | top | 36.6 / 36 | -23.4 / -23.4 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | – / – |
| button.plain.large | light | bottom | 0.6 / 0 | -59.8 / -59.4 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | – / – |
| button.plain.large | light | left | 74 / 11 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -45 / -46.2 |
| button.plain.large | light | right | 0 / 0 | -128 / -128 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | -48.7 / -48.7 |
| button.glass.destructive.large | light | top | 24 / 22.6 | -24 / -23 | -0 / 0 | 0.2 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 64 / 65 |
| button.glass.destructive.large | light | bottom | 22 / 21.9 | -25 / -23.8 | -0 / 0 | 0.1 / 0 | -0 / 0 | -2@1.67 r1.67 / -2@2 r2.33 | 67 / 65 |
| button.glass.destructive.large | light | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65 / 65 |
| button.glass.destructive.large | light | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65 / 65 |
| button.glass.disabled.large | light | top | 24 / 23.6 | -24 / -23 | -0 / 0 | 0.3 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 64 / 65 |
| button.glass.disabled.large | light | bottom | 22 / 22.9 | -25 / -23.8 | -0 / 0 | 0.1 / 0 | -0 / 0 | -2@1.67 r1.67 / -2@2 r2.33 | 67 / 65 |
| button.glass.disabled.large | light | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65 / 65 |
| button.glass.disabled.large | light | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65 / 65 |
| button.glassProminent.disabled.large | light | top | 26.7 / 22.3 | 70.8 / -23 | -0 / 0 | 0.2 / 0 | -0 / 0 | 0@12 r0 / 0@12 r0 | 51 / 65 |
| button.glassProminent.disabled.large | light | bottom | 23.3 / 22.3 | 70.8 / -23.8 | -0 / 0 | 0.3 / 0 | -0 / 0 | -2@2.33 r2.33 / -2@2 r2.33 | 54 / 65 |
| button.glassProminent.disabled.large | light | left | 0 / 0 | -54 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 51.3 / 65 |
| button.glassProminent.disabled.large | light | right | 0 / 0 | -54 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 51.3 / 65 |
| toggle.switch.off | light | top | -87.5 / -87.8 | -19.9 / -20.9 | 1.2 / 1.2 | 1.2 / 1.2 | – / – | 0@12 r0 / 0@12 r0 | 100.8 / 100.3 |
| toggle.switch.off | light | bottom | -87.5 / -87.9 | -19.9 / -20.9 | 1.2 / 1.2 | 1.2 / 1.2 | – / – | 0@12 r0 / 0@12 r0 | 100.8 / 100.3 |
| toggle.switch.off | light | left | -146.9 / -146.9 | -19.9 / -20.9 | 2 / 2 | 2 / 2 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| toggle.switch.off | light | right | 0 / 1 | -19.9 / -20.9 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | -19.9 / -20.9 |
| toggle.switch.on | light | top | -56.7 / -56.5 | 31.8 / 31.8 | 22 / 22 | 22 / 22 | – / – | 0@12 r0 / 0@12 r0 | 110 / 109.8 |
| toggle.switch.on | light | bottom | -56.7 / -56.6 | 31.8 / 31.8 | 22 / 22 | 22 / 22 | – / – | 0@12 r0 / 0@12 r0 | 110 / 109.8 |
| toggle.switch.on | light | left | 0 / 0 | 31.3 / 29.9 | -0.2 / -0.3 | 1 / 2 | – / – | 0@12 r0 / 0@12 r0 | 31.8 / 31.8 |
| toggle.switch.on | light | right | -95.2 / -95.2 | 31.3 / 29.9 | 36.8 / 36.7 | 37 / 37 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| toggle.switch.disabled | light | top | -28.5 / -28.2 | 16.2 / 15.5 | 10.7 / 10.7 | 10.7 / 10.7 | – / – | 0@12 r0 / 0@12 r0 | 55.5 / 54.4 |
| toggle.switch.disabled | light | bottom | -28.5 / -28.3 | 16.2 / 15.5 | 10.7 / 10.7 | 10.7 / 10.7 | – / – | 0@12 r0 / 0@12 r0 | 55.5 / 54.4 |
| toggle.switch.disabled | light | left | 0 / 0 | 15.8 / 14.6 | 0 / -0.2 | 0 / 1 | – / – | 0@12 r0 / 0@12 r0 | 16.2 / 15.5 |
| toggle.switch.disabled | light | right | -47.8 / -47.5 | 15.8 / 14.6 | 18 / 17.8 | 18 / 18 | – / – | 0@12 r0 / 0@12 r0 | 64 / 63 |
| slider | light | top | 0 / 0 | 116.1 / 127 | 0 / 0 | 0 / 0 | – / – | -6.1@1 r7 / -7@1 r5.67 | 127 / 127 |
| slider | light | bottom | 0 / 0 | 115.9 / 127 | 0 / 0 | 0 / 0 | – / – | -9@1 r8.67 / -10@1 r7.67 | 127 / 127 |
| slider | light | left | 0 / 0 | 42 / 14.6 | 0 / 1 | 0 / 6 | – / – | -6@2 r7.33 / -7@1.33 r7 | 127 / 127 |
| slider | light | right | 0 / 0 | 42 / 14 | 0 / 0 | 0 / 0 | – / – | -7@1 r7 / -7@1.33 r7 | 127 / 127 |
| slider.disabled | light | top | 0 / 0 | 58.3 / 63 | 0 / 0 | 0 / 0 | – / – | -3@1.67 r4.67 / -3@2 r4 | 64 / 63 |
| slider.disabled | light | bottom | 0 / 0 | 58.3 / 63 | 0 / 0 | 0 / 0 | – / – | -4.8@1 r6.67 / -5@1.33 r6 | 64 / 63 |
| slider.disabled | light | left | 0 / 0 | 21 / 7.6 | 0 / 0.5 | 0 / 3 | – / – | -4@1 r5.33 / -4@1 r4.67 | 64 / 63 |
| slider.disabled | light | right | 0 / 0 | 21 / 7 | 0 / 0 | 0 / 0 | – / – | -3@3 r5 / -4@1 r4.67 | 64 / 63 |
| picker.segmented | light | top | -13.9 / -12.5 | 55.5 / 71.8 | 0.2 / 0.4 | 0.4 / 0.6 | – / – | -1.9@2 r2 / -1.9@2 r2 | 106 / 108.2 |
| picker.segmented | light | bottom | -13.9 / -12.4 | 55.5 / 70.1 | 0.2 / 0.4 | 0.4 / 0.6 | – / – | -1.9@2 r2 / -1.9@2 r2 | 89 / 84.9 |
| picker.segmented | light | left | 0 / 0 | -128 / -99.9 | -0.8 / 1.8 | 1 / 3 | – / – | -1.9@12 r12 / -1.9@12 r12 | -63.4 / -48.1 |
| picker.segmented | light | right | 4.3 / 19.4 | -128 / -99.9 | -0.7 / 1.3 | 1 / 2.3 | 0 / 0 | -1.9@10.67 r10.67 / -1.9@11 r11 | -29.6 / -17.6 |
| picker.segmented.disabled | light | top | -7 / -4.9 | 27.9 / 27.3 | 0.2 / -0 | 0.4 / 0 | – / – | -0.9@2 r0 / -1.9@2 r2 | 53.4 / 43.5 |
| picker.segmented.disabled | light | bottom | -7 / -4.9 | 27.9 / 26.7 | 0.2 / -0 | 0.4 / 0.1 | – / – | -0.9@2 r0 / -1.9@2 r2 | 44.9 / 37.4 |
| picker.segmented.disabled | light | left | 0 / 0 | -64 / -41.1 | -0.8 / 0.7 | 1 / 1 | – / – | -0.9@12 r0 / -1.9@12 r12 | -31.7 / -20.4 |
| picker.segmented.disabled | light | right | 12.7 / 7.7 | -64 / -41.1 | -0.3 / 0.5 | 0.7 / 1.7 | 0 / 0 | -0.9@11 r0 / -1.9@11 r11 | -10.6 / -8.2 |
| picker.menu | light | top | -0.3 / -0.4 | -5.9 / -6.1 | 31.2 / 33.1 | 52.7 / 55 | – / – | -0.9@2.67 r0 / -0.9@3 r0 | – / – |
| picker.menu | light | bottom | -0.1 / -0.2 | -4.5 / -4.7 | 13.1 / 15 | 23.6 / 26.8 | – / – | 0@12 r0 / 0@12 r0 | – / – |
| picker.menu | light | left | -1.1 / -0.4 | -12.3 / -12.3 | 193.7 / 193.7 | 255 / 255 | – / – | 0@12 r0 / 0@12 r0 | -4.7 / -4.7 |
| picker.menu | light | right | 0 / -0.5 | -7 / -12.6 | 54.7 / 168.8 | 140 / 231 | – / – | 0@12 r0 / 0@12 r0 | -0.6 / 0 |
| picker.menu.disabled | light | left | -1 / -2 | -19.9 / -20.9 | 1.5 / 1.5 | 2 / 2 | – / – | 0@12 r0 / 0@12 r0 | -7.6 / -7.9 |
| picker.menu.disabled | light | right | 0 / 0 | -19.9 / -20.9 | 1.5 / 1.5 | 2 / 2 | – / – | -10.9@9 r9.33 / 0@12 r0 | 0 / 0 |
| stepper | light | left | 3 / 26 | -128 / -128 | 0 / 0 | 0 / 0 | – / 0 | -5.9@12 r12 / -6.9@12 r12 | -128 / -128 |
| stepper | light | right | 99 / 28 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | -5.9@12 r12 / -6.9@12 r12 | -128 / -128 |
| button.glass.cjk | light | top | 33.2 / 33.3 | -24 / -24 | -0.2 / 0 | 1 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 54.8 / 53.7 |
| button.glass.cjk | light | bottom | 30.3 / 30.3 | -25 / -25 | 0 / 0 | 0 / 0 | 0 / 0 | -2@1.67 r1.67 / -2@2.33 r2.33 | 27.2 / 30.8 |
| button.glass.cjk | light | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 64.4 / 65 |
| button.glass.cjk | light | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 64.4 / 65 |
| textfield.roundedBorder | light | top | 0 / 0 | 76 / 76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| textfield.roundedBorder | light | bottom | 0 / 0 | 76 / 76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| textfield.roundedBorder | light | left | 0 / 0 | 76 / 76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 104.1 / 104.1 |
| textfield.roundedBorder | light | right | 0 / 0 | 76 / 76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| textfield.roundedBorder.placeholder | light | top | 0 / 0 | 76 / 76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| textfield.roundedBorder.placeholder | light | bottom | 0 / 0 | 76 / 76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| textfield.roundedBorder.placeholder | light | left | 0 / 0 | 76 / 76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 105.4 / 105 |
| textfield.roundedBorder.placeholder | light | right | 0 / 0 | 76 / 76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| textfield.cjk | light | top | 0 / 0 | 76 / 76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 102.2 / 99.2 |
| textfield.cjk | light | bottom | 0 / 0 | 76 / 76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 97.7 / 99.2 |
| textfield.cjk | light | left | 0 / 0 | 76 / 76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 12.4 / 47.1 |
| textfield.cjk | light | right | 0 / 0 | 76 / 76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| label.cjk | light | top | -6.7 / -6.6 | -79.6 / -79.5 | 0 / 0 | 0 / 0 | – / – | -11.7@2 r3.67 / -11.9@2 r3.67 | – / – |
| label.cjk | light | bottom | 7.2 / 7.4 | -57.6 / -57.8 | 0 / 0 | 0 / 0 | 0 / 0 | -16.7@2.33 r3.33 / -16.7@2.33 r3.33 | – / – |
| label.cjk | light | left | 69 / 72.7 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -79.4 / -81.3 |
| label.cjk | light | right | 78.5 / 78.5 | -128 / -128 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | -40.2 / -40.2 |
| glass.regular.rect | light | top | 30.9 / 32.3 | -25 / -24 | 0 / 0 | 0 / 0 | 0 / 0 | -1@3 r0 / 0@12 r0 | 67 / 65 |
| glass.regular.rect | light | bottom | 28.4 / 32.3 | -29 / -25 | 0 / 0 | 0 / 0 | 0 / 0 | -5@3.67 r12 / -2@2.33 r2.33 | 70 / 65 |
| glass.regular.rect | light | left | 0 / 0 | -79 / -77 | 0 / 0 | 0 / 0 | – / – | -3@2 r5.67 / 0@12 r0 | 68.7 / 65 |
| glass.regular.rect | light | right | 0 / 0 | -79 / -77 | 0 / 0 | 0 / 0 | – / – | -3@2 r5.67 / 0@12 r0 | 68.7 / 65 |
| glass.clear.rect | light | top | 94 / 93.3 | 98 / 98 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.rect | light | bottom | 94 / 93.3 | 98 / 98 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.rect | light | left | 0 / 0 | -76 / -76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.rect | light | right | 0 / 0 | -76 / -76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.regular.capsule | light | top | 33.2 / 32.3 | -24 / -24 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 64 / 65 |
| glass.regular.capsule | light | bottom | 30.3 / 32.3 | -25 / -25 | 0 / 0 | 0 / 0 | 0 / 0 | -2@1.67 r1.67 / -2@2.33 r2.33 | 67 / 65 |
| glass.regular.capsule | light | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 64.8 / 65 |
| glass.regular.capsule | light | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 64.8 / 65 |
| glass.clear.capsule | light | top | 94 / 93.3 | 98 / 98 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.capsule | light | bottom | 94 / 93.3 | 98 / 98 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.capsule | light | left | 0 / 0 | -76 / -76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.capsule | light | right | 0 / 0 | -76 / -76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.regular.circle | light | top | 31.2 / 32.3 | -23 / -24 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 64 / 65 |
| glass.regular.circle | light | bottom | 29.3 / 32.3 | -25 / -25 | 0 / 0 | 0 / 0 | 0 / 0 | -2@1.67 r1.67 / -2@1.33 r1.33 | 67 / 65 |
| glass.regular.circle | light | left | 0 / 0 | -77 / -76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65.4 / 65 |
| glass.regular.circle | light | right | 0 / 0 | -77 / -76 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65.4 / 65 |
| glass.clear.circle | light | top | 94 / 93.3 | 98 / 98 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.circle | light | bottom | 94 / 93.3 | 98 / 98 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.circle | light | left | 0 / 0 | -77 / -75 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.clear.circle | light | right | 0 / 0 | -77 / -75 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 26 / 26 |
| glass.container.fusion | light | left | 0 / 0 | -76 / 65 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65.4 / 65 |
| glass.container.fusion | light | right | 0 / 0 | -76 / 65 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65.4 / 65 |
| form.grouped | light | top | 0 / 0 | 127 / 127 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| form.grouped | light | bottom | 0 / 0 | 127 / 127 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| form.grouped | light | left | 0 / 0 | 127 / 127 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| form.grouped | light | right | 0 / 0 | 127 / 127 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| toolbar.leading | light | top | 30.2 / 32.3 | -23 / -24 | -0.2 / 0 | 1 / 0 | 0 / 0 | 0@7.33 r0 / 0@7.33 r0 | 64 / 65 |
| toolbar.leading | light | bottom | 29.3 / 32.3 | -25 / -25 | 0 / 0 | 0 / 0 | 0 / 0 | -2@1.67 r1.67 / -1@7.33 r0 | 67 / 65 |
| toolbar.leading | light | left | 0 / 0 | -76 / -76 | 0 / 0 | 0 / 0 | – / – | 0@7.33 r0 / 0@7.33 r0 | -23.1 / 65 |
| toolbar.leading | light | right | 0 / 0 | -76 / -76 | 0 / 0 | 0 / 0 | – / – | 0@7.33 r0 / 0@7.33 r0 | -12 / 65 |
| toolbar.trailing | light | top | 33.2 / 32.3 | -24 / -24 | -0.2 / 0 | 1 / 0 | 0 / 0 | 0@7.33 r0 / 0@7.33 r0 | 63.9 / 65 |
| toolbar.trailing | light | bottom | 30.3 / 32.3 | -25 / -25 | 0 / 0 | 0 / 0 | 0 / 0 | -2@1.67 r1.67 / -2@2.33 r2.33 | 67 / 65 |
| toolbar.trailing | light | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 64.8 / 65 |
| toolbar.trailing | light | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 64.8 / 65 |
| searchbar | light | bottom | -0.4 / 0.6 | -28.1 / -27.3 | 0.5 / 0.4 | 1 / 0.8 | – / – | -0.9@12 r0 / -1.9@12 r12 | – / – |
| searchbar | light | left | -50 / -26 | -128 / -128 | -0.8 / -1.7 | 1 / 2 | – / – | -0.9@12 r0 / -1.9@12 r12 | -16.3 / -7.5 |
| searchbar | light | right | -29.9 / 0 | -40.7 / -41.6 | 3 / 2.2 | 4 / 3 | – / – | -0.9@12 r0 / -1.9@12 r12 | -18.9 / -1.9 |
| tabbar | light | top | 33.2 / 32.3 | -24 / -24 | 0 / 0 | 0 / 0 | 0 / 0 | 0@8.33 r0 / 0@8.33 r0 | 64 / 65 |
| tabbar | light | bottom | 30.3 / 32.3 | -25 / -25 | 0 / 0 | 0 / 0 | 0 / 0 | -2@1.67 r1.67 / -2@2.33 r2.33 | 67 / 65 |
| tabbar | light | left | 4 / 3.2 | -76 / -77 | 0 / 0 | 0 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 38.8 / 45 |
| tabbar | light | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65.4 / 65 |
| sheet (sheet) | light | top | 24.2 / 23.3 | -23.5 / -23.6 | 0 / 0 | 0 / 0 | 0 / 0 | -3.5@1.33 r10.67 / -3.6@1.67 r11.33 | 77.9 / 85.4 |
| sheet (sheet) | light | bottom | 23.8 / 24.3 | -27.5 / -26.6 | 0 / 0 | 0 / 0 | 0 / 0 | -7.5@2.33 r7.33 / -7.6@3.67 r7.67 | 95.8 / 102.8 |
| sheet (sheet) | light | left | 0.5 / 0 | -70.5 / -66.6 | 0 / 0 | 0 / 0 | – / – | -5.5@1.33 r7.33 / -5.6@2.33 r7.33 | 80.2 / 85.4 |
| sheet (sheet) | light | right | 0.5 / 0 | -70.5 / -66.6 | 0.2 / 0 | 0.2 / 0 | – / – | -5.5@1.33 r7.33 / -5.6@2.33 r7.33 | 80.1 / 85.5 |
| alert (alert) | light | top | 32.1 / 33.3 | -23.3 / -23.2 | 0 / 0 | 0 / 0 | 0 / 0 | -2.3@3.33 r8.67 / -3.2@1.67 r11.33 | 84.8 / 85.8 |
| alert (alert) | light | bottom | 30.2 / 32.8 | -27.3 / -26.2 | 0 / 0 | 0 / 0 | 0 / 0 | -6.3@4.33 r12 / -7.2@3.67 r12 | 88.7 / 85.9 |
| alert (alert) | light | left | 0 / 0 | -69.3 / -66.2 | 0 / 0 | 0 / 0 | – / – | -4.3@3.33 r12 / -5.2@2.33 r12 | 87.2 / 85.8 |
| alert (alert) | light | right | 0 / 0 | -69.3 / -66.2 | 0 / 0 | 0 / 0 | – / – | -4.3@3.33 r12 / -5.2@2.33 r12 | 87.2 / 85.9 |
| dialog (dialog) | light | top | 31.6 / 31.3 | -26.7 / -28.7 | 0 / 0 | 0 / 0 | 0 / 0 | -2.7@4 r8 / -3.7@1.67 r9 | 73 / 72.3 |
| dialog (dialog) | light | bottom | 29.1 / 31.3 | -31.7 / -32.7 | 0 / 0 | 0 / 0 | 0 / 0 | -8.7@2.33 r12 / -8.7@3.33 r12 | 76.3 / 73.3 |
| dialog (dialog) | light | left | 0.1 / 0 | -80.7 / -82.7 | 0.2 / 0 | 0.2 / 0 | – / – | -5.7@2.67 r12 / -6.7@1 r12 | 75.1 / 72.3 |
| dialog (dialog) | light | right | 0.1 / 0 | -80.7 / -82.7 | 0.2 / 0 | 0.2 / 0 | – / – | -5.7@2.67 r12 / -6.7@1 r12 | 75.1 / 73.3 |
| menu (menu) | light | top | 32.2 / 31.3 | -25.8 / -27.8 | -0.3 / 0 | 2 / 0 | 0.01 / 0 | -1.8@4 r4 / -2.8@1.67 r5 | 74 / 71.9 |
| menu (menu) | light | bottom | 29.3 / 31.3 | -30.8 / -31.8 | 0 / 0 | 0 / 0 | 0 / 0 | -7.8@2.33 r12 / -7.8@3.33 r12 | 77.2 / 74.2 |
| menu (menu) | light | left | 0 / 0 | -78.9 / -80.9 | -0.5 / 0.3 | 1 / 1 | – / – | -4.8@2.33 r12 / -4.9@1 r11.33 | 76.6 / 76.1 |
| menu (menu) | light | right | 0.8 / 1.4 | -79.8 / -81.8 | -0.5 / -1 | 0.8 / 2 | – / – | -4.8@2.67 r12 / -5.8@1 r12 | 76.7 / 75.2 |
| press.button.glass | light | top | 24 / 23.6 | -24 / -23 | -0 / 0 | 0.2 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 64 / 65 |
| press.button.glass | light | bottom | 21.9 / 22.9 | -25 / -23.8 | -0 / 0 | 0.2 / 0 | -0 / 0 | -2@1.67 r1.67 / -2@2 r2.33 | 67 / 65 |
| press.button.glass | light | left | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65 / 65 |
| press.button.glass | light | right | 0 / 0 | -76 / -77 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 65 / 65 |
| press.button.glassProminent | light | top | 30.4 / 33.6 | -43.1 / -42.2 | -23.4 / -29 | 134.4 / 125.3 | -0.69 / -0.57 | 0@12 r0 / 0@12 r0 | -25.6 / -20.4 |
| press.button.glassProminent | light | bottom | 30.2 / 32.8 | -43.2 / -42 | -24 / -30.1 | 135.2 / 129.6 | -0.69 / -0.59 | -2@1.67 r1.67 / -2@2 r2.33 | -24.8 / -20.4 |
| press.button.glassProminent | light | left | 0 / 0 | -53.9 / -53.9 | -28.8 / -29.5 | 117 / 113 | – / – | 0@12 r0 / 0@12 r0 | -24.9 / -20.4 |
| press.button.glassProminent | light | right | 0 / 0 | -53.9 / -53.9 | -28.8 / -29.5 | 117 / 113 | – / – | 0@12 r0 / 0@12 r0 | -24.9 / -20.4 |
| press.toggle.switch | light | top | -57.3 / -57.1 | 31.8 / 31.8 | 22.3 / 22.2 | 22.3 / 22.2 | – / – | 0@12 r0 / 0@12 r0 | 112.1 / 111.9 |
| press.toggle.switch | light | bottom | -57.3 / -57.2 | 31.8 / 31.8 | 22.3 / 22.2 | 22.3 / 22.2 | – / – | 0@12 r0 / 0@12 r0 | 112.1 / 111.9 |
| press.toggle.switch | light | left | 0 / 0 | 17.4 / 20.4 | -1.8 / -2.2 | 11 / 13 | 0 / 0 | 0@12 r0 / 0@12 r0 | 31.8 / 31.8 |
| press.toggle.switch | light | right | -95.2 / -95.2 | 17.1 / 20.4 | 35.2 / 34.8 | 37 / 37 | – / – | 0@12 r0 / 0@12 r0 | 127 / 127 |
| press.slider | light | top | 0 / 0 | 116.1 / 127 | 0 / 0 | 0 / 0 | – / – | -6.3@1 r6.67 / -7@1 r5.67 | 127 / 127 |
| press.slider | light | bottom | 0 / 0 | 115.9 / 127 | 0 / 0 | 0 / 0 | – / – | -9@1 r8.67 / -10@1 r7.67 | 127 / 127 |
| press.slider | light | left | 0 / 0 | 42 / 14.6 | 0 / 1 | 0 / 6 | – / – | -7@1 r7.33 / -7@1.33 r7 | 127 / 127 |
| press.slider | light | right | 0 / 0 | 42 / 14 | 0 / 0 | 0 / 0 | – / – | -7@1 r7 / -7@1.33 r7 | 127 / 127 |
| press.segmented | light | top | 0 / 0 | 121.8 / 127 | 0 / 0 | 0.1 / 0 | – / – | -1.9@2 r2 / -1.9@2 r2 | 106.9 / 109.6 |
| press.segmented | light | bottom | 0 / 0 | 121.8 / 127 | 0 / 0 | 0.1 / 0 | – / – | -1.9@2 r2 / -1.9@2 r2 | 64.6 / 62.3 |
| press.segmented | light | left | 0 / 0 | 9.1 / 81.1 | 0.2 / 0.2 | 1 / 1 | – / – | -1.9@12 r12 / -1.9@12 r12 | 127 / 127 |
| press.segmented | light | right | 0 / 0 | 9.1 / 81.1 | 0.3 / 0.2 | 1 / 1 | – / – | -1.9@12 r12 / -1.9@12 r12 | 127 / 127 |
| press.button.glass (press.button.glass) | light | top | 21.7 / 12.8 | -17.7 / -22.4 | -0 / 0 | 0.2 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 94.6 / 91.6 |
| press.button.glass (press.button.glass) | light | bottom | 19.5 / 11.4 | -18.9 / -23.3 | -0 / 0 | 0.1 / 0 | 0 / 0 | -2@1.67 r2 / -2@2.33 r2.67 | 96.4 / 91.6 |
| press.button.glass (press.button.glass) | light | left | -0.8 / 0.2 | -76 / -53 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 91.2 / 90.7 |
| press.button.glass (press.button.glass) | light | right | -0.8 / 0.2 | -76 / -61 | 0 / 0 | 0 / 0 | – / – | 0@12 r0 / 0@12 r0 | 90.9 / 90.7 |
| press.button.glassProminent (press.button.glassProminent) | light | top | 23.9 / 16.2 | -35.4 / -41.9 | 0.1 / 2 | 39.7 / 48.5 | – / 0.12 | 0@12 r0 / 0@12 r0 | 36.9 / 35.1 |
| press.button.glassProminent (press.button.glassProminent) | light | bottom | 22.9 / 16.3 | -35.8 / -41.5 | 0.2 / 0.6 | 38.9 / 53.8 | – / 0.1 | -2@1.67 r2 / -2@2.33 r2.67 | 37.1 / 35.1 |
| press.button.glassProminent (press.button.glassProminent) | light | left | -1.8 / -0.5 | -53.9 / -53.9 | -14.3 / -19.2 | 80.5 / 98.3 | – / – | 0@12 r0 / 0@12 r0 | 25.5 / 33.4 |
| press.button.glassProminent (press.button.glassProminent) | light | right | -0.8 / -0.5 | -53.9 / -52.9 | -15.5 / -19.7 | 82.2 / 100.5 | – / – | 0@12 r0 / 0@12 r0 | 24.6 / 33.4 |
| press.toggle.switch (press.toggle.switch) | light | top | 20.3 / 21.6 | -29.6 / -36.5 | 5.8 / 5.9 | 19.7 / 26.8 | 0.05 / 0.07 | 0@12 r0 / 0@12 r0 | 19.6 / 21.4 |
| press.toggle.switch (press.toggle.switch) | light | bottom | 17.9 / 20.9 | -31.7 / -37 | 6.8 / 5.4 | 20.6 / 25.1 | – / 0.05 | -9.3@5.33 r11.67 / -9@5.67 r10.67 | 34.8 / 36.4 |
| press.toggle.switch (press.toggle.switch) | light | left | 1.3 / 1.7 | 12.7 / 10.8 | -2.7 / -3.8 | 16.7 / 23.7 | -0.14 / -0.09 | 0@12 r0 / 0@12 r0 | 12.2 / 10.3 |
| press.toggle.switch (press.toggle.switch) | light | right | 3.7 / -1.2 | -56 / -58 | 0.2 / 0 | 1 / 0 | 0 / – | -9@1.67 r6.33 / -9@1.67 r6 | 12.7 / 12.2 |
| press.slider (drag.slider) | light | top | 26.3 / 27.8 | -42.4 / -41 | -0 / 0 | 0.1 / 0 | 0 / 0 | 0@12 r0 / 0@12 r0 | 1.2 / 0.2 |
| press.slider (drag.slider) | light | bottom | 28.1 / 26.5 | -39.2 / -33 | 0.1 / 0 | 0.2 / 0 | -0 / 0 | -9.9@5.33 r11.33 / -9@6 r10.33 | 13 / 13 |
| press.slider (drag.slider) | light | left | 4 / 3 | -61 / -57 | 0 / 0 | 0 / 0 | 0 / – | -9@1.67 r6.33 / -9@2.33 r6.67 | 12.7 / 13 |
| press.slider (drag.slider) | light | right | 2.7 / 3 | -61 / -57 | 0 / 0 | 0 / 0 | 0 / – | -9@1.67 r6.33 / -9@2.33 r6.67 | 12.7 / 13 |
| press.segmented (press.segmented) | light | top | 25 / 27.2 | -40.9 / -39 | 10.2 / 9.8 | 31.9 / 33 | 0.24 / 0.1 | 0@12 r0 / 0@12 r0 | -8.5 / -8.7 |
| press.segmented (press.segmented) | light | bottom | 21 / 27.1 | -42.3 / -43 | 12.1 / 9.2 | 36.4 / 31 | 0.36 / 0.1 | -6@7 r11 / -6@6.33 r11.67 | -1.1 / -1.2 |
| press.segmented (press.segmented) | light | left | -1.1 / 1.2 | -56.9 / -68.9 | 6.3 / -1.3 | 11.7 / 4 | 0.03 / – | -7.9@2.33 r12 / -5.9@1 r12 | -1.9 / -1.9 |
| press.segmented (press.segmented) | light | right | -2 / 1.2 | -56.9 / -67.9 | 1 / -2.2 | 12 / 9 | -0.26 / – | -7.9@2.33 r12 / -5.9@1 r12 | -1.9 / -1.9 |

## Lensing (picture backdrop): how sharp, how the edge bends

Per glass shape, native / web: `sharp` the face's detail over the backdrop's (1 every line shown, less blurred); along its top and bottom, `pull` how much further in it shows what lies 4pt in (D(4), pt) and `reach` how far in the bend is 2pt or more (pt).

| slot | theme | sharp N / W | top pull N / W | top reach N / W | bottom pull N / W | bottom reach N / W |
|---|---|---|---|---|---|---|
| glass.clear.rect | dark | 0.368 / 0.353 | 24.04 / 24.17 | 15.17 / 14.83 | 24.02 / 24.19 | 15.17 / 14.83 |
| glass.clear.capsule | dark | 0.29 / 0.274 | 9.64 / 9.67 | 10.17 / 10.17 | 9.67 / 9.62 | 10.17 / 10.17 |
| glass.clear.circle | dark | 0.255 / 0.261 | – / – | – / – | – / – | – / – |
| glass.clear.rect | light | 0.367 / 0.351 | 24.04 / 24.17 | 15.17 / 14.83 | 24.02 / 24.19 | 15.17 / 14.83 |
| glass.clear.capsule | light | 0.291 / 0.274 | 9.64 / 9.67 | 10.17 / 10.17 | 9.67 / 9.62 | 10.17 / 10.17 |
| glass.clear.circle | light | 0.255 / 0.261 | – / – | – / – | – / – | – / – |
