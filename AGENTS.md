# Working in Silicon Design

This repository maintains a design handbook and portable agent skills. Product-specific visual identity belongs in the consuming product's DESIGN.md.

## Project goal

Maintain [drevendev/Silicon-Design](https://github.com/drevendev/Silicon-Design) here. Help a designer or agent make a concrete decision, inspect the result at use size and correct a specific failure. Ship complete portable skills, working examples and an evidence record that another maintainer can reproduce. Keep consumer projects and private evaluation material outside this checkout.

## Working tree

- Start with `git status -sb`, the current `origin/master` and the relevant open issues, comments and pull requests. Preserve unrelated edits. Use the existing Git history and remote. Work on a topic branch or `release/YYYY.MM.DD.N`.
- Use `docs/` for the handbook, `skills/` for installable folders, `examples/` for original working cases, `evals/` for evaluation inputs, and `research/` for dated decisions, provenance and limits. Read [CONTRIBUTING.md](CONTRIBUTING.md) for reproduction commands.
- Keep original comparisons and failed attempts intact. Record fixes separately. A release request alone does not start a participant study, paid model batch, consumer redesign or another blind comparison. Respect the owner pause on individual gallery reviews in [#103](https://github.com/drevendev/Silicon-Design/issues/103).

## Editing

- Read the relevant foundation or product guide before changing it. Keep public handbook prose in English; README.ru.md is a concise Russian entry point.
- Distinguish standards, Silicon Design conventions, provisional starting values and contextual judgment. Do not turn a preference into an accessibility requirement.
- Ground new guidance in an inspectable example, a primary source, or a documented product observation. Record external influences in research/sources.md and research/revisions.json.
- Preserve deliberate brand decisions. Diagnose repeated defaults through their effect on a task; never fail a design solely for using a font, hue, library or layout pattern.
- Keep skills in skills/<name>/SKILL.md self-contained and portable. Their workflow must work without this checkout or a particular commercial tool. Handbook links provide optional depth.
- Match the effort to the task: an isolated correction does not need a fresh identity exercise. Do not require user approval for routine reversible design work already requested.
- Label fictional content and prototypes. Never manufacture customer quotes, outcomes, measurements or successful checks.
- After changes, run `python tools/check.py`; run `python -m unittest discover -s tests -v` when changing tools or their data contract. For specimen changes, inspect the rendered result at narrow and wide widths and update examples/VERIFICATION.md with actual checks and limits.
- Do not claim accessibility compliance from static checks or screenshots. A review reports scope, findings, evidence and untested areas.

Task routing: direction → skills/silicon-design-direction/SKILL.md; tokens and components → skills/silicon-design-system/SKILL.md; site/app implementation → skills/silicon-interface-build/SKILL.md; game UI and itch.io game pages → skills/silicon-game-ui/SKILL.md; audit → skills/silicon-design-review/SKILL.md; targeted correction of a known defect → skills/silicon-design-fix/SKILL.md.

Blind comparison conduct and analysis → skills/blind-test/SKILL.md.

## Verification and release

1. Use Python 3.11+ with `requirements-dev.txt` and Node 20+. Run the offline suite in [README.md](README.md#check-the-repository) and the affected Chromium journeys in [.github/workflows/quality.yml](.github/workflows/quality.yml). Keep local dependencies and generated QA output under ignored `.test-*/` directories or outside the checkout.
2. Edit the sources of the lantern exchange and run `node tools/build_decision_materials.mjs` to refresh its three standalone files and size record. Review the diff and run both decision and illustration checks. Never edit the generated HTML by hand.
3. For a release, capture the opening issue and PR inventory with a disposition per item. Review the diff and add regression coverage. Link a separate issue for an unresolved product decision with the observed failure and acceptance criteria. Leave evidence-dependent work open.
4. Update both READMEs and a dated release record. Commit source changes first. Run `python tools/skill_release.py --revision HEAD --version YYYY.MM.DD.N`, review the five optional reading links and manifest, then commit the pins. Keep the referenced commit reachable through a merge commit.
5. Rehearse on the clean branch with `python tools/skill_archive.py check`. Follow [the publishing procedure](CONTRIBUTING.md#publishing-portable-skills) for an authorized release. Verify CI, the tag, downloaded assets and changed hosted examples. Close each issue against its own acceptance criteria.
