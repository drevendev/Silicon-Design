# Typography

Choose type for the content, language, device and reading distance. These are Silicon Design starting points, not universal standards or prescriptions for every product.

## Separate facts by role

Silicon Design rejects U+00B7 anywhere in authored text, including standalone snippets, documents, prototypes, accessible names, math and units. Write the code point to discuss the rule. Use × for multiplication when appropriate. Keep original user material and third-party notices intact.

Give “Wave 1 / 8” to the progress meter. Put “3 turns left” by the action. In a workshop, place output on the item, duration beside its clock, progress on the active job and a blocked reason by the affected command. Separate facts with spacing and alignment. Avoid substitute bullets, pipes or runs of punctuation.

Before delivery and after any revision, scan decoded sources and translations, then exercise the [rendered checks](../../CONTRIBUTING.md) at narrow and wide layouts. Include generated CSS, tooltips, labels, live announcements and states reached only after input. Record the surface, locale and state. Correct every authored hit before acceptance.

## Choose and test the family

Start with the actual interface text. Test body paragraphs, the longest heading, prices, dates, keyboard shortcuts, `Il1 / O0`, and the scripts the product supports. For EN/RU include `Ёжик, съешь ещё этих мягких французских булок. ₽ 1 234,50` and a long translated action. Check every required weight and italic, fallback substitution, font-loading behavior and the font's actual license.

A system sans is a practical baseline for operational interfaces. An expressive display face can give a publication or game a distinctive voice while body text stays comfortable. Begin with one reading family and add a second role only when it changes the result usefully. A third family needs a specific role, such as code or a game-world inscription. This is an effort heuristic, not a font quota.

Do not fake bold or italic when the font supplies the required face. Prefer a loaded subset that includes the product's languages; avoid a Latin-only first impression followed by a visibly different Cyrillic fallback. Verify the actual browser output.

## Define roles rather than a pile of sizes

| Role | Initial size / line height | Use and adjustment |
| --- | --- | --- |
| Reading body | 1rem / 1.5–1.7 | Long prose; tune with the actual x-height and measure |
| UI body | 1rem / 1.4–1.5 | Labels, short explanations and records; a dense tool may justify a smaller tested role |
| Supporting text | 0.875rem / 1.4–1.5 | Secondary metadata; keep contrast and avoid hiding necessary instructions here |
| Section title | 1.5–2rem / 1.15–1.3 | Create a visible jump without overwhelming nearby content |
| Display | Fluid, context-specific / 1.0–1.15 | Short expressive titles; test wrapping and accents carefully |
| Numeric data | Match nearby role | Tabular numerals for columns and changing counters, units adjacent to values |

`1rem` follows the user's root size; it is commonly 16 CSS px at browser defaults. Do not lock the root to a smaller value to make rem arithmetic convenient. A modular scale such as 1.2 or 1.25 can help start a hierarchy, but optical results matter more than the ratio.

For web display text, a bounded size such as `clamp(2rem, 1.2rem + 3vw, 4.5rem)` is a starting experiment. Include a rem component, allow wrapping, and verify text enlargement; a fluid formula alone does not prove accessibility.

## Shape the text block

Start long prose around 55–75 characters per line. Short labels and dense records have different needs. Keep paragraphs aligned to the reading direction; centered text works best for short, deliberately composed passages. Avoid justified UI copy with uneven word spacing.

Use weight, size, spacing and position to establish hierarchy before adding more colors. Restrict all-caps to short labels where the language and font support it. Avoid aggressive tracking on Cyrillic, body text and small labels. Test punctuation, descenders, diacritics and mixed weights for clipping.

For prices, counts and timestamps, choose alignment and precision according to the comparison. A compact number should preserve an accessible route to its exact value when the exact value changes a decision. Do not align numbers with spaces in markup.

## Read values with their meaning

On a chart or infographic, keep a short visible unit cue where values are read: an axis label, heading or other unambiguous nearby location. A unit buried in long explanatory copy or an accessible description may be missed visually. Put category and explanatory labels near their marks or use clear leaders.

Check quantity, period, geography, scale, series, source values, totals, denominators, missing observations and stacked order. Report contradictory supplied data instead of inventing repairs. Chart form follows the actual comparison; a preferred donut in one example is not a general rule.

## Make the type direction specific

A font category does not supply a complete voice. Compare actual letterforms and weights using the product's real vocabulary, then compose them with images, space and content. Decide whether hierarchy comes mainly from scale, weight, placement or the artifact itself. A modest title beside strong photography can be as intentional as a dramatic typographic opening.

Inspect the actual headline breaks, punctuation spacing, icon baselines, numeric columns and short labels. Optical corrections are allowed when they improve the result; record reusable ones in component rules. Keep small secondary text readable instead of shrinking it to manufacture hierarchy.

The [contrasting brand analyses and editorial guidance](../../research/deep-read.md) inform this approach. Their proprietary faces, historical sizes and script-specific tracking prescriptions are not general typography requirements.

## Verify

Check narrow and wide layouts, 200% text enlargement, delayed or failed font loading, all supported scripts, and dark themes where present. Inspect real headings for awkward short last lines without forcing brittle line breaks. Game text also needs a test at target resolution and viewing distance.

Primary references: [Ant Design font system](https://github.com/ant-design/ant-design/blob/ac2322ada3c1212793144c296d2429d7857576e4/docs/spec/font.en-US.md), [Primer typography](https://github.com/primer/design/blob/87f799f202ec95df15c99f473c9c0c803da8e6b3/content/foundations/typography.mdx), [WCAG text resizing](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html). Our ranges above are independent starting conventions, not values mandated by these sources.
