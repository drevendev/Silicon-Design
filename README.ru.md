# Silicon Design — Парадная

ИИ умеет делать хороший дизайн. Слишком часто он получается одинаковым: аккуратные экраны, знакомые приёмы и ни одной детали, за которую хочется полюбить продукт.

**Silicon Design — принципы и скиллы, которые помогают придавать приложениям, сайтам и играм собственный характер.** Здесь мы работаем над узнаваемостью, голосом, поведением и заботливо сделанными деталями: тем, к чему человек может привязаться в ежедневном использовании.

Основной справочник ведётся на английском. Здесь можно осмотреться и выбрать, с чего начать.

**[Открыть живую галерею](https://drevendev.github.io/Silicon-Design/)** — три интерактивных примера прямо в браузере, без установки и локального запуска.

[Одна улица — три работающих направления](https://drevendev.github.io/Silicon-Design/examples/field-notes-directions.html): атлас, контактный лист и читательский разворот на одинаковом материале. [Выводы #8 применены](research/issue-8-application.md) к принципам и пяти скиллам: сравниваем варианты для открытого направления и проверяем реальные результаты. Объём работы зависит от задачи; вторая поверхность и дополнительные сценарии нужны только по смыслу задания. **[Живое сравнение с Anti Slop](https://drevendev.github.io/Silicon-Design/benchmarks/2026-11-03/)**: шесть независимых запусков на трёх одинаковых брифах. [Честный разбор](benchmarks/2026-11-03/RESULTS.md) фиксирует проигрыши Silicon и изменения принципов и пяти скиллов. Превосходство по качеству и разнообразию пока не доказано.

## С чего начать

Выбрать [скилл по задаче](README.md#skills). Для небольшой правки или экрана с готовым брендом сохраняем направление и делаем один вариант. Для нового образа сравниваем недорогие композиции на одинаковом материале и развиваем выбранную.

**Страница игры на itch.io.** [Сценарий в silicon-game-ui](skills/silicon-game-ui/references/itch-page.md) связывает обложку в каталоге, баннер, фон, кадры игры и текст с первым действием игрока. В [интерактивном примере Glass Post](https://drevendev.github.io/Silicon-Design/examples/itch/) откройте **Cover &amp; theme**, уменьшите обложку и сравните две доставки через **Run game**. Что изменится на крыше, если дождаться четвёртого витража?

Читать [принципы](docs/principles.md), [характер](docs/character.md) и рекомендации для [сайта](docs/products/websites.md), [приложения](docs/products/apps.md) или [игры](docs/products/games.md) по необходимости. Существующий DESIGN.md можно использовать без нового документа. [Шаблон](templates/DESIGN.md) и [чеклист](checklists/design-review.md) помогают фиксировать нужные решения и проверки; заполнять всё ради процесса не требуется.

## Что внутри

- [Типографика](docs/foundations/typography.md), [палитры](docs/foundations/color.md), [композиция](docs/foundations/layout.md), [взаимодействие](docs/foundations/interaction.md) и [доступность](docs/foundations/accessibility.md).
- Шесть [дизайн-скиллов](README.md#skills) для выбора направления, дизайн-системы, реализации интерфейса, игрового UI, аудита и точечного исправления. В комплект также входит blind-test. [Подключение](docs/adoption.md).
- [Три переделанных примера и скриншоты](examples/README.md#preview): журнал городских наблюдений, рабочий стол ремонтной мастерской и вечер фонарщика. У каждого — свой сценарий и результат действия.
- [Брифы](examples/README.md), [разбор новой версии](examples/REVIEW.md) и [исходная критика](research/specimen-critique.md).
- [Наши практики](research/our-practice.md), [подробное извлечение принципов из десяти репозиториев](research/deep-read.md) и [реестр источников](research/sources.md).

Градиенты, карточки, тёмная тема и стандартные шрифты допустимы, когда помогают продукту. Запреты не создают характер. Его нужно придумать, выразить в интерфейсе и проверить на реальном использовании.

[Полный README](README.md) &nbsp; [Следующие шаги](ROADMAP.md)


[Слепой тест](skills/blind-test/SKILL.md): автономные попарные сравнения, отдельное подтверждение после комментария и честный разбор результатов.

**Версия 2026.12.30.2** / [Проверка архива](CONTRIBUTING.md#publishing-portable-skills) / [Что вошло в релиз и что осталось открытым](research/release-2026-12-30-2.md)

Откройте Owner на [исправленной доске](https://drevendev.github.io/Silicon-Design/examples/board-repair.html) при ширине 390 px. [Проверка](research/interaction-2026-12-30.md) ловит выход меню за край экрана только после открытия. В отдельных локальных копиях проверили [возврат к данным Scriptorium после сбоя](research/reader-2026-12-30.md) и [переносы чисел в игре](research/density-2026-12-30.md). [Протокол сравнения сайтов](evals/whole-product/README.md) подготовлен. Запуск отложен.

В [«Сарже»](https://drevendev.github.io/Silicon-Design/examples/kit/?lang=ru) переключитесь со станка на заказы. В [«Зольных вратах»](https://drevendev.github.io/Silicon-Design/examples/encounter/?lang=ru) проследите за бойцом после найма и разберите [эффекты одного хода](https://drevendev.github.io/Silicon-Design/examples/signals/ribbon.html?lang=ru). В [«Ночной вахте»](https://drevendev.github.io/Silicon-Design/examples/signals/?lang=ru) поймайте кристалл и испытайте обе покупки до финала.

Шесть навыков дизайна запрещают декоративную диагональную стрелку у ссылок. Лавка и стол подготовки документов хранят [отдельную историю в каждой вкладке](examples/decisions/TABS.md). При перезагрузке она сохраняется, при закрытии вкладки сеанс заканчивается.

[20 экранов до и после](https://drevendev.github.io/Silicon-Design/examples/comparison/?lang=ru) / [Пять игр и разбор референсов](research/steam-interface-study.md)

Выберите фонарь в [ночной лавке](https://drevendev.github.io/Silicon-Design/examples/decisions/exchange.html?lang=ru) и проследите за ним до тропы. Для аудита используйте [silicon-design-review](skills/silicon-design-review/SKILL.md), для исправления конкретной ошибки — [silicon-design-fix](skills/silicon-design-fix/SKILL.md).

В [мастерской](https://drevendev.github.io/Silicon-Design/examples/foundry/?lang=ru) потратьте последнюю руду и смените следующий заказ. В [тире](https://drevendev.github.io/Silicon-Design/examples/foundry/range.html?lang=ru) проверьте, где останется мишень после выстрела и как откроется карта улучшений. Во всех шести навыках дизайна U+00B7 теперь блокирует сдачу авторского текста.

[Скачать навыки](https://github.com/drevendev/Silicon-Design/releases/tag/2026.12.30.2) &nbsp; [Описание релиза](research/release-2026-12-30-2.md) &nbsp; [Предыдущий релиз](research/release-2026-12-30.md).
