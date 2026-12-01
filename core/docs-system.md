# Core — Docs System

Load for: every session end, when behavior or conventions change.

## Living docs (per project repository)

Names in these tables are examples, not mandatory files. Reuse existing canonical owners. Create documents only for demonstrated needs.

| Doc | Content | Update trigger |
| --- | --- | --- |
| `CHANGELOG.md` | User-visible changes under `[Unreleased]`, cut per release | Any behavior/API/security change |
| `LESSONS_LEARNED.md` or `lessons/*` | Dated, deduplicated lessons | Any incident or recurring pitfall |
| `QA_CHECKLIST.md` | Testable flows for release QA | New/changed user-facing flow |
| `PROJECT_STATUS.md` | Current capabilities and known limits | Milestones, scope changes |
| `SECURITY.md` | Policy, residual risks, reporting | Security-relevant changes |
| `AGENTS.md` + topic files | Conventions | New/changed convention |
| `README.md` / deploy docs | Setup, env, operations | New env var, new service, new command |

## Maintenance matrix

| Change | Docs to touch |
| --- | --- |
| New feature/route | Feature docs, `QA_CHECKLIST`, `CHANGELOG` |
| Behavior change | `CHANGELOG`, `QA_CHECKLIST`. Update affected docs |
| New env var / service | `README`/deploy docs, env example |
| Schema change | Schema docs, `DB_REQUIREMENTS` equivalent |
| New convention | Matching topic file + link from router |
| Legal-relevant change | [../legal/legal-maintenance.md](../legal/legal-maintenance.md) trigger table |
| Bugfix with lesson | Lessons file. Promote if recurring |

## Rules

- Docs update is part of the deliverable, same as code. Skipping docs because "the task was only code" is a process failure.
- If nothing changed, state it explicitly: `Docs: unchanged because <reason>`.
- Docs MUST match code facts (TTLs, cookie names, processor names, limits, versions). Wrong docs are worse than no docs.
- Keep one canonical rule owner. Update genuinely affected references. Split by responsibility, not section count.
- For AXON documents, run the language check (`node scripts/check-docs.mjs`) and follow [language-standard.md](language-standard.md). Get a semantic review for changes to mandatory instructions.
- Prefer structural gates over prose bans: if a rule matters, add a CI contract script ([../testing/contracts-ci.md](../testing/contracts-ci.md)).

## Decision log

- When a legal/compliance/architecture check happened but nothing changed, record a dated one-liner: `YYYY-MM-DD: checked <trigger>, unchanged because <reason>`.
- For this collection the log is [../DECISIONS.md](../DECISIONS.md). In a target project keep it next to the affected docs (e.g. legal maintenance file or the ADR list).

## Archive policy

- Superseded docs get a banner and move to `docs/archive/`. NEVER silently delete decision history.
- Archive docs are NEVER read as current truth ([context-budget.md](context-budget.md)).

## Release metadata (optional pattern)

- Where a product embeds release notes, keep them aligned with its version metadata.
- Update the project's canonical version and any actual mirrors (release notes, binaries, docs or runtime metadata). Verify consistency using its existing release checks.
- Update in-app release notes only when the product actually maintains them as part of its release policy.

## Enforced living docs for application repositories

For projects that need stronger documentation governance, consider the [architecture quality programme](architecture-quality-programme.md), its [CI gate](../testing/living-docs-gate.md), and a project-local [quality journal template](../templates/quality-journal-entry.md). If the project adopts such a CI gate, the gate must map changes to canonical owner docs and validate newly appended evidence. A human validates truth, and branch protection must require the job where supported.
