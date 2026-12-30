# Twill

A fictional weaving room for [palette changes](https://github.com/drevendev/Silicon-Design/issues/27), [glyphs](https://github.com/drevendev/Silicon-Design/issues/28) and [shared UI](https://github.com/drevendev/Silicon-Design/issues/29). Open [the loom](index.html) or [a night shift in Russian](index.html?lang=ru&theme=night). Try weaving, open Orders, inspect another pattern and return. Reload to reset the exercise. No machine, account or stored production record is connected.

## Before drawing the screens

I inspected two local fictional order interfaces at revision `960ee97`. In [Trading quay](../decisions/evidence/ports/quay-en1100.png) the available quantity and two commands stay with each lot. In the [320 px Russian workshop](../craft/evidence/workshop-ru-320.png) the long brass part name breaks across several lines while the local price and action stay in view. Carry the local command into both views. There is one shared mill counter. A fixed queue of three fabrics needs visual recognition and aligned row counts, with no search. A single loom needs a large view of the unfinished edge. These are teaching references. No production loom interface was available for inspection.

At 1280 × 800 allow 200 px for navigation, headings and shared totals, 80 px for the footer and 520 px for the three jobs, about 173 px each. At 320 px allow vertical scrolling and let names grow. Keep each status, exact count and action together. Use a single role map per lighting condition. Keep dyed thread colours fixed in both so a new theme cannot silently suggest different cloth. Keep labels and controls off the pattern.

## Failure criteria fixed before the first render

- Keep both deliberately broken controls in [the negative fixture](failures.html). Detect a dark SVG despite readable button text and a partly cut glyph despite sufficient contrast. A test that passes either fixture is itself a failure.
- On both working screens, calculate the browser's resolved text, quantity, glyph, control boundary and focus colours against their actual adjacent backgrounds. Require 4.5:1 for all text here and 3:1 for those other cues, unrounded. Apply these local floors to inactive controls too. Check inherited strokes, painted bounds including stroke width, padding and clipping at the intended size. Flag any unsupported colour path for inspection. No accepted failures in the working UI.
- Check normal, selected, hover, keyboard focus, disabled, blocked and complete states in daylight and night lighting. Change a shared role once and check both consumers. Verify one change per activation, the same exact total and available action on each screen, meaningful focus after completion, a disabled refusal and a final short run.
- Test English and Russian at 1280 and 320 CSS pixels. No horizontal loss, covered controls, inaccessible long labels, hidden work or target drift from an eight-digit counter. All three jobs must fit together at base size. Retain the first failed checks and their corrections. An untested path stays untested.

This exercise produces one implementation. If compared later, charge reference inspection, kit design, implementation and repair to each method's own predeclared budget. Isolate sources, artifacts and workspaces, give each method the same initial inputs and retain all attempts. No comparison, cost claim or owner vote is implied.

## What carries across

[The shared CSS](kit.css) maps paper, warp, ink, muted text, edge, action, hover, focus and three status colours in one place. Night shifts replace the entire mapping. The coloured shuttle acts on the exact order beside it. A ripple, pause or check accompanies the written state. The navigation underline and the selected sample's heavier outline survive without hue differences.

[The shared renderer](kit.js) draws both views from the same three jobs. `jobView` supplies the order, `update` its state, quantity, cloth height and action. One handler weaves at most 24 rows and caps the last run at the real remainder. The mill counter includes 9,999,768 prior rows. Fixed-width figures leave space for the next digit. Opening a name in Orders moves focus to the fabric on the loom. Completion moves focus to the finished status when the weave command becomes unavailable.

The large loom gives space to the unfinished edge. Orders reduces the cloth to a strip and aligns counts for comparison. Sample buttons show the complete pattern for selection. The repeating fabric may end partway through a motif. This is intentional. The shuttle and other UI symbols must stay whole. All patterns and glyphs are original inline SVG generated from the local drafts and paths, with no external fonts or images.

## Run and inspect

From the repository root with [the browser dependency](../../CONTRIBUTING.md) available, run `node tests/kit.browser.mjs .test-qa30/kit`. The [test](../../tests/kit.browser.mjs) opens local files and writes the source hashes, measured pairs, failures, journey states and captures to the specified directory. The [retained record](evidence/kit.json) uses zero-based pair indices.

| Same state | Day | Night |
| --- | --- | --- |
| Loom, English, 1280 px | [Daylight](evidence/en-1280-day-loom.png) | [Night shift](evidence/en-1280-night-loom.png) |
| Orders after 24 rows, English, 1280 px | [Daylight](evidence/en-1280-day-orders.png) | [Night shift](evidence/en-1280-night-orders.png) |
| Loom, Russian, 320 px | [Daylight](evidence/ru-320-day-loom.png) | [Night shift](evidence/ru-320-night-loom.png) |
| Orders after 24 rows, Russian, 320 px | [Daylight](evidence/ru-320-day-orders.png) | [Night shift](evidence/ru-320-night-orders.png) |

### Failures and corrections

1. The [first local load](evidence/startup-failed.png) stopped at a JavaScript syntax error. A duplicate brace broke template substitution. Corrected the template, checked parsing and exercised the rendered content.
2. The [deliberate negative controls](evidence/negative.png) keep a readable label at 9.73:1 in each case. The first shuttle inherits a foreground identical to its background at 1:1. The middle shuttle has adequate contrast but its 20 px drawing sits inside a 10 px clipping box. The right shuttle shows the full drawing. Both failures were detected. Only the negative fixture contains these defects.
3. Default-size checks passed while [a separate enlargement check](evidence/enlarged-failed.png) broke words into single letters at 320 px. At 1041 px the queue grew to 1144 px. Viewport breakpoints did not follow enlarged root text. The corrected [320 px view](evidence/enlarged.png) switches to a stacked layout using container queries. The test now checks both views with a measured 32 px root at 320, 390, 769, 1041 and 1280 px in Russian. Text enlargement here uses CSS.

### Results and bounds

Windows, Chromium 151.0.7922.34, DPR 1 and default browser scale. Eight journeys crossed English and Russian, both palettes, 1280 × 800 and 320 × 800. The last order's command ended at 521.25 px on the wide view. Narrow pages scroll vertically. A mouse click on the shuttle, padding activation, Enter, Space and emulated taps produced the expected changes. The blocked order stayed at 72 of 120. Two jobs finished. The total rose from 9,999,984 to 10,000,080 without shifting the first command on the digit change. Changing the light on the blocked job changed its text, stroke, surface and border on both screens. Reload restored the starting data.

The 50 measured role and colour combinations had minimum ratios of 5.44:1 for text and glyphs, 4.34:1 for boundaries and 7.34:1 for focus. The smallest measured inset around a stroke was 1.08 CSS px. The checks use resolved solid backgrounds, inherited SVG stroke, transformed path bounds and clipping ancestors. The UI glyphs have no masks, filters or image substitutes. The ratios exclude decorative cloth. Inspection of the actual captures is separate from the calculations.

This is one fictional product under Chromium. It does not establish accessibility compliance, operator preference or improved generation. Physical touch, assistive technology, forced colours, other engines and native zoom remain untested here.
