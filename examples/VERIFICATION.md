# Specimen verification

## 30 December 2026, second release

On Windows with Playwright 1.62.1 and Chromium 151.0.7922.34, the [separate board repair](board-repair.html) kept the Owner menu inside 390 × 844 and 1280 × 844. At 390 px the earlier menu ran 27 px beyond the viewport. Priority used to cover the bottom 24 px of its trigger. The repair leaves a 12 px gap. The [browser checks](../tests/interaction.browser.mjs) exercise real activation, visible focus, recovery and the sticky corner after scrolling both axes. The [record](../research/interaction-2026-12-30.md) distinguishes the public examples and injected failures from the unavailable original applications.

## 30 December 2026

Windows Chromium 151.0.7922.34 with Playwright 1.62.1. [Reproduction commands](../CONTRIBUTING.md#further-checks) and [release decisions](../research/release-2026-12-30.md).

| Exercise | What the check establishes | Limit |
| --- | --- | --- |
| [Links](../tests/links.browser.mjs) | 320 and 1100 px. Research with a diagonal arrow fails. A hover pseudo-element, inline SVG and CSS mask reference fail. Plain Research receives focus and navigates to its fragment. Dispatch, Mosslight and Field Notes retain the three brief destinations, names and visible focus. All three journal structures open and leave the book. | The mask check reads computed styles. The test scans selected controls. The historical comparison and deliberate link failure remain intact. |
| [Twill](kit/README.md) | Eight journeys across both languages and themes at 320 and 1280 px. Ten enlarged-text checks on two screens. The glyph detector catches the invisible and clipped shuttles. [Measured pairs and bounds](kit/evidence/kit.json). | Root text enlargement uses CSS. No native zoom or actual operator tested. |
| [Tab recovery](decisions/TABS.md) | 32 checks across loopback and local files at 320 and 1100 px in English and Russian. Two purchases, intervening reset, worker ownership, dismissal, reload, denied storage and older records. | Independent top-level tab histories. Same-tab frames have no locking protocol. |
| [The Ash Gate](encounter/README.md) | Both languages at 320 and 1100 px, 13 states per pass. Compare roster to field and illustration to held frame. Inspect, return, replay faster with reduced motion and hide art. The failed placement remains selectable. | Scripted sequence. No viewer answers. |
| [Guard's watch](signals/ribbon.html) | Five groups at 320 and 1100 px in both languages. Contact, disclosure, expiry, clipped light, dense layout, monochrome and silent playback. | The scripted facts cannot measure how a viewer reads a symbol. |
| [Night watch](signals/README.md) | Both languages at 320 and 1100 px. Verified symbol widths, bonus expiry and focus, pause and resume, two fittings across reload, voluntary finale, result and replay. Emulated touches at 320 and 390 px. | No physical phone, hosted Bellbloom retest or player responses. |

These are checks of specific fictional examples. They establish neither accessibility compliance nor a preference result.

[27 December illustrated revision and matched checks](../research/release-2026-12-27-2.md). See the [interactive comparison](comparison/index.html) for the current captures. Earlier checks below apply to the dates shown.

## 3 November 2026

New original decision examples have a separate [17 November verification record](decisions/VERIFICATION.md) and source hashes. They do not alter historical trial artifacts or the checks below.

## Capacity fixture — 14 November 2026

This section concerns only the new original `capacity.html`; the earlier
specimens and historical captures below remain unchanged. No comparative
generation/preference run or fresh model exercise was started.

The optional native-browser check uses an existing Playwright installation:

```sh
node tests/capacity.browser.mjs
```

`SILICON_BROWSER_PACKAGE` may identify an already available Playwright package;
`PLAYWRIGHT_BROWSERS_PATH` may identify its installed browsers.
`SILICON_BROWSER_OUTPUT` selects a local evidence directory; otherwise the check
uses a new OS temporary directory. No install, server or external requests are
needed: exact local HTML bytes are fulfilled at a synthetic secure origin.

Chromium 151.0.7922.34, DPR1; 10/10 scenario checks pass, no page errors. EN/RU
each cover nine fully visible usable offers at 1080×800 without page/main
scrolling; truthful purchase/gold/stock updates, invalid/excess/empty drafts,
stock exhaustion and no funds; exact item/rules disclosure with keyboard
activation and focus return. The separate 96-item catalog exercises real search,
price sorting, retained drafts, no-results and purchase. All values/state are
fictional and reset on reload; no private game or save is involved.

390×844 and 200% text enlargement retain all nine offers and reachable purchase
paths with deliberate vertical scrolling, without horizontal loss in the
checked cases. Text enlargement is not native browser zoom. The base-state
necessary text is 16px, and measured input/item/action targets are at least
44px high; those observations do not establish accessibility compliance.

Retained original captures:

- [RU base](previews/capacity-ru-base.png)
- [RU narrow, last offer after purchase](previews/capacity-ru-narrow.png)
- [EN large catalog](previews/capacity-en-catalog.png)

[Source, context and check record](../research/reference-capacity-implementation-2026-11-14.json).
Autonomous model retrieval/design quality, audience preference, native zoom,
physical devices, controller, assistive technology and complete contrast/state
coverage remain untested. The existing historical checks are reported below.

Scope: three same-brief Field Notes directions and revised Dispatch/Mosslight browser prototypes. Windows, in-app Chromium browser, Python 3.14.7, Node.js 24.19.0. This is implementation verification, not a usability study or accessibility certification.

## Offline checks

```sh
python tools/check.py
python -m unittest discover -s tests -v
node --check examples/specimen.js
node --check examples/field-notes-data.js
node --check examples/field-notes-directions.js
node --test tests/specimen-model.test.cjs tests/field-notes.test.js
```

Repository contracts pass: local Markdown/HTML links, five skill names/descriptions/frontmatter, pinned sources and 20 declared palette pairs. Lowest declared ratio: 3.52:1 for a boundary with a 3:1 threshold; declared text pairs pass 4.5:1. Nine checker tests and nine behavior tests pass (seven workshop/game, two field-book).

Additional opaque text/background pairs calculated with the same luminance function: ink/paper 12.770, muted/paper 6.009, red/paper 6.084, contact kept accent/ink 9.408, contact supporting text/ink 8.989, raised/Dispatch ink 14.213, bench scope/Dispatch ink 10.256. These cover named combinations, not every rendered pixel or the complete interface.

Host skill-creator quick_validate.py could not run because its Python environment lacks PyYAML. The repository's own independent skill-metadata checks passed for all five skills. No package was installed merely for that duplicate check.

## Actual browser work

| Scope | Checked |
| --- | --- |
| Field Notes, wide | Atlas, contact sheet and reading room rendered at 1280×900; one photo, same three observation texts and capabilities. Actual screenshot bytes are 1265×889, as returned by the browser capture. |
| Field Notes, narrow | 390×844 atlas/selected observation/book, contact/reading reflow; no page-wide horizontal overflow in observed states. Diagram selection scrolls to the observation on a phone. |
| Field book | Fresh empty view; select chair, keep, populated view; empty-note error/focus; Cyrillic and literal markup-like note; save/edit; saved note/draft retained across direction/book switching. Reload clears the visit. |
| Dispatch, wide/narrow | 1280×720 and 390×844: work-order rows, actual address values/actions, empty/populated handovers. Missing/original address rejected, corrected 18a clears only lamp; collection clears turntable; open record/undo restores lamp and selected correction; waiting radio lacks checked seal and remains blocked. Reset restores fixtures. |
| Mosslight, wide/narrow | 1280×720 and 390×844: painted base/completed images loaded; make 8/3 → 2/1; open/close journal while crafted; hang leaves 2/1; completed lantern aligns with the hook. Gallery switching retains phase. Reset restores 8/3 and making action. |
| Repetition | Duplicate craft/finish and blocked transitions covered by model tests; in browser, completed action is unavailable. No extra celebration or wait on journal opening. |
| Inputs | Pointer interactions; focused textarea on error, corrected radio after undo, hanging action after make. A limited keyboard pass is recorded below; no full keyboard or screen-reader audit. |

Limited keyboard pass: at 390×844, selecting an atlas mark focuses/reveals the article; Tab advances to its keep control. Space activated a reading-room keep, which appeared in the field book; reloading that populated book returned it to zero. This does not constitute a complete keyboard audit.

The complete DOM/copy order and lower book/journal surfaces were inspected. Pixel-matched reference reconstruction was not the task. Screenshots are evidence of those states, not a whole-artifact preference result.

## Untested and limits

Actual browser zoom/text-only enlargement, OS high contrast, live reduced-motion media emulation, screen readers, native game runtime/controller/touch hardware, EN/RU full-interface localization and real-audience response remain untested in this revision. Reduced-motion CSS disables the image transition; that is source inspection, not an emulated preference test. CSS viewport resizing is not physical-device testing.

There is no backend, saved account, persistent game, shipping or printing integration. Fictional content is explicitly labelled. The completed painting has slight generated brush-detail drift. No matched Anti Slop baseline or blinded preference trial has run; see [protocol](../research/benchmark.md).

[State sheet](STATE-SHEET.md) &nbsp; [Located visual findings](REVIEW.md).

## Blind-test runner — 14 November 2026

This is runner verification, not new gallery/design acceptance. The bundled blind-test template was rendered in Chromium151.0.7922.34 at1280x900 and390x844. Model-facing captures masked every study image while preserving its box; wide/narrow wrapper control placement was inspected. Left/Tie/Right remains a single ordered row inside both viewports. Selection keeps the task visible and unsubmitted; its pending choice and a subsequently edited comment survive reload; only Next commits. A set vote cannot be confirmed before all member screens display on both sides; exposure history is exported and is not evidence of human attention. Synthetic test exports are qa:true. Original completed protocol1 votes were validated and retained unchanged; no new human result is claimed for protocol2.

Repository checks and13 Python unit tests pass, including a different-product synthetic corpus build, seeded24-task balance, corpus verification and foreign-answer rejection. Skill quick validation passes using a task-local PyYAML installation; this is not a runtime dependency. Full screen-reader/device testing and a human retest of the corrected runner remain unperformed. No private corpus, raw human votes or purchased image bytes are committed.

### PR38 pre-merge review

Reviewed again against master701fd26. Found and repaired an inline closing-script roundtrip error, Python/JavaScript numeric hash differences, invalid imported cursor/preferences/draft structures, missing set exposure validation, and confirmation before current captures loaded. New hashes use typed finite binary64 encoding and preserve legacy verification; changed runners cannot silently import a corpus from another runner revision. Startup controls wait for integrity verification. Screenshot failure leaves confirmation disabled; callbacks from older paints cannot credit the current pair.

Validation now passes15 unit tests plus the optional offline Chromium integration check at1280x900 and390x844. It exercises post-choice comment/reload, explicit confirmation, cached-image set coverage, invalid-cursor import preserving existing answers, and broken captures blocking submission. The review's first browser assertion read a previous corpus's storage key; the fixture was corrected to read the active corpus and rerun successfully. No human votes were generated. Reproduce the original synthetic fixture with `python tests/prepare_blind_runner_fixture.py <temporary-output>`, set `BLIND_TEST_PLAYWRIGHT` to an installed Playwright module when it is not resolvable as a package, then run `node tests/blind_runner_browser.mjs <temporary-output>/good/Blind-Test.html <temporary-output>/broken/Blind-Test.html <report-directory>`. Playwright is a QA tool, not a viewer runtime dependency. Device/AT limits above remain.

## Release 2026.11.15.1 — fresh observations

Source revision: `ac944d4b7d2893d6442c858fad1c3d58edd3a7f5`. The [release matrix, source hashes and actual receipts](../research/release-2026-11-15.md) distinguish source/contracts, observed rendering/input, author craft judgment and owner acceptance. The earlier observations above are historical, not relabeled as this version’s tests.

Windows / Playwright 1.62.1 / Chromium 151.0.7922.34, DPR 1 and default 100% browser scale. New fictional examples were opened at 1280×900 and 390×900, plus 320×844 English/Russian populated, blocked and empty states; long names and full event status reflow without page-wide horizontal scrolling. At 390×844 CSS 200% text was **measured as a 32 px root font**, with deliberate vertical reflow. The first rule failed to override the base font and was corrected before this evidence. This is not native browser zoom.

Ten craft scenarios pass actual mouse and Enter/Space input, full text/icon/padding activation, anchored visible menu, both-axis sticky corner, retained search/filter/mode quantity, inspector/help/removal/Undo focus, exact 12,480 confirmation, stale-stock refusal without charge, source totals/denominator/stacking, glyph surfaces/states/bounds, and real download/disclosure. The original failing board and intentionally authored new baselines remain separate. Ported PR #24 cases were also inspected at 1280×844 and 390×844; the recovery/board narrow containment was corrected. Its historical exploration inspection remains explicitly 1280×720 plus a 390×844 iframe at 80%, distinct from fresh full-size viewports.

The whole-site runner was inspected at 1440×1000 and 390×844: independent real HTTP websites, nested routes and relative CSS/SVG/JSON, stable current pair/draft, Next-only commit, reload/resume, defect separation, valid import/export, rejected corrupt/foreign imports preserving answers/drafts/cursor, a separate two-pair corpus, early stopping and storage-denied export pass. Wide sites appear side by side; narrow sites stack at reading size. Screenshots and width controls are labeled separately from native browser zoom. Seven candidates with selected complete round robin have 21 ballots and zero set ballots; 126 requires explicit five-surfaces-plus-coherence configuration. The legacy runner and all ten existing capacity scenarios also pass. Synthetic answers are `qa:true`; no owner voting or new generations occurred.

Source/package checks pass after immutable repinning: 42 Python tests, 13 Node tests, 12 activation-corpus cases, handbook/isolated portable-folder/revision/palette checks and diff whitespace. CI includes the same source checks plus all four browser scripts. Activation validation proves the corpus contract, not autonomous native model activation.

Physical devices, native browser zoom, AT/forced colors, controller/touch hardware, learning, general generation improvement, cost and explicit owner acceptance remain unverified. The new examples are fictional corrections, not adopted Scriptorium or game redesigns. [Matched captures and receipts](craft/evidence/) contain no restricted assets, private screenshots, raw votes or private paths.

## Critical PR #50 follow-up

The [review findings and corrections](../research/pr50-critical-review-2026-11-15.md) identify later locale/viewport, export-validation and coverage gaps in the initially green version. [New scoped receipts](craft/evidence/pr50-review/) supersede the initial runner observations for current implementation behavior; initial source-bound receipts above remain historical. The additional actual browser suite covers schema-2 single surface and explicit multi-surface/coherence, real EN/RU entry pages, measured frame viewport/document language, URL-valued route-query export and useful malformed-startup handling. Final-head validation is recorded in the PR. No new human study, product adoption or owner acceptance is inferred.

## 16 December 2026

Windows, Playwright 1.62.1 and Chromium 151.0.7922.34. The [ports suite](../tests/ports.browser.mjs) uses local files, 844 CSS px height, widths 320 and 1100, default scale and emulated touch. [Machine receipt](decisions/evidence/ports/ports.json). Quay and crossing run in English and Russian. Dry dock runs in English.

- **Quay.** [Wide](decisions/evidence/ports/quay-en1100.png) and [blocked narrow](decisions/evidence/ports/blocked-ru320.png). The long Russian name wraps to three lines at 320. Both name ranges, effects, actions and reasons stayed in order. The first Buy target was 48 CSS px high. The neighbouring painted face was 34.375 px high, with a 48 px or taller target. Three purchases retained both rectangles, focus and scroll. A fourth left stock, funds and history unchanged. Actual padding click and second-action touch worked on B42. Controlled Chromium clock advancement exercised both staggered orders, simultaneous expiry in either order, outside focus, next Tab and a reader left open through removal. The [first Linux run](https://github.com/drevendev/Silicon-Design/actions/runs/49740971553) caught a button face as tall as its target. The target now reserves four pixels above and below the face even when the price wraps.
- **Dry dock.** [Wide](decisions/evidence/ports/partner-1100.png) and [narrow](decisions/evidence/ports/partner-320.png). Interrupted two transformations during the highlight and reloaded to 12 supplies and one record. Checked reduced motion, hover, Tab, touch inspection, wrong rank, no match, switch, Escape, refresh, committed choice and skip. Initial keyboard preview was missing. Switching to bubbling focus listeners restored the correct input outlines and hint. No random draw exists here.
- **Crossing.** Compare [opening](decisions/evidence/ports/opening-en1100.png), [turn](decisions/evidence/ports/turn-en1100.png) and [completion](decisions/evidence/ports/settled-en1100.png). The first narrow auto-scroll exposed the heading while the offer remained below the viewport. The corrected [live 320 px frame](decisions/evidence/ports/live-ru320.png) includes the heading below the sticky objective and the whole first offer. Separate full-page captures begin at scroll zero. Verified normal highlight, skip, reduced motion, reload during presentation, selection and scroll on nested return, 2/1/0 boundaries, payment, closed workshop and final port. The exercise is silent.
- **Copy.** The new states check rendered text, attributes and generated CSS. The [source fixtures](../tests/test_ui_copy.py) include both requested phrases in EN and RU, encoded separators and mathematical controls. The source check covers literals and selected notation. Ambiguous formulas and arbitrary runtime assembly require review. The previous synthetic runner, craft, capacity, decisions and transition journeys passed after the copy changes. Inspected selected wide and narrow captures of those examples and the gallery. Dispatch, Mosslight and all three Field Notes directions had no horizontal page overflow at 1280 and 390 CSS px.

These are original fictional examples. The encounter checklist is a worked review for future use. No real product trial, physical touch, listening, assistive technology, preference, model selection, cost or accessibility conformance was assessed.

## 18 December 2026

The [first branch run](https://github.com/drevendev/Silicon-Design/actions/runs/50394610201) failed to reveal the preference with Enter after Escape in [Nightjar controls](decisions/controls.html). The PR run passed on the same revision. The dialog restored its opener immediately, then an extra `close` listener focused it a second time. This could divert Enter back to the reader.

On Windows with Playwright 1.62.1 and Chromium 151.0.7922.34, the local reproduction closed the reader via a scripted Return click and focused the compact button in the same task. The queued event moved focus back to the opener in five of five repeats at each width. With the duplicate handler removed, the compact button kept focus in all ten repeats. Escape also returned to the opener. Enter revealed the bilingual preference and its focus outline was visible at [320](decisions/evidence/focus/320.png) and [1100](decisions/evidence/focus/1100.png) CSS pixels with no horizontal page overflow.

The [browser suite](../tests/decisions.browser.mjs) retains the keyboard path and checks the immediate focus move separately. All 11 groups passed on local files. The [receipt](decisions/evidence/focus/browser.json) records the source hashes and limits. These checks cover a teaching example. Phone hardware, assistive technology and the product-specific paths in #14 and #58 remain untested here.

## Glass Post on itch.io

On 22 December 2026 we served the [fictional study](itch/index.html) over loopback HTTP on Windows and inspected it in the desktop app's browser. The [asset notes](itch/ART.md) identify all six generated illustrations. The page simulates a launch and two outcomes, with no external service.

| CSS viewport | Observed |
| --- | --- |
| 1440 × 960 | The dark canal banks framed the central banner. The simulated launch left the three panes and four dark windows visible. All images loaded. The larger and smaller covers retained the title and cargo. |
| 1280 × 720 | The launch was visible. Initially the browser centred the focused departure button after launch and scrolled the roof out of view. Focusing without automatic scroll and centring the whole scene when it fits kept the frame between y = 59 and 661 through both keyboard paths. |
| 390 × 844 | Without the banks, the banner and native-size text still fit. Checked the balanced opening heading, keyboard traversal to the poster link, and Escape back to the top opener. |
| 320 × 800 | Both departures, retry, the lower settings opener, the small listing checkbox and Escape worked. The launch overlapped the decorative prow tip but left the pilot, glass and four windows visible. |

No horizontal page overflow was measured at these widths. Enter on **Leave now** lit three windows and left the roof dark. Retrying, tabbing to **Wait for four** and pressing Enter lit all four windows and the roof lantern. Reload returned to launch. We inspected the paintings separately from the captions.

An independent text-only trial explicitly invoked the local game skill for a fictional Russian Windows demo about revealing censored letters. It produced listing copy, an illustration brief, a native download route and a plan for unavailable captures. Its Headers value lacked a colour. The guide now requests a colour for that field. This was a single draft trial before the final wording changes. The separate routing corpus has only been validated offline for this change.

No live draft, upload, hosted embed, actual phone, assistive technology, player recognition or conversion was tested.

## Signal Foundry

On 27 December 2026, [the browser journey](../tests/foundry.browser.mjs) exercised the [workshop](foundry/index.html) and [range](foundry/range.html) from local files in Chromium 151.0.7922.34 on Windows with Playwright 1.62.1. Each ran in English and Russian at 320 × 820 and 1400 × 820 CSS pixels. We also exercised 125% root text, a 420 px rail inside the wide page, a scrolling dialog and a resize to 820 × 390. Inspected full-page captures at narrow and wide sizes.

- The workshop retained the typed count and focus on resize. The two stock readers agreed at zero, two, three, four with two reserved, unknown and 12345678. A full bin offered space management. Queue, start and pause kept the neighbouring control offsets locally. The first Linux run moved Pause 14 px when the longer Russian Resume label appeared. The primary button now reserves its full width from the start. A new prism plan left the paid lens and its receipt intact.
- A delayed close handler could take focus away from the next keyboard action. Native dialog return now handles mounted callers. After simulated removal, the heading receives focus explicitly. Tested a nested choice, Escape then Enter at confirmation, rapid repeat, confirmed clearing, a replacement part and a draft in the other line.
- Tested the visible Help action and the spark explanation with focus, pointer, Escape and emulated touch. Checked the catalogue order and empty filtered result. The copy check ran at idle, blocked, queued, running, paused and completed. A later interaction introduced U+00B7 in an accessible label. The check rejected it and passed again after removal. A separate generated pseudo-element also failed as intended.
- In the range, the pointer path was archer, events, skip and claim. Focus began on the archer, moved to the dialog's Back button and then to Skip after opening events. Manual close returned to the archer. Both routes to the result focused Claim, then the tree heading. A transparent test layer intercepted the left edge. Removing it let the first tap open the tree. Also exercised the caption, opposite edge and a deliberately colliding language link.
- The initial 1400 px run moved the target down 19 px when playback controls disappeared. Reserving the report area and preventing scroll on direct pointer settlement preserved the measured bounds through impact and report. Also checked an off-centre target with instant reduced-motion settlement. The exercise has no audio.
- Drag release left the root selected. Two emulated contact points changed node spacing. Keyboard selection, zoom, purchase, history and return preserved all three original centres across purchase and return. Explicit overview exposed the new child.

These are synthetic checks. Root text scaling and resize do not simulate browser zoom or physical rotation. No physical phone, assistive technology, model activation, player understanding, preference or real-product adoption was tested. The separate recruit, grouped event and crystal exercises are paper prompts.

## Recovery and return on 29 December 2026

Playwright 1.62.1 drove Chromium 151.0.7922.34 on Windows. The examples use fictional data. The review included narrow and wide captures of the warnings and the controls that remain available.

- [Last crossing and Dry dock](../tests/ports.browser.mjs) ran from local files at 320 and 1100 CSS pixels. A truncated JSON value previously left both pages blank. The 16 new combinations cover truncated data, an impossible record, denied access and a rejected write in each port at each width. One shift now reaches 5 supplies and one dock resolution reaches 12 even when saving fails. Invalid originals survive play until Restart. With storage available, restarting and reloading restores the starting balance. A tap followed by Space initially raced the focus transfer in one run. The test waits for the report heading to receive focus and checks the final shift before reading the balance.
- [Lantern exchange and Document desk](../tests/decisions.browser.mjs) ran over loopback HTTP. The recovery cases used 320 px in Russian and 1100 px in English. A missing physical copy and a null attempt now surface a warning. The desk preserves the unreadable value in place. The exchange preserves its diagnostic before replacing a bad record. Denied storage and failed resets leave the current page usable. Checked nested dialog return and immediate movement to the next control.
- In a fresh pair of pages, the first bought a wren for six tokens. The second chose a moth and tried to reset. The first page reloaded with 24 tokens, the accepted wren and a pending Hang. A similar stale edit and reset left the original desk worker in A. [Model tests](../tests/decisions-model.test.cjs) cover the next order after a completed one. The three self-contained material versions were rebuilt and exercised.

The two-page check sequences writes. Simultaneous changes still need a [product decision](https://github.com/drevendev/Silicon-Design/issues/111). These results cover emulated input and synthetic data. They establish no device, participant, owner or model outcome.
