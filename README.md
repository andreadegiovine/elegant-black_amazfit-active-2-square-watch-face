# Elegant Black – Amazfit Active 2 Square watch face

A clean analog watch face for the **Amazfit Active 2 Square** (Zepp OS): black background, white details,
hour numerals, date and a configurable row of health data that the wearer can change **from the watch itself**.
Everything is designed in a browser-based **editor**; a small script turns the design into the images and settings of the watch face.

![Normal and AOD preview](docs/preview.png)

> **Status:** work in progress. The package builds and installs, but earlier versions showed a black screen on the
> watch; the project now follows the structure of the official Zeus watch face template and still needs to be
> confirmed on a real watch. See [Known caveats](#known-caveats).

## Features

- Analog hands (hour, minute, seconds) with tick marks that follow the **rounded-rectangle shape of the display**,
  down to the screen edge (390×450 px, 341 ppi, 86 px corner radius).
- Big numerals on 12 / 3 / 6 / 9, smaller numerals on the other hours.
- Date line (`SAT 28/11/26` style) and a row of up to **three data fields**, each with an icon.
- **System status icons** between the 12 and the date (Bluetooth disconnected, do not disturb, alarm, lock), shown by
  the watch only while active. The watch face API cannot read these statuses, so each icon keeps a fixed slot; the
  group is centered on the icons you choose, and a single icon is always exactly centered.
- **Editable data fields**: long-press the watch face, tap the pencil and pick another data type
  (battery, steps, heart rate, calories, distance, stand hours, active minutes, PAI).
- **Separate Always-On Display (AOD) layout** built to save battery: no seconds hand, no minute ticks, no numerals,
  grey instead of white, optional thin or outlined hands and outlined ticks.
- Colors, sizes, positions, hand shapes, icon size and spacing are all configurable in the editor.

## How it works

```
designer/index.html      the editor (single HTML page, also published on GitHub Pages)
designer/config.json     default configuration (what the editor starts with)
tools/render_assets.js   renders every PNG from the configuration + writes watchface/config.js
watchface/index.js       the watch face (Zepp OS watchface API: hmUI / hmSensor / timer)
watchface/config.js      generated: positions, colors, data fields (do not edit by hand)
assets/active2-square/images/  generated RGBA PNGs (background, hands, icons, digit font, masks, previews, preview.png)
app.json                 Zepp OS manifest (editable watch face enabled)
.github/workflows/       pages.yml (publish the editor on GitHub Pages)
```

The editor draws the face as SVG. `tools/render_assets.js` loads the same editor page in headless Chromium
(Playwright), renders each part to PNG and generates `watchface/config.js`, so the editor preview and the
watch face share one source of truth.

## The editor

Open the editor on GitHub Pages (enable it once: **Settings → Pages → Source: GitHub Actions**):

`https://andreadegiovine.github.io/elegant-black_amazfit-active-2-square-watch-face/`

It shows the **normal** and **AOD** screens side by side and updates live while you move the sliders:

| Group | What you can change |
| --- | --- |
| Display | edge margin, corner radius |
| Ticks | length/width of the 12·3·6·9 ticks, the other hour ticks and the minute ticks |
| Numerals | big/small size, distance from the ticks |
| Hands | length, tail and width of hour/minute/seconds hands |
| Texts | date and data-row size and position, icon height, spacing, reserved digits |
| Data row | up to three fields, their default data type, and which types the wearer can pick |
| Colors and AOD | normal and AOD color, AOD hands (normal / thin / outline only), outlined AOD ticks |
| Edit mode | how much the face is dimmed behind the data fields while editing on the watch |
| Preview time | the time shown in the preview (or the live time) |

The **Copy configuration** button copies the whole configuration as JSON. You can paste JSON back in the text box
and press **Apply**. The editor UI is currently in Italian.

You can also run it locally: open `designer/index.html` in a browser.

### Configuration keys

All keys are optional; missing keys fall back to the defaults in `designer/config.json`.

| Key | Meaning |
| --- | --- |
| `W`, `H`, `margin`, `corner` | display size, edge margin, corner radius (px) |
| `tickMain`, `tickMainW` | length / width of the 12·3·6·9 ticks |
| `tickHour`, `tickHourW` | length / width of the other hour ticks |
| `tickMin`, `tickMinW` | length / width of the minute ticks |
| `numBig`, `numSmall`, `numGap` | numeral sizes and gap from the ticks |
| `hourLen/Tail/W`, `minLen/Tail/W`, `secLen/Tail/W` | hand length, tail and width |
| `dateSize`, `dateY` | date text size and distance from the top (center line) |
| `battSize`, `battBottom` | data-row text size and distance from the bottom (center line) |
| `iconSize`, `rowGap`, `sepGap`, `valueDigits` | icon height, gap value→icon, gap between fields, digits reserved per value |
| `slot1`…`slot3` | default data type of each field: `battery`, `steps`, `hr`, `cal`, `dist`, `stand`, `active`, `pai`, `none` |
| `slot1Value`…`slot3Value` | sample values used only in the preview |
| `editable`, `options` | allow changing fields on the watch, and the list of selectable types |
| `colorNormal`, `colorAod` | normal and AOD colors (`#rrggbb`) |
| `aodHands` | `normal`, `thin` or `outline` |
| `aodOutlineTicks`, `aodMinuteTicks`, `aodNumbers` | outlined AOD ticks, minute ticks / numerals in AOD |
| `statuses`, `statusGap`, `statusPreview` | system status icons between the 12 and the date (`disconnect`, `disturb`, `clock`, `lock`), gap between them, show them in the preview |
| `editMask`, `editFgMask` | opacity (0–1) of the two black masks shown in edit mode (official example: 1 and 0.7) |
| `dateText`, `h`, `m`, `s` | preview-only values |

## Building the watch face


Requirements: Node.js 22+.

```bash
npm install
npx playwright install chromium     # once: used to render the PNG assets
npm run assets                      # render assets from designer/config.json
npx zeus build                      # create dist/*.zab
```

To render from another configuration: `node tools/render_assets.js my-config.json`.

To try the face on your own watch, follow [Install on your watch](#install-on-your-watch).

## Install on your watch

The official way to put your own watch face on your own watch is the **developer preview**: Zeus builds the project, shows a QR code, and the Zepp app installs it.
You need a computer with Node.js 22+ and Git, a phone with the Zepp app, and your watch paired to it.

1. **Pair the watch** with the Zepp app on your phone (register a Zepp account if you do not have one).
2. **Enable Developer Mode in the Zepp app:** open **Profile → Settings → About** and tap the Zepp icon 7 times in a
   row until a pop-up appears. A **Developer Mode** entry then shows up in the app; the scan function lives under
   **Profile → your watch → scroll to the bottom → Developer Mode**.
3. **Get the project and install the tools:**
   ```bash
   git clone https://github.com/andreadegiovine/elegant-black_amazfit-active-2-square-watch-face.git
   cd elegant-black_amazfit-active-2-square-watch-face
   npm install
   npx playwright install chromium
   ```
4. **(Optional) Customize it.** Design your face in the [editor](#the-editor), press **Copy configuration**, save the
   JSON as `my-config.json` and run `node tools/render_assets.js my-config.json`. Skip this step to use the defaults.
5. **Log in to Zeus** with your Zepp developer account (the same Zepp account works):
   ```bash
   npx zeus login
   ```
6. **Generate the QR code:**
   ```bash
   npx zeus preview
   ```
   Pick the target that matches the Active 2 Square (390×450). Wait until the QR code is printed in the terminal.
7. **Scan it** with the **Developer Mode** scan function of the Zepp app. The watch face is installed on the watch.
8. **Select it** from the watch face list on the watch. Long-press the face and tap the pencil to change the data
   fields, and enable **Always-On Display** in the watch display settings to see the AOD layout.

Tips:

- To iterate quickly, change the configuration and repeat steps 4, 6 and 7. `npx zeus dev` previews in the Zepp OS
  simulator instead of a real watch (see the
  [simulator guide](https://docs.zepp.com/docs/guides/quick-start/simulator-dev/)); it cannot show the on-watch
  edit mode exactly as the device does.
- If your watch is not listed as a target or the QR code installs nothing, check the `deviceSource` values in
  `app.json` against the [Zepp OS device list](https://docs.zepp.com/docs/reference/related-resources/device-list/).
- Before publishing on the Zepp store, replace the test `appId` (`1042320`) in `app.json` with the id registered in the
  [Zepp developer console](https://console.zepp.com), then upload the `.zab` produced by `npx zeus build`.
- **Black screen or the face does not appear?** Read the watch logs with the Developer Bridge: in the Zepp app open
  Developer Mode, tap **+ → Bridge**; on the computer run `npx zeus bridge`, then `connect` and `install`. The watch
  logs and errors are printed in the terminal (the face logs `elegant-black: build start` / `build done`).
  See [Developer Bridge Mode](https://docs.zepp.com/docs/guides/faq/developer-bridge-mode/).
- References: [Zeus CLI](https://docs.zepp.com/docs/guides/tools/cli/) and
  [Preview on a watch](https://docs.zepp.com/docs/guides/quick-start/preview/).

## Battery notes (AMOLED)

Black pixels are off, so power use follows how many bright pixels are lit and how bright they are:

- Keep the background pure black (`#000000`) and use white by default in AOD as the Zepp spec asks; a darker grey saves more power.
- Prefer thin or outlined hands and outlined ticks in AOD, no minute ticks, no seconds hand.
- Data values use Zepp OS data bindings, so the system updates them without JavaScript polling; only the date text
  is refreshed once a minute.

## Known caveats

This is untested on hardware. Things to verify on the first run:

- `hmUI.edit_type.*` values for distance, stand, active minutes and PAI are inferred from the documentation example;
  the code falls back to `hmUI.data_type.*`.
- Edit mode: the order of masks, the selection frame, tip image and previews follow the official example and may need
  adjustment.
- The weekday uses `time.week` assuming `1 = Monday`.
- AOD: the watch face declares `"lockscreen": 1` in `app.json` (as the official template does), otherwise the watch uses a
  system AOD. On the Active 2 Square `hmUI.show_level.ONAL_AOD` and `ONLY_AOD` are both `2`.
- Display size, deviceSource ids (10223873 / 10223875 / 10223872) and API level come from the
  [Zepp OS device list](https://docs.zepp.com/docs/reference/related-resources/device-list/).

## Credits

Built for the Amazfit Active 2 Square. Amazfit and Zepp are trademarks of Zepp Health; this project is not affiliated with them.
