# Source register

Reviewed on **2 November 2026**. This is a synthesis of selected documentation, not a comprehensive audit of these repositories or an endorsement of all their claims. [revisions.json](revisions.json) records the exact revisions and fetched paths. Links below preserve those revisions; project status is a dated observation.

**Deeper pass:** [deep-read.md](deep-read.md) examines design-relevant sections from 42 rule, skill, pattern, brand-analysis and worked-example files across the ten requested repositories. It records the observations, proposed transfers, rejected prescriptions and mapping to our 24 principles. The table below retains the initial source overview; the deeper notes and expanded path register describe the fuller review. Fetching a file is not a claim that every section or linked upstream package was audited.

## Requested repositories

| Source and inspected material | What informs Silicon Design | Boundary and destination |
| --- | --- | --- |
| [BeautifulRepo](https://github.com/drevendev/BeautifulRepo/blob/a692491a7a973032d90545bc6f428ba6b77f706f/README.md), plus its [design-intent brief](https://github.com/drevendev/BeautifulRepo/blob/a692491a7a973032d90545bc6f428ba6b77f706f/examples/readme-visuals/DESIGN_INTENT.md) | Make purpose, evidence and a first useful action understandable; disclose illustrative material and review limits | Our own method evidence. Adapted to the [workflow](../docs/workflow.md) and [practice notes](our-practice.md); the fictional PocketDiff asset is not reused |
| [anti-slop](https://github.com/miqdadbadjuber/anti-slop/blob/941b1532f9cc8ffde766bca5921d75257c9e5762/README.md) and [UI skill](https://github.com/miqdadbadjuber/anti-slop/blob/941b1532f9cc8ffde766bca5921d75257c9e5762/skills/antislop-ui/SKILL.md) | Separating a generic-output filter from a product's positive direction; questioning effects without a task or identity role | Heuristics, not standards. [Diagnostics](../docs/anti-generic.md) keep contextual questions; we do not inherit its installer, approval wizard, numerical style caps or runtime instructions |
| [mondaycom/vibe](https://github.com/mondaycom/vibe/blob/f39a2f6e2d950adced82e9e975255399ac4f1541/README.md) | A reusable product UI combines components, styles, guidelines and token roles; component discovery can support implementation | A React application system, not our universal identity. Informs the [app guide](../docs/products/apps.md) and system skill; no package or MCP is installed |
| [vibecoded-design-tells](https://github.com/JCarterJohnson/vibecoded-design-tells/blob/f7c4aefc2c797a66e55b49354a93917ab60d33ac/README.md) | Repeated visual defaults can make unrelated products interchangeable; replacing one fashionable default with another does not solve direction | The author describes a proxy for vocal online opinion with sampling and keyword limitations. It does not prove usability, universal taste or AI authorship. Informs diagnostic questions; no corpus, quotes, scanner or score is imported |
| [Vibma](https://github.com/ufira-ai/Vibma/blob/cdadc728057c04c566b1e1ee8cc9ef1b1b3fe471/README.md) | Design files need structural quality: auto-layout, token roles and reusable components | Its README says active development has stopped. Retain the structural idea in [handoff guidance](../docs/foundations/interaction.md); do not make this tool a dependency |
| [open-design](https://github.com/nexu-io/open-design/blob/5a0c47777975ddb91d09c1c16b423a3ef74bf572/README.md) | Brief, design system, prototype, feedback and iteration belong to a connected workflow; skills and templates can expose that workflow | Product-description evidence, not independent effectiveness research. Informs [workflow](../docs/workflow.md); platform, runtime, integrations and marketing claims are not adopted |
| [system-design-primer](https://github.com/donnemartin/system-design-primer/blob/ae9bbd7b02d90b9866215de185217d33f39ab733/README.md) | A large handbook can be organized into study routes, worked exercises and explicit tradeoffs | This repository concerns software architecture and interview preparation, **not visual or interface design**. Only its learning/organization approach informs the roadmap; no UI authority or architecture diagrams are imported |
| [Ant Design](https://github.com/ant-design/ant-design/blob/ac2322ada3c1212793144c296d2429d7857576e4/README.md), [font](https://github.com/ant-design/ant-design/blob/ac2322ada3c1212793144c296d2429d7857576e4/docs/spec/font.en-US.md) and [color](https://github.com/ant-design/ant-design/blob/ac2322ada3c1212793144c296d2429d7857576e4/docs/spec/colors.en-US.md) guidance | Plan typography as roles; distinguish brand, functional and neutral colors; treat internationalized application components as a system | Enterprise product guidance. [Typography](../docs/foundations/typography.md) and [color](../docs/foundations/color.md) adapt the method, without copying Ant's palette, type values or components |
| [primer/design](https://github.com/primer/design/blob/87f799f202ec95df15c99f473c9c0c803da8e6b3/README.md), especially [typography](https://github.com/primer/design/blob/87f799f202ec95df15c99f473c9c0c803da8e6b3/content/foundations/typography.mdx) | Semantic type roles, readable text blocks and clear product documentation; useful system-font and sizing considerations | The supplied repository is archived as of this review; its own typography page notes incomplete component integration. Use the pinned material as context and verify current implementation documentation before adoption |
| [awesome-design-md](https://github.com/VoltAgent/awesome-design-md/blob/fcc70284932276d085f01ef9f83edde90b1258cb/README.md) | A concise text design contract makes direction inspectable by people and agents | A collection of analyzed brand directions is inspiration, not permission to copy a brand or proof of official endorsement. Informs our [DESIGN.md template](../templates/DESIGN.md); none of its brand files are bundled |

## Additional AI-design research, 2026-11-03

[Issue #8](https://github.com/drevendev/Silicon-Design/issues/8) retains ten additional repositories and ten articles. The [manifest](issue-8-sources.json) records exact revisions, selected reading ranges, article authors/dates and evidence types. [Application notes](issue-8-application.md) map each influence to changes and boundaries; [revisions.json](revisions.json) includes the newly inspected file paths. Star counts are a dated discovery filter, not a quality ranking or usage metric for one skill in a broad package.

The implementation independently paraphrases methods. No foreign skill body, prompt, component, font, screenshot or code is bundled. In particular, Agentation's license and the historical/archived Superdesign and Make Real sources do not become implementation dependencies. Articles from NN/g, Smashing Magazine, It's Nice That and Fast Company provide evaluations, tutorials, opinion and interviews with different evidence strengths; four outlets are not ten independent studies.

Anti Slop remains a first [benchmark target](benchmark.md), pinned to `941b1532f9cc8ffde766bca5921d75257c9e5762`. The filter plus equally informative product direction is the comparison condition. We do not inherit its numerical style caps, installer, session wizard or approval procedure, and do not claim a win without matched artifacts and scoped human review.

## Primary standards and contextual guidance

- **Web access:** [WCAG 2.2](https://www.w3.org/TR/WCAG22/) is the reference for the web target. The handbook links individual WAI explanations for [text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [text resizing](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) and [focus visibility against occlusion](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Understanding documents explain criteria; the selected checklist is not the full standard.
- **Token interchange:** [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/) describes interchange and token types. It is a Community Group report, not a W3C Recommendation. Our simple palette data does not claim conformance.
- **Games:** [Game Accessibility Guidelines, basic](https://gameaccessibilityguidelines.com/basic/) informs input, readable text, non-color cues and audio independence. Applicability depends on the game and platform; these are contextual guidelines, not a claim of web conformance.

General composition and typography starting values in the handbook are Silicon Design conventions. They are explicitly presented as experiments to validate, not laws attributed to a source. Sources that could not be meaningfully read were not used to support specific rules.

## Reuse policy for this initial version

All handbook prose, skills, examples and checker implementation were authored for this repository. External code, skill bodies, templates, fonts, logos, screenshots, diagrams and harvested discussions are not bundled. External material is linked and its ideas are paraphrased with a stated boundary.

Before a later contribution copies material, inspect the exact file's license and asset rights, retain required notices, and document the transfer. A link in this register does not relicense a source or its trademarks. Silicon Design's MIT license applies to its own original material.

## First matched trial evidence

The [3 November 2026 trial](../benchmarks/2026-11-03/RESULTS.md) pins Silicon and Anti Slop inputs, retains all six generated artifacts and separates operator observations from judgment. It supplies the evidence for the narrow theme/reflow/recovery/scope changes in the skills. [WCAG 2.2 contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) supplies the text contrast thresholds; font-size preference and fold placement remain contextual judgments. No third-party skill bodies are redistributed.

## Skill improvement specification 2026-11-07

The [implementation specification](skill-improvement-spec-2026-11-07.md) reconciles the [abogun-product operations trial #11](https://github.com/drevendev/Silicon-Design/issues/11), follow-ups #12–#15, [Design Duel v2 #16](https://github.com/drevendev/Silicon-Design/issues/16), follow-ups #17–#20 and the v2 comment on #15. The [source manifest](skill-improvement-spec-2026-11-07.sources.json) records issue update times/body hashes, the inspected skill baseline and dated guidance. The self-repository entry in [revisions.json](revisions.json) pins the five inspected skills; it does not turn mutable issues or web pages into commit-pinned sources.

[Build skills](https://learn.chatgpt.com/docs/build-skills), [OpenAI's guidance on reducing skill and prompt context](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra) and the locally bundled skill-creator inform narrow triggers, conditional detail and removal of redundant process. The proposed file ownership and word budgets are Silicon Design planning choices. WAI contrast explanations preserve the distinction between text and non-text thresholds; 3.09:1 alone is not a failure of a 3:1 requirement. No foreign instructions are copied into installed skills. This contribution is a specification, with no revised-generation quality claim or new product validation.

The [implementation record](skill-improvement-implementation-2026-11-07.md) reports the subsequent skill/document revision, size measurements, retained invariants and performed checks. The original specification ledger remains a baseline snapshot. Shorter instructions and passed authoring checks do not establish better fresh generations, lower model cost or audience preference.

## Owner-critical guidance correction, 2026-11-08

Public [#26](https://github.com/drevendev/Silicon-Design/issues/26) and its #27–#33 follow-ups specify palette coherence, actual glyph inspection, shared product components, authorized structural simplification, readable density, current-source/growth constraints and the next evaluation's gate. These are owner requirements and failure-class diagnoses, not published private experiment data or fresh preference evidence.

The bundled skill-creator informs self-contained entrypoints, conditional depth and removal of repetitive process. [WAI labeling controls](https://www.w3.org/WAI/tutorials/forms/labels/) and the [button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/), read 8 November 2026, support retaining programmatic labels, contextual visible instructions, native button semantics and keyboard/focus behavior when simplifying presentation. [Non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), read the same day, distinguishes meaningful adjacent visual cues and applicable exceptions from unrelated palette calculations. These explanatory resources do not make this handbook a compliance certificate. No source prose or external implementation is copied.

The [implementation record](critical-guidance-implementation-2026-11-08.md) maps changes and preserved requirements to actual authoring/package checks. No new comparative experiment is run by this contribution.

## References and capacity, 2026-11-14

Public [#35](https://github.com/drevendev/Silicon-Design/issues/35), with
[#31](https://github.com/drevendev/Silicon-Design/issues/31) and
[#32](https://github.com/drevendev/Silicon-Design/issues/32), supplies the owner
requirements for proactive task/genre reference inspection, reading-model choice
and current-content capacity. This is documented product judgment, not a
standard or a claim that grids beat lists. The locally bundled skill-creator
informs self-contained entrypoints and conditional depth; no foreign skill text
is copied. Existing source-handling, input, contrast and reflow guidance remains.

The [implementation record](reference-capacity-implementation-2026-11-14.md)
separates source/package validation from rendered input/geometry checks in an
original fictional fixture. No third-party screenshots, styles or game assets,
private product artifacts, trial rankings or participant details are included.
The fixture is original teaching material derived from the public task, not a
reference discovered in a shipped game. Autonomous future retrieval, design
preference and model cost remain untested; no new comparative run was started.


## Owner blind-test observation, 14 November 2026

Authorised owner review of IdleShop v6, pinned product f23a815 and Silicon d455f4a. Product follow-ups: https://github.com/drevendev/IdleShop/issues/662, https://github.com/drevendev/IdleShop/issues/663, https://github.com/drevendev/IdleShop/issues/664. Skill diagnosis: https://github.com/drevendev/Silicon-Design/issues/37. Single-owner relative preferences; no raw private votes/paid media reproduced. Runner corrections: Left/Tie/Right, comment before explicit Next, set exposure history. No external donor skill/code was copied.

## Consolidated feedback revision, 2026-11-14

The [feedback map](feedback-revision-2026-11-14.md) reconciles every returned public issue body/comment, including owner reports [#37](https://github.com/drevendev/Silicon-Design/issues/37) and [#39](https://github.com/drevendev/Silicon-Design/issues/39), with merged guidance at `d455f4aad76657281f5ad7bc2308310e8f3b7d09`. The [source ledger](feedback-revision-2026-11-14.sources.json) records retrieved text hashes and exact comment URLs; mutable issues are not commit-pinned sources. Earlier findings, negative controls and unmet acceptance retain their original scope.

[Product practice](product-practice-2026-11-14.md) paraphrases the outstanding public [Compost Club #5](https://github.com/drevendev/Silicon-Design/issues/5) and [IdleShop #25](https://github.com/drevendev/Silicon-Design/issues/25) contributions, preserving historical implementation/branch/owner-observation limits. Their reported product checks were not repeated here. Newly authored copy/composition examples are teaching prose, not new native or human tests. No private material or third-party pixels/code are bundled.

The locally bundled skill-creator informs lean, self-contained entrypoints and conditional detail. No external skill text is copied. Subtraction, object framing and the final craft pass are contextual conventions; this contribution adds no accessibility standard or palette/layout ban. Better generations, autonomous reference retrieval and owner acceptance require separate evidence.

## Portable skill tooling, 2026-11-14

[Issues #41–#45 and their implementation](skills-tooling-2026-11-14.md) apply official [Codex skill/discovery guidance](https://learn.chatgpt.com/docs/build-skills), [Codex CLI documentation](https://learn.chatgpt.com/docs/cli/reference), [Claude Code skill/discovery guidance](https://code.claude.com/docs/en/skills), [Claude CLI documentation](https://code.claude.com/docs/en/cli-reference), [OpenAI skill evals](https://developers.openai.com/blog/eval-skills) and [Anthropic skill-authoring practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices), read 14 November 2026. Installed CLI help was also inspected; web documentation is not substituted for installed-version behavior.

The new corpus and task fixtures are original synthetic material. Unit traces qualify parser behavior only. Native Codex metadata discovery succeeded; the activation attempt was rejected by the configured provider/model before a completed model turn. Claude authentication expired and the owner chose explicitly untested activation. No failed/unrun case is relabelled as a successful routing result. Raw host context remains local; the receipt contains sanitized status and hashes. No private images, source or vendor skill bodies are copied. PyYAML is a pinned verification dependency, not bundled into instruction skills.

## 15 November 2026 release integration

The [release matrix and evidence](release-2026-11-15.md) cover exactly issues #47, #48, #49, #10, #14, #18, #19, #28, #30, #31, #35, #37 and #39, plus [PR #4](https://github.com/drevendev/Silicon-Design/pull/4) at `a6aa5413f706bb36e3a3ab578dd0c18eb3c9f023` and [PR #24](https://github.com/drevendev/Silicon-Design/pull/24) at `18fa2c6aa56b9119453ad0874415cb9a62e7d47e`. Read bodies/discussions, patches and reviews on 15 November. The [behavioral guide](../docs/behavioral-contracts.md) ports missing substance, with the [private-source correction](platform-practice.md) retained. Ported fixture evidence remains historically attributed; fresh fictional browser checks are separate. Scriptorium outputs were inspected owner-locally; no raw votes, private paths, screenshots or restricted assets are published. No superiority, human-learning or owner-acceptance claim follows.

The subsequent [PR #4/#24 reconciliation](pr4-pr24-reconciliation-2026-11-15.md) compares all 48 changed-file entries and the exact-head reviews against merged `4b8ee8e85f5f31134f9aadd06bd84e39cfd3c624`. It restores the historical `forward_validation` register entry from PR #24 without relabelling its evidence as a new run, corrects the principle count and retains the separate #1–#3 follow-ups. Historical release notes remain snapshots of their recorded state.

## 17 November 2026 decision release

The [specification and issue matrix](release-2026-11-17.md) reconcile all 31 open issue bodies and returned comments at master `4fa336923180aa7df3626df17cfe14964c336b73`. The [ledger](release-2026-11-17.sources.json) stores exact text hashes and URLs; mutable issues are not commit-pinned evidence. [Later game practice](game-practice-2026-11-17.md) paraphrases [BJH study one](https://github.com/drevendev/Silicon-Design/issues/52), [study two](https://github.com/drevendev/Silicon-Design/issues/53), [IdleShop 0.16](https://github.com/drevendev/Silicon-Design/issues/54) and [BJH 0.17](https://github.com/drevendev/Silicon-Design/issues/55), separating accepted, rejected and future-only requests. No private source, raw votes, purchased media or foreign skill bodies are copied.

The locally bundled skill-creator informs lean self-contained instructions and scope. Original code, vector art, synthetic data and whole-artifact material comparisons are newly authored. [Performed browser evidence](../examples/decisions/VERIFICATION.md) is distinct from source tests, author craft decisions, native-host discovery and human/generation outcomes. Existing standards guidance is retained; no new appearance preference is presented as an accessibility requirement. No held experiment resumes.

## 29 November 2026 inspection release

Public issue reports [#57](https://github.com/drevendev/Silicon-Design/issues/57), [#58](https://github.com/drevendev/Silicon-Design/issues/58), [#59](https://github.com/drevendev/Silicon-Design/issues/59) and [#60](https://github.com/drevendev/Silicon-Design/issues/60) describe progression, touch/focus, artwork seams and guided transitions. They informed the handbook and the original fictional inspection bench. The [release record](release-2026-11-29.md) gives the disposition and scope of each open issue. The zoom harness uses the [Chrome tab zoom API](https://developer.chrome.com/docs/extensions/reference/api/tabs#method-setZoom), reviewed 29 November 2026.

## 16 December 2026

The [issue inventory](release-2026-12-16.issues.json) and [release record](release-2026-12-16.md) trace the changes to public reports #62–#69 and the two-action comment on #31. The reports describe trade geometry, generated copy, board attribution, opportunity cost, simultaneous changes, short-loop review, partner cues and objective continuity. We translated the failure cases into original fictional data, SVG illustrations and checks. No external game code, art or raw votes were used. The #67 observations concern one owner's bracket and supply review questions for a future trial.

## 18 December 2026

The [seven issue reports](release-2026-12-18.md#included) describe decisions in Rogue Snake. We used the author's accounts of formation, upgrades, music, wave history, danger, credits and store presentation. The [inventory](release-2026-12-18.issues.json) records the URLs and update times of these mutable sources. We did not independently play or assess the game.

Kite Choir is an original written exercise. Its kites, rules, figures and artwork descriptions illustrate the review questions. No game assets, audio, code, player responses or store metrics were imported.

## 22 December 2026

The [five issue reports](release-2026-12-22.md#included) describe Christmas Stampedeer. The comments on [first purchases](https://github.com/drevendev/Silicon-Design/issues/57#issuecomment-7965583123) and [temporary input](https://github.com/drevendev/Silicon-Design/issues/58#issuecomment-7965585129) extend two earlier reviews. The [inventory](release-2026-12-22.issues.json) records the source URLs and update times.

Glass Post adapts those questions to an original fictional canal. Its timing, scoring and diagrams are staged. The early warning is a proposal. One reported request for earlier notice cannot establish when a cue helps. We used the public reports without importing game assets, code or player responses. We did not play the source game or observe its players.

### itch.io game pages

On 22 December 2026 we inspected [Rogue Snake](https://drevengames.itch.io/rogue-snake) before launch. The wide view showed the forest in the margins, the title between fangs, the marching party and the bright eye colour repeated on the launch button. The description follows a musical joke through to a choice of musician. The right rail showed battle, recruitment and camp. At 390 CSS pixels in a desktop browser the column still measured 1100 pixels after reload. That observation motivates a separate check for narrow windows. It says nothing about a mobile device launch.

The [first page guide](https://itch.io/docs/creators/getting-started) informs listing fields and cover proportions. [Page design](https://itch.io/docs/creators/design) documents the title replacement, theme controls, screenshot layout and conditional CSS access. [HTML5 games](https://itch.io/docs/creators/html5) distinguishes the play frame, pre-launch image and mobile behaviour. [Creator guidelines](https://itch.io/docs/creators/quality-guidelines) inform accurate media, metadata and disclosure. These pages can change. Colour, spacing, shot selection and copy in the [exercise](../examples/itch/ART.md) are local design decisions.

The [portable guide](../skills/silicon-game-ui/references/itch-page.md) transfers the relationship between the artwork, player invitation and action. The fictional study uses original generated illustrations. No Rogue Snake files, code, comments or performance data were imported.

## Steam interface study

The [five-game study](steam-interface-study.md) links 58 reviewed frames through their galleries, selected screenshots, English review snapshots and sales sources. The examples adapt visible relationships and use newly made assets.

## 30 December 2026

The [Ferry VN company presentation, page 8](https://ferry.vn/company-profile.pdf#page=8) shows a warning near the departure, load and manifest. The [dispatch planning case](direct-reference-2026-12-30.md) transfers that relationship to a fictional car queue. The presentation is mutable promotional material. No screenshot is included.

The [branch-root Reader](https://github.com/drevendev/Scriptorium/tree/d556896def913632de8da0d2f9951b8bd1166ebc) and its [queue](https://github.com/drevendev/Scriptorium/blob/d556896def913632de8da0d2f9951b8bd1166ebc/project/STATE_AND_QUEUE.md) supply the [return and recovery case](reader-2026-12-30.md). A separate [local game exercise](density-2026-12-30.md) motivated checking the digits inside a value at enlarged sizes. Only the observations and procedure are public.
