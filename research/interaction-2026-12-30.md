# Interaction checks, 2026-12-30

[Issue 14](https://github.com/drevendev/Silicon-Design/issues/14) remains open. The original board, reports and matrix from [issue 11](https://github.com/drevendev/Silicon-Design/issues/11) were withheld. No authorized runnable copy was available for this review. The observations below concern fictional controls only.

## Reproduce two menu defects

Open the [earlier board](../benchmarks/2026-11-07-forward/fictional/board-fixed.html) and the [separate repair](../examples/board-repair.html) at 390 × 844 CSS pixels. Click Owner without scrolling sideways. Look at the right edge of the last option and check the document width.

| Viewport | Earlier menu bounds | Repaired menu bounds | Document width before and after |
| --- | --- | --- | --- |
| 390 × 844 | 237 to 417 | 17 to 373 | 417 to 390 |
| 1280 × 844 | 251 to 431 | 251 to 431 | 1280 to 1280 |

The closed Owner control fit beside Priority, but opening the menu pushed 27 px beyond the narrow viewport. Reserve space in the flex row and match the menu to the wrapped trigger.

An inspection found another issue. A single result read “1 jobs” and text spanning two cells could match a query. Check “N-101” for one job, “N-101Mira” for zero and Escape for all eight. The table stays in place.

Open Priority on both pages. At both widths the earlier menu covered the bottom 24 px of its trigger. The repair anchors each popup below its container instead of using a fixed offset. The measured gap was 12 px for Priority and 2 px for Owner and Stage. Pressing Escape inside Priority closed it and returned focus to the trigger. Tabbing past the last option dismissed the popup and left Owner visible with focus. The menus demonstrate placement and activation only. They do not filter the table.

## Browser evidence

Run `node tests/interaction.browser.mjs` with Playwright and its Chromium installed. On Windows with Playwright 1.62.1 and Chromium 151.0.7922.34, the [runner](../tests/interaction.browser.mjs) detected nine expected failures at 1280 × 844. The [original fictional board](../benchmarks/2026-11-07-forward/fictional/board-original.html) missed activation by label, padding, Enter and Space, overlapped its Priority trigger, clipped a menu and covered the sticky corner. The [recovery exercise](../benchmarks/2026-11-07-forward/fictional/recovery.html) received a clipped status and a deliberate mode shift in memory. The earlier board above separately reproduced both menu defects at 390 × 844.

Six additional controls at 390 × 844 caught a hidden target, zero opacity, horizontal viewport overflow, clipping by hidden and scrolling ancestors, and an overlay covering the right edge of a focused button. Focus checks require the active element inside both viewport axes and its clipping ancestors. A hit at its center and near each edge must reach the element or a descendant. This sampling can miss small overlays between points and overlays that ignore pointer events.

The repaired board, its matrix and the recovery exercise with a sample status passed at both sizes. Cards with different amounts of text had unequal heights. A separate local adapter run using only these same public controls also passed at both sizes.

## Run on authorized copies

Print the selector map with `node tests/interaction.browser.mjs --template`. Save it as UTF-8 JSON outside the checkout beside three distinct, trusted, self-contained HTML copies. Adapt the selectors, single-result queries and expected mode label in private. Run `node tests/interaction.browser.mjs /path/to/adapter.json` locally. The offline browser receives inline content and blocks external resources. Keep source revisions, screenshots, selector maps and detailed findings private.

- Map the board label and icon relative to the trigger. Check that the padding sample at (3, 3) belongs to that trigger. Each menu must overlap its trigger horizontally with a vertical gap of 0 to 20 px above or below. Check the last option and cards for clipping. The Escape and Tab sequence is specific to the public repair.
- Choose anchors expected to stay still across search or a mode change. The runner flags movement over 1 CSS px after two frames. Verify report status visibility, opening and closing a result, removing the last match and undoing it with focus and query intact.
- Scroll the matrix on both axes. Inspect the corner for movement and check what receives a hit 5 px inside its top left edge.

These thresholds describe the controls. Review intended reflow, card alignment, loading delays and any different recovery flow against the actual task. Record each failure, the correction on a separate copy and the repeated checks. Share only redacted findings. The checks do not cover a backend, touch hardware or assistive technology.
