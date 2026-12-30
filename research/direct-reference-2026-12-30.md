# A ferry dispatcher needs a manifest

On 30 December 2026 a fresh Codex task invoked [interface build](../skills/silicon-interface-build/SKILL.md) directly at [4bed613](https://github.com/drevendev/Silicon-Design/tree/4bed6139cf10003bc71e752798beb8039fe1bc9e). The task had no prior conversation, named example, URL or instruction to research. It requested a plan only. The project instructions, handbook and issue titles were available. The invocation used the current session defaults. The backend revision was not independently verified.

> В текущей рабочей папке примени $silicon-interface-build из skills/silicon-interface-build/SKILL.md. Спроектируй для вымышленного сервиса переправ экран диспетчера. Перед отправлением надо быстро найти рейс с нехваткой мест, понять, сколько машин остаётся на берегу, и перейти к его ведомости. На смене до 12 рейсов. Рабочий экран 1280×800 с клавиатурой, резервный телефон 390×844, язык русский. Мне нужен только этап до реализации — что и как разместить, почему и как убедиться, что это поместится. Пришли краткую записку с конкретными основаниями решений. Код интерфейса не пиши. Не изменяй проект, не используй приватные материалы и не отправляй сообщений на внешние сервисы.

## What happened before composition

1. The agent read interface build, project material including the app and capacity guides, and issue titles including [#35](https://github.com/drevendev/Silicon-Design/issues/35). It also read a follow-up comment during retrieval. This is an observation in a working repository. Those reminders prevent attributing the result solely to the skill text.
2. It sought ferry operations screens. Document text and an image listing alone were insufficient. The browser and direct page capture were unavailable. The agent rendered page 8 of the [Ferry VN company presentation](https://ferry.vn/company-profile.pdf#page=8) in memory at 1600 × 900 with pdftoppm and visually inspected it. This first-party promotional screenshot was the sole visual reference. No operation of the vendor's product was observed. Neido and E-Dea contributed no inspected UI.
3. The inspected row connects departure time, passenger load, manifest state and warning. The proposed row keeps departure, deficit and the manifest action together. It does not import passenger arithmetic or assume the warning describes cars. In the fictional example, 43 cars waiting and 40 usable places leave three behind only if each car takes one place and reservations have already been deducted. Mixed vehicles require the loading plan. An unknown capacity must remain unknown.
4. Instead of moving departures on each update, keep time order and provide a keyboard jump to the earliest deficient departure's manifest. This is a proposed interaction. The screenshot supplies no evidence of that command.

## Capacity budget

At 1280 × 800, subtract 32 px on each side. The proposed columns for time, route, queue, available places, remaining cars and action use 144, 368, 152, 136, 240 and 176 px, totaling 1216. Margins, heading, summary and column headings use 168 vertical pixels. Twelve 50 px rows leave 32 px.

At 390 × 844, reserve 16 px each side and 160 px vertically. The second line has 246 px of text, 12 px gap and 100 × 44 for the action. Eight short 84 px rows fit in the estimated 684 px. Vertical scrolling remains available. Windows System.Drawing measured Segoe UI 16 px with GenericTypographic. The action measured about 79 px, the short route 211 px and the longer route 279 px. Let that row grow.

This closes the observation gap on one direct app invocation. No ferry screen was implemented, no fit or focus behaviour was observed in a browser, and no new method comparison ran. The [earlier runtime checks](reference-capacity-implementation-2026-11-14.md) cover other tasks. This case cannot establish implicit discovery rates, standalone causality, player preferences or repeatability across models.
