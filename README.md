<p align="center"><img src="assets/logo.svg" alt="AXON by Neuroklast" width="480"></p>

# AXON by Neuroklast

**Project-aware engineering guidance for AI coding agents.**

AXON is the product name. Existing repository paths and skill identifiers remain compatible.

A local, modular collection of engineering instructions, specialist skills and verification tooling. It helps agents understand an existing codebase, select relevant guidance, make the smallest complete change and report actual evidence. It is not a coding model or a replacement for human review.

Created and maintained by Neuroklast · [neuroklast.net](https://neuroklast.net)

## What it does

- Routes tasks to focused skills instead of injecting a complete handbook into every session.
- Adapts to existing project conventions, infrastructure and release policy.
- Connects implementation with tests, security, accessibility and living documentation.
- Explicit [agent integrity](core/workflow.md#agent-integrity) rules address evaluator gaming, concealed failures and fabricated completion evidence; enforceable controls require the host or project.
- Installs selected skills locally; manages updates and removal using recorded hashes.
- Covers web and native engineering, APIs, data, design systems, UI/UX, AI interfaces and applicable legal checks.

## Practical use cases

| Situation | Starting point |
| --- | --- |
| Existing codebase with repeated AI regressions | [Setup](SETUP.md), [systematic debugging](skills/systematic-debugging/SKILL.md) |
| Build a feature without unnecessary abstractions | [Plan first](skills/plan-first/SKILL.md), [complexity review](skills/complexity-review/SKILL.md) |
| Redesign a product interface | [Interface design cycle](skills/interface-design-cycle/SKILL.md), [specialists](skills/README.md) |
| Review a PR or verify a bug fix | [Evidence review](skills/evidence-review/SKILL.md), [verification before done](skills/verification-before-done/SKILL.md) |
| Keep architectural docs current | [Living docs](core/docs-system.md), [CI gate reference](testing/living-docs-gate.md) |
| Adopt or update selected skills | [Setup](SETUP.md), installer below |

## Extended engineering coverage

Use [repository context](skills/repository-context/SKILL.md) for unfamiliar projects, [plan review](skills/change-plan-review/SKILL.md) before risky changes, [data migration](skills/data-migration/SKILL.md) for stored-data changes and [incident response](skills/incident-response/SKILL.md) for active production issues. Technical topics cover operations, resilience, supply chain, LLM engineering, multi-agent handoff and performance. See [host compatibility](adapters/README.md) and [evaluation](eval/README.md) for actual verification boundaries.

## Getting started

Obtain permission under the applicable [license](LICENSE). Put the collection in `docs/agent-docs/` inside the project; keep its relative links intact. Give the coding agent [SETUP.md](SETUP.md) as its task. Preserve existing project instructions, choose relevant skills, and record the source revision and verification commands.

The optional local installer requires Node.js 20+ and no package installation. Run it from the collection root:

```bash
node scripts/install-skills.mjs /path/to/project --agents --skill=frontend-ui --dry-run
node scripts/install-skills.mjs /path/to/project --agents --skill=frontend-ui
```

Choose `--agents`, `--claude`, `--copilot`, `--gemini` or `--opencode` for the target host. Omitting all destination flags selects the original two layouts. Multiple explicit flags select only those layouts. Omitting skill flags selects all, so prefer explicit selection. `--update` upgrades only unchanged managed copies; `--prune` requires an explicit desired selection and removes only unchanged managed files. Review any conflicts; do not overwrite user changes. The installer does not auto-detect project capabilities or download updates.

For normal sessions start with [AGENTS.md](AGENTS.md) or the portable [SKILL.md](SKILL.md). The [skill index](skills/README.md) lists specialist triggers. Review [optional hook examples](examples/hooks/README.md) before enabling them. Host discovery and sandbox policies vary.

## Evidence

Run `node scripts/check-docs.mjs` and `node --test` to verify the collection. The documentation check includes language checks: deterministic violations (for example sentences over 45 words or a broken terminology register) fail with exit code 1, and uncertain language findings are reported as warnings that never fail the run. See the [language standard](core/language-standard.md) for the applied ASD-STE100 writing-rules subset, the [terminology register](language/terminology.json) and the [exception process](language/exceptions.json). Automatic checks find possible problems; they do not prove compliance or correct agent behavior. See [evaluation](eval/README.md) for the executable pilot scoring tools and limitations. No measured superiority over another guidance system is claimed.

## Rights

See [LICENSE](LICENSE).

The collection is provided as-is. Use project checks and appropriate human review.
