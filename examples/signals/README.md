# Night watch

[Play in English](index.html) / [На русском](index.html?lang=ru) / [Read the separate event ribbon](ribbon.html)

A fictional, silent lantern game for [upgrades](https://github.com/drevendev/Silicon-Design/issues/57), [input](https://github.com/drevendev/Silicon-Design/issues/58) and [symbol size](https://github.com/drevendev/Silicon-Design/issues/100). Open the HTML directly. The lighthouse, coast and signals use original SVG and CSS. The starting points were the [courier lantern exercise](../../docs/products/games.md#when-does-the-last-purchase-get-used) and the [local range frame](../comparison/after/range1280.jpg). The range separates the stationary command from the moving target. Here a fixed Catch control provides another way to reach the shard. No external images or audio are loaded.

## Play through

1. Flash for a coin. The near post lights. Each signal replaces the falling shard and starts a six-second clock. Press the shard or Catch for two more coins. Letting it expire never blocks the next purchase.
2. Spend two coins on the lens. The brass ring appears before the next flash reaches the far post. Spend three on the splitter. Look for its fork, then send another signal to light the side channel.
3. Reload this tab. The fittings, hits, shards and coins survive. Active beams, temporary bonuses, playback and presentation settings start fresh. The example uses session storage. If denied, it warns that changes last only until reload.
4. Keep signalling with both fittings. Start the night watch when ready. Three beats light the posts without paying twice. Replay or return to the working lantern. The result scrolls into view on a short screen.

[Moving shard at night](evidence/en-1100-night.png) / [Dawn in monochrome with the size samples](evidence/ru-320-mono.png) / [Complete lantern](evidence/en-1100-complete.png) / [Final controls](evidence/ru-320-finale.png)

## Review on 30 December 2026

Run `node tests/signals.browser.mjs .test-qa30/watch` with [Playwright](../../CONTRIBUTING.md#further-checks). Windows Chromium 151.0.7922.34, DPR 1. In English and Russian at 320 and 1100 CSS pixels with 480 px height we checked both lighting settings, monochrome, still and moving targets, accessible names, 14/16/18 px symbols, expiration, pause, resume, claim, reload, paid upgrades and replay. The clock is scripted. The published full-page captures include content below the fold.

- The first graphic label removed the accessible name of Catch. The button now names the action, object and seconds. Expiration returns keyboard focus to Flash only if Catch held it. Enter and Space produced the next signal. Expiring while reading the rules left focus there.
- A moving shard initially covered the left edge of Flash at 320 px. At 3.85 seconds an edge tap paid a bonus instead of a signal. Moving the fall path left passed locally but [failed on Linux](https://github.com/drevendev/Silicon-Design/actions/runs/52791533415). The central half now bounds the button regardless of caption width. The regression widens the Russian caption, measures the gap and requires the edge tap to give a second hit and zero shards.
- The lantern had both its own light and the browser tap highlight. Only its button now suppresses that highlight. The SVG and caption inherit the change. Pause retains native feedback. Four alternating emulated taps at 390 × 844 produced four hits and four coins. The keyboard outline remained visible.
- The first 18 px sample wrapped the coin onto a second line. Narrow samples now put three marks beside their numbers on one line and retain text in the accessibility tree.

Ask which purchase was visible immediately and whether the player wanted more time before the finale. Ask them to match the chipped shape to its moving target, distinguish it from the coin and burst, and read time remaining without colour. Record their answers before explaining the marks. Separately observe first and repeated presses on a named phone and browser. No player responses, physical-device results, assistive technology or real game patch are claimed here.
