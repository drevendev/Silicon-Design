# The Ash Gate

[Open the exercise](index.html) / [На русском](index.html?lang=ru) / [Foundry answer key](../../docs/foundry.md#the-first-exchange)

This fictional, silent encounter is a working version of [#85](https://github.com/drevendev/Silicon-Design/issues/85) and [#95](https://github.com/drevendev/Silicon-Design/issues/95). Open the HTML directly. No account, server, download or sound device is needed. Changing language or reloading starts a fresh draft. No choices or answers are stored.

## Follow one choice

Hire **Ash** for the guide sequence. Three brass pay for one captain. The other two guards are already on duty. Hiring Soot or Moss changes the captain's seal and leaves one brass. Hiring Flint replaces Ash in front. His spear cannot stop Hammer. He falls alongside Soot and stays down when the bell rings. This extra branch is original to the exercise. Speed and reach are draft information only. Playback follows a scripted order.

Use **Step** and **Back** to freeze an aim, impact or settled result. **Play** runs at 1.8 seconds per frame, or 0.9 seconds with **2×**. Tab to a fighter and press Enter to inspect health, gear, position, sockets and events so far. Escape or Back returns to that fighter. Inspection and a hidden tab pause playback. Resume explicitly. **Rewind** keeps the draft. **Redraft** restores the purse.

| Stop | What to inspect |
| --- | --- |
| Formation | Compare the two faces on the left with their draft portraits. The bow is behind the shield. The third of Soot's five sockets is vacant. |
| 1–3 | Scout aims before the result appears. A miss leaves Soot at 4. |
| 4–6 | The kite shield takes 3. Ash keeps 8 health. The split shield persists after the impact banner clears. |
| 7–9 | The furnace hits two recipients. Ash has 4 left. Soot falls at 0 in the same rear slot. |
| 10–12 | Moss rings the bell. Soot stands with 2 health. The bow, vacancy and inspection target stay in place. |

## Compare presentations

Hold captain, language, viewport and speed constant. Replay **Roster** and **Field**. Both read the same frame and event log. The roster puts portraits beside the tallies. The court shows ranks against the furnace arches and draws each path from its source. A miss can settle locally. A revival reverses the prior reading of a fallen position, so it is worth testing a momentary portrait while the slot remains visible.

Repeat the field pass with **In place** and **Illustrated**. The second version uses the centre only on frame 11. Both spend exactly one frame there. Switch **No art** on to suppress the court painting, portraits and interruption without losing names, equipment or counters. **Less motion** starts from the system setting and can be changed here.

**Broken example** is an intentional negative control. It covers the formation on frame 11 and swaps the two left rows visually on frame 12. Focus inside the court clears the obstruction for inspection. The underlying battle record and controls are unchanged. Return to **In place** to compare the correct positions.

Before giving hints, open **Questions**. In any separately authorized session, record the presentation, captain, language, speed, motion, artwork, frame and timestamp with each exact answer. Keep uncertainty, wrong identities and preference reasons separate. There are no viewer responses here. The earlier owner judgment in #85 concerns a different screen.

## Drawing and review

The four offers share a six-field comparison. Four columns fit the 1100 px draft. The 320 px version uses two columns with deliberate vertical scrolling. The wider field puts the health strip beside each owl. An initial stacked version left the equipment too small against the surrounding stage. Narrow views keep the strip below each owl and reserve space above the mask for the change on impact.

The original SVG drawings use the same face and different equipment for Ash and Soot. The court, masks, seal and tools are drawn here in [court.svg](court.svg) and [art.js](art.js). The local [Dry dock frame](../decisions/evidence/ports/partner-1100.png) shows how a position and a changing object can remain identifiable together. The existing [study](../../research/steam-interface-study.md) records equipment outlines and local impact light. Its external gameplay image was unavailable for a fresh inspection. No reference pixels were copied.

## Reproduce the checks

Use the Playwright setup in [CONTRIBUTING.md](../../CONTRIBUTING.md). From the repository root run

```sh
node --test tests/encounter-model.test.cjs
node tests/encounter.browser.mjs .test-qa30/encounter
```

The browser journey writes local captures and `encounter.json` with the browser version and all 13 states per viewport and language. The tests compare the three decision points of each exchange, health, pending actors, recipients, gear, hit rectangles, focus return and retained vacancy. A scripted clock checks timing. The original tilted fallen figure exceeded its button bounds in the first check. Scaling the fallen artwork inside its fixed target removed the overflow.

We checked Windows Chromium 151.0.7922.34 with Playwright 1.62.1 at 1100 × 820 and 320 × 820 in English and Russian. The field and roster played the same event trace at normal speed. The quiet and illustrated field passes matched at normal speed. At double speed with reduced motion, we replayed the illustrated pass with and without art. We inspected the draft, impact, split shield, fallen state, illustrated return, roster and text fallback at their rendered sizes. The three model tests cover draft costs, the canonical exchange and Flint's alternative. Touch and reduced motion are emulated. Physical devices, assistive technology, player recognition and preference remain untested.
