# One exercise per tab

The [lantern exchange](exchange.html) and [document desk](desk.html) are fictional exercises. In [#111](https://github.com/drevendev/Silicon-Design/issues/111) a draft in one tab replaced a paid order from another. Two people comparing versions should be able to make different choices. We gave each top-level tab its own history.

## What survives

- The [model](model.js) writes to the current tab's `sessionStorage`. Reload here to resume. Two tabs may start with the same data, for example when duplicating a tab. Later actions affect only the tab where they happen. Plan to finish before closing it.
- The main exchange and its Plain, Engraved and Luminous versions share a key within the same tab and origin. The desk has a separate key. Opening a second tab lets you compare different orders. Browser treatment of local file origins can vary.
- On first use, an earlier shared record and any exchange diagnostic are copied from `localStorage` when available. Those earlier keys remain read-only. Another fresh tab can start from that historical copy.
- Under **Scenario controls**, reset removes the current exercise's tab record and any exchange diagnostic belonging to it. A small marker prevents another import into this tab, including on reload. Resetting the desk leaves the exchange intact.

## Recover a draft

Press Escape in Preview to keep the draft. Reload, select Preview and inspect the same note before committing. If an older document encounters a changed record within this tab, a stale confirmation spends nothing. Copy the selected note before reloading. Choose the fitting again, restore the note in Preview and check the new terms. A conflict at the desk also leaves the saved history intact.

If tab storage is unavailable, the exercise runs in memory and shows a warning. Copy unsaved text before leaving. A failed reset keeps the page open. The separate check for a changed record helps with outdated pages. Isolation between tabs comes from separate storage areas. There is no shared transaction, synchronization across devices or coordination between simultaneous same-origin frames inside one tab.

## Checks on 30 December 2026

Run from the repository root with [Playwright installed](../../CONTRIBUTING.md#further-checks).

```sh
node --test tests/decisions-model.test.cjs
node tests/tabs.browser.mjs .test-qa30/tabs
node tests/decisions.browser.mjs .test-qa30/decisions
node tests/illustrations.browser.mjs
```

In Chromium 151.0.7922.34 on Windows the [two-page test](../../tests/tabs.browser.mjs) ran 32 checks across loopback HTTP and local files, English and Russian, at 320 and 1100 CSS pixels. Each pair could read the same test key in the old shared store. The following outcomes held after reload.

1. Both Space keys were down before either confirmation fired. The wren left 24 tokens and the moth left 23 in its own tab. Both orders still needed hanging. A moon confirmation overlapped the other tab's reset. The first tab kept both orders and 16 tokens, the other returned to 30. All three material versions saw the two orders in the first tab.
2. Both desks copied the same active worker. One completed A's job while B was selected, then dismissed the notice. The other stopped its older job and reset. The first desk kept the saved attempt, its owner, selection and dismissal. Escape returned to the exact attempt.
3. An injected change within one tab blocked a stale confirmation. The test read the selected text and re-entered it by keyboard after reload without using the system clipboard. An early narrow capture showed competing retry and reload messages. The revised dialog gives one recovery instruction and keeps Back in view. We inspected both widths.
4. Denying tab storage left new work in memory. Reload discarded it without changing the historical record or the other tab's order. The [model tests](../../tests/decisions-model.test.cjs) also cover a failed import and a refused reset.

These are synthetic checks in a single browser engine. No physical device, real order or participant study was involved.
