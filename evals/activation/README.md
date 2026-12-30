# Skill activation regression corpus

This bounded routing check addresses [#44](https://github.com/drevendev/Silicon-Design/issues/44). Design preference, product adoption and the held comparative study remain separate in [#23](https://github.com/drevendev/Silicon-Design/issues/23). The 22 synthetic English and Russian cases include seven explicit calls, thirteen implicit requests and two no-design controls. Every package has an explicit call and a natural request. The cases distinguish a targeted repair from an audit, game work from application design, and a blind protocol review from ordinary design critique.

Version 2026.12.29.1 adds explicit calls for direction, system, interface build and blind comparison. The repair and visual audit prompts now refer to the adjacent controls and tool selector present in the raw fixtures. The historical twelve-case attempt below used an earlier corpus.

The [30 December 2026 native check](native-2026-12-30.md) found all seven project packages in two Codex CLI catalogues. Three Codex cases encountered a Windows command launch failure. All three are unobserved. The remaining 19 cases and all Claude Code cases are untested. No change to a skill description follows from this evidence.

Each case declares a required skill family and permitted set; negative cases permit none. Legitimate helper combinations can be allowed explicitly. Freeze expectations before runs and change descriptions only for retained observed misses.

Validate without model calls:

```sh
python tools/activation.py validate
```

Prepare independent local projects without launching a host:

```sh
python tools/activation.py prepare --host claude --output ../silicon-activation-claude-inputs
```

Run an explicitly requested native check in a fresh output directory:

```sh
python tools/activation.py run --host codex --output ../silicon-activation-codex --timeout 90
```

Use `--host claude` for Claude Code or `--case review-en` for a subset. The runner uses configured host model/settings, separate fixture projects, one process per selected case, no retries and a 90-second default timeout. It does not edit global skill/configuration folders. Output directories cannot be overwritten. Authentication/provider errors and timeouts are `unobserved`, not passing negative controls or skill losses. Infrastructure failure stops calls and retains unrun IDs; no model fallback is performed.

`inputs.json` freezes corpus, package and runner hashes, the timeout and the exact selected prompts before execution, including the host invocation prefix for explicit calls. Only selected projects are prepared. The report lists each case with its mode, including unselected rows marked `untested`. Its `unrun_cases` list contains only selected cases that have yet to run. Attempted cases retain JSONL, stderr, exit status, observed skills and trace hashes. A project package that differs from the frozen files after a turn makes that result `unobserved`.

Keep raw traces local because native user and system context can appear there. Publish only permitted sanitized receipts. Record actual host, model, settings and catalogue limitations. A default setting does not prove a model completed a turn. Other installed skills may remain visible, so this is not a clean-context provider comparison.

Before spending a turn, check that the host can read a synthetic project file inside its normal sandbox. A Codex command that fails to launch can coexist with a completed turn and CLI exit zero. The runner now stops on the observed process creation failure, preserves the trace and grades the case as `unobserved` even for a negative control. It disconnects standard input so piped text cannot extend a frozen prompt.

The scorer reads successful Codex command-execution events for exact project skill paths, or confirmed Claude `Skill`/`Read` results with matching package identity. A same-name global package cannot qualify the frozen project package. Assistant prose, file listing, failed reads and incomplete runs do not prove activation. Unit trace fixtures test parser rules, not hosts. An unseen trace format needs inspection and a retained parser regression; unsupported tool events remain unobserved. Regrade saved traces after adapter fixes rather than regenerating a preferred result. Timeout cleanup targets the owned process/tree and reports any platform restriction on descendant cleanup; it does not certify provider-side billing or cancellation.

Codex automatic grading supports simple full-file `cat` and `Get-Content` commands, including bounded `bash/sh -c/-lc` and `pwsh/powershell -Command` wrappers. The exact package path must be a read operand. Echo/printf, comments, listings and grep-only mentions cannot qualify it. Pipelines, compound commands, substitutions, partial reads and unrecognised scripts mentioning `SKILL.md` remain `unobserved`, including on negative controls. Inspect their retained traces before extending the adapter.

Claude `Skill` results must report the exact project base directory. An empty or range-limited `Read` of a project skill, a missing tool result or an unsupported tool such as `Bash` leaves the case `unobserved`. POSIX paths are case-sensitive. Positive cases must declare a nonempty required family. Explicit calls have exactly one target.

## Performed coverage for 2026.11.14.1

- Codex CLI 0.146.1: native metadata discovery observed for all six project-local packages.
- Codex activation: the first explicit case was attempted once; the provider rejected configured `gpt-6.1-sol` before a model turn completed. It is unobserved; the remaining 11 cases were not launched.
- Claude Code 2.1.259: installed, authentication expired. The owner requested a PR with activation explicitly untested; no Claude model request was launched.
- Personal/global installations, other configurations and new human design acceptance remain untested.

The [implementation record](../../research/skills-tooling-2026-11-14.md) separates deterministic checks, discovery and activation. Sources: [OpenAI skill evals](https://developers.openai.com/blog/eval-skills), [Claude authoring evaluations](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices). This corpus does not authorize an unattended generation batch or resume a blind comparison.
