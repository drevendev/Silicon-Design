# Nightjar inspection bench

[Open the bench](transition-review.html). The scene and save records are original fictional material under the repository MIT license. The page uses system fonts and runs from local files without external requests. It stores the demonstrated outcomes locally.

## Glass against the sky

Capture the fixed 400 × 240 canvas with the glass visible and with only that layer hidden. With the canvas at its full CSS size and DPR 1, compare RGBA pixels in two 4 × 4 patches. The first starts at (156, 76), inside the ornament bounds but outside its silhouette. The second starts at (198, 118), within the painted glass.

| Rendered layer | Sky patch against hidden | Painted patch against hidden |
| --- | --- | --- |
| [Glass ornament](evidence/inspection/scene-ornament.png) | Exact match | Changes |
| [Rectangular backing](evidence/inspection/scene-rectangle.png) | Changes | Changes |
| [Missing artwork](evidence/inspection/scene-missing.png) | Exact match | Exact match |

[Hidden baseline](evidence/inspection/scene-hidden.png). The harness compares decoded browser screenshots. A stable renderer, viewport, camera and paint time make exact equality meaningful here. For a real shadow or glow, declare its expected area before sampling.

## Guided motion, return and save choice

- **Guided scroll.** Start the scroll, hold Skip all while the content moves and release at the press coordinate. With the fault enabled the button leaves that coordinate and the guide stays active. With the stationary dock the same gesture activates Skip once, reveals Settings and survives reload. Keyboard and emulated touch also exercise Skip and Continue. Reduced motion keeps the commands available with the scroll disabled.
- **Nested records.** The long Russian record row scrolls at narrow widths. Open the third record, open its transport rules, dismiss the rules and press Escape from the record. Compare a direct close. At both 1280 and 390 CSS pixels the same opener is fully visible and receives focus, then the next Tab reaches the next record.
- **Same-name saves.** Compare the day, station and delivery count and download both original records. A selection alone leaves the active save in place. Confirm, observe the pending write and cancel. Reload still shows the first save. Confirm again and wait for completion. Reload shows the chosen day-nine record. The delay simulates pending I/O, followed by a real local browser write.

[Wide and narrow captures](evidence/inspection/) and [runtime receipt](evidence/inspection/transition-review.json) identify the reviewed files and browser. Reproduce with `node tests/transition-review.browser.mjs <output-directory>` from the repository root with Playwright installed as documented in [Contributing](../../CONTRIBUTING.md). Physical devices, controller, assistive technology and player studies remain untested.
