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

## Repeat purchases and expiring lots

[Trading quay](quay.html) and [the Russian layout](quay.html?lang=ru) use two three-unit lots of the same lantern. The name opens details. Price, quantity and both purchase actions stay on the face. The timer waits for Start clock. Reset restores both lots and the purse.

1. With 40 gold, buy one from Heron A17 three times. Expect balances 36, 32, 28 and stock 2, 1, 0. Check each new history entry for A17, +1 and −4. Buy two blocks at one left. The sold-out control retains focus and rejects the fourth attempt. The other lot still has three.
2. Compare both button rectangles and scroll after each press. Click the upper padding of Finch B42's first Buy. The balance becomes 22. Tap its second Buy for the last two. The balance becomes 10. Compare the smaller painted face with the actual taller target.
3. Reset and start the clock. Open B42 by name and return. Tab must reach its own Buy. At six seconds the first vendor gives way to a travel panel in the same grid area. Its own heading takes focus if the departed vendor owned it. With Heron gone, Tab goes to Finch's name. With Finch gone, Tab goes to Review balance. Check the surviving lot's position with the long name.
4. At twelve seconds both panels are gone. Focus from a removed lot goes to Transactions, then Tab goes to Review balance. Repeat with both six-second deadlines in each processing order. Also start with focus on Review balance. It stays there, then Tab reaches Next exercise. Leave details open through both departures and return directly to Transactions.

The travel panel borrows the content height of its own shop. This and the smaller painted button are options to compare. The shopper's preference for them remains unknown.

## Two changes and a future partner

[Dry dock](drydock.html) starts with 7 supplies. Resolve once. Watch B2 and C2 form lamp L7, then A1, A2 and A3 become one higher-rank reed R8. All five inputs paid before the change. The idle reed at C3 did not. The hold now has 12. Refresh mid-effect. Look for one record, both outcomes and a usable next choice. Reload should never credit the old objects again.

Inspect Twine. Locate the one compatible inventory object, its previous positions and the placement condition for mooring rope. Switch to Oil, then Paint. Check the no-match case. Escape or tap Inspect again to clear. Refresh, take or skip. The board and nearby text carry the relationship on a small screen. Only a committed decision changes the log.

## Last crossing

[English](harbour.html) and [Russian](harbour.html?lang=ru) open with the same three shifts. Progress uses session storage. Reload to review an accepted action in this tab. Changing the starting condition or restarting clears the exercise. Follow the [turn table](../../docs/products/games.md#what-does-the-last-shift-cost) through early departure, the closed workshop, a shortfall and the final port. Watch the order W4, H1, signed result. Compare a skipped reveal, reduced motion and a reload before the glow ends. This fixture has no audio track.

## Short encounter handoff

For a future authorized encounter review, use an existing playable state and its reveal rules. The following fictional walk-through makes the checks concrete. It describes a protocol. No new fight or ballot ran for this release.

| Stop at 800 × 600 CSS px | Inspect in the actual frame | Record a failure when |
| --- | --- | --- |
| First decision | Enemy “Marsh gatekeeper” intends 6 damage. Guard blocks 4. Show “Guard leaves 2 damage” beside the action. Compare the same facts behind a disclosure. Which detail still needs to expand? | The consequence or enemy behaviour needed to choose is hidden until expansion. Judge the wording and task together. |
| Long name, Peek and Inspect | Try “Смотритель северной переправы”. Reveal only the permitted next object, then open and close its reader over the compact table. Check at the next choice too. | The name covers the cost, the compact reveal vanishes early, a second scroll traps the action, or return loses selection, reading position or visible focus. |
| Entrance, impact and next decision | Watch portrait and dialogue together. Repeat the hit at normal speed and reduced motion. Compare target bounds and click again after recoil. | A jerk hides the response, a moving target takes the next input, or the next choice appears to belong to the previous enemy. |
| Reward, defeat and retry | Run both branches with EN and RU copy and repeat at the supported narrow width. Use keyboard and pointer in addition to the scripted path. Inspect the visible viewport before scrolling. | The reward covers Continue, the reader clips, or Retry works by script while outside the reachable region. |

For each stop, capture build, side, locale, scale, viewport, state, action and exact clipped or scrollable region. Record command success and visible fit independently. Keep useful portrait, palette, timing, recoil and reward details even from a losing build. Preserve unlocated complaints as such.

In an authorized comparison, pair the release and Anti Slop directly on the same fixture, with side assignment balanced across planned pairs. Ask which version makes the reviewer want another fight and why, including when both work or both disappoint. Keep preference separate from fit. [The previous report](https://github.com/drevendev/Silicon-Design/issues/67) covers one owner's knockout. Later rounds contain only surviving builds.
