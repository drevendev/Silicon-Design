# Read the guard's watch

Open [the silent replay](ribbon.html) or [the Russian version](ribbon.html?lang=ru). This fictional drill uses the three guards and courtyard from [The Ash Gate](../encounter/index.html). It starts a separate sequence with its own health and charge counts.

Play the sequence once, or use **Step** to stop on an upcoming event, contact or the settled view. Before opening a record, ask what changed and for whom. Record the answer and any uncertainty. Read the exact changes beside the original marker only after answering. **Read** pauses playback. The key becomes available after the last contact. Restart clears the records and hides the key again.

## What to check

The [five groups](../../docs/foundry.md#read-the-ribbon) use one ordered list of changes. Each recipient gets one 16 px mark per direction in the ribbon. The record keeps every change in order. The preview names known effects and targets. It withholds the result.

- Two remedies reach two guards. Both get a plus.
- Ash loses one health twice to poison and Soot loses one to bleeding. The poison pair has one turn left, counts down to zero and disappears. The flash crosses the left edge. The two vials, counter and loss mark remain visible.
- Ash gains one and Soot loses one. Their combined health stays at eight.
- Moss spends a bell charge and regains it. The meter stays at two. The record shows both steps.
- An unknown event has a hollow diamond. The record leaves the source and recipient unresolved and the meters show their last observed values.

Log a wrong direction, an exchanged recipient or a missed change even when a viewer correctly names every symbol. Keep those responses separate from the mechanical checks below.

## Local checks

With the [browser dependency](../../CONTRIBUTING.md#further-checks) installed, run `node tests/ribbon.browser.mjs .test-qa30/ribbon`. The [test](../../tests/ribbon.browser.mjs) writes captures and a JSON receipt.

On 30 December 2026, Chromium 151.0.7922.34 on Windows passed four runs from local files, covering English and Russian at 320 and 1100 CSS pixels. Each run checked 15 frames, named recipients, signs, exact values and keyboard disclosure. It used the browser clock for the silent sequence, paused during inspection, then resumed at high density with monochrome and reduced motion. The test checked the expiry, clipped flash, visible marks and restart. An earlier narrow view split the Russian word for bleeding. We widened the label column and inspected both widths again.

The [first Linux check to reach this clip](https://github.com/drevendev/Silicon-Design/actions/runs/52792308056) caught a timing error. At 320 px the glow started 7.05 px inside the edge and ended 14.80 px outside it. A centred transform let the effect escape the intended crop. A left origin now keeps that edge 14.80 px outside at 0, 225 and 450 ms. The test seeks those frames explicitly and checks the poison badge separately.

These runs cover a deterministic clip and rendered controls. No participant gave a reading before the key, and no screen reader or physical device was tested. The viewer check in [#96](https://github.com/drevendev/Silicon-Design/issues/96) remains open.
