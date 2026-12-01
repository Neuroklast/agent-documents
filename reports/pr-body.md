# AXON: Controlled Technical English migration (ASD-STE100 Issue 9 subset)

## Purpose

Make AXON instructions easy to read, easy to follow and easy to verify. This PR adds a permanent language policy, a technical terminology register, automatic language checks and a controlled language revision. It does not claim any agent-behavior improvement: the paired evaluation was **not executed** (no live model/host environment available) and is documented as prepared but NOT RUN.

## Scope

- New canonical policy: `core/language-standard.md` (two profiles: ASD-STE100 writing-rules subset + explicit AXON extensions, kept separate).
- New term register `language/terminology.json` (32 AXON terms with part of speech, definition, permitted forms, avoid-terms, category, reason) and exception registry `language/exceptions.json` (2 entries, each with file, check, reason, scope, reviewer, review condition).
- Language checks integrated into the existing entry point `scripts/check-docs.mjs` via a new module `scripts/language-check.mjs`, with regression tests in `scripts/language-check.test.mjs` (TDD: tests written and red before the module existed).
- Language revision of entry points (AGENTS.md, SKILL.md, SETUP.md, adapters), core rules, plus repo-wide terminology normalization (`repo` → `repository`, `proof` → `evidence`, `utilize` → `use`).
- Measurement tooling `scripts/measure-docs.mjs`; migration evidence in `reports/` (outside normal agent context).
- No changes to: LICENSE (verified empty diff), `legal/compliance-de.md` (untouched, exempt), `opencode.json` host permissions (untouched), skill identifiers/frontmatter names (0 changed), installer contract, existing checks, line budgets.

## Reference standard

ASD-STE100 Simplified Technical English, Issue 9, published 2025-01-15, maintained by ASD (asd-ste100.org), © ASD — all rights reserved. The standard and its dictionary are **not copied** into this repository. AXON adopts a documented subset of the writing rules. **No ASD certification or full-compliance claim is made.**

## Language policy and terminology

- STE profile: 20-word procedural / 25-word descriptive sentence targets, one instruction per sentence, imperative + active voice, conditions kept with their instruction, one term per concept, protected content (code/paths/identifiers/error text) never rewritten.
- AXON extensions (explicitly not STE rules): instruction-strength preservation (mandatory/prohibition/conditional/optional/recommendation), rule priority, completion evidence conditions, exception process, term register ownership.
- Instruction-strength examples in the policy match the task specification and were verified against the standard's public scope.

## Automatic checks

- Errors (fail with exit 1, reliably verifiable): sentence over 45 words; terminology register format/duplicates; exception format/unknown file/unknown check name.
- Warnings (never fail): sentence over 25 words, ambiguous expressions, passive procedural voice, compound instructions, term inconsistency, unclear reference, unclosed fence.
- Diagnostics carry file, line, column, rule, severity, message, suggestion. Protected Markdown (fences, inline code, links, URLs, HTML, frontmatter except descriptions) is excluded; tables and list items are checked as prose. The checker never rewrites text.

## Preserved requirements

Verified by a two-stage independent semantic review of the full diff (62 changed Markdown files + tooling; review diffs were regenerated after the corrections and then removed from the repo):

- All NEVER/Do-not prohibitions intact; all numbers/thresholds unchanged; AGENTS.md router targets identical; every deletion paired with an equivalent re-emission.
- Review 1 flagged scope gaps (no shell access); review 2 compared the complete exported diff, found 1 blocking violation (SETUP.md authorization-actor reassignment) and 7 minor condition drifts — **all corrected in 527b76d** by restoring the original actor and conditions. Corresponding ambiguity warnings are recorded as examined and accepted in `reports/migration-report.json`.

## Test results

- `node --test`: 43 tests, 42 pass, 0 fail, 1 skip (win32-only symlink test, documented). Includes integration tests for the checker wiring (exemptions, per-check skip, unreadable-file error) added after the semantic review.
- `node scripts/check-docs.mjs`: exit 0, 139 files checked, 0 errors. The exact current warning total is printed by each run and recorded per rule in `reports/warnings-final.json` (the PR body is itself a checked document, so a fixed total here would drift with every edit).
- Installer: full test suite passes; live smoke install into a clean project verified (2 skills, hashes, rewritten links).
- Post-review checker hardening: table pipes no longer count as words (removes a false-error path on long table cells), abbreviation dots (`e.g.`, `i.e.`, `vs.`, `cf.`) no longer split sentences, and the term/phrase matchers are precompiled.

## Baseline → Final measurements

| Metric | Baseline (fdda73f) | Final |
| --- | --- | --- |
| Documents | 137 | 139 |
| Skills | 39 | 39 |
| Words | 39,257 | 41,918 |
| Sentences | 2,990 | 3,211 |
| Lines | 4,798 | 4,997 |
| Estimated tokens | 71,206 | 76,007 |
| Broken links | 0 | 0 |
| Existing test/doc-check failures | 0 | 0 |

No tokenizer available; token counts are bytes/4 estimates applied identically to both sides. Growth comes from the new policy, register, exception registry and report documents plus sentence splitting. Warnings before → after (raw counts on the final tree, after the post-review checker hardening): ambiguous 15→7, terms 83→5, sentence-length 44→25, compound 581→551, passive 100→106 (the restored review corrections and the report documents themselves add legitimate descriptive passives). The CI path applies the registry exceptions; errors are 0.

## Agent evaluation: NOT RUN

The paired A/B protocol (eval/protocol.md, scorer `node eval/score.mjs pairs runs.json baseline axon`) is prepared with both conditions defined (original snapshot fdda73f vs this branch tip), fixed variables and the required measurement list, but no live model/host execution occurred in this session. **No improvement in agent reliability is claimed.** Details and gaming-prevention controls: `reports/migration-report.json`.

## Status

| Area | Status | Evidence |
| --- | --- | --- |
| Repository analysis | PASS | `reports/baseline.json` (inventory, categories, 0 broken links, baseline checks green) |
| Language policy | PASS | `core/language-standard.md` (Issue 9 dated, profiles separate, scope/exceptions explicit) |
| Terminology register | PASS | `language/terminology.json` + register format/duplicate tests |
| Language checker | PASS | `scripts/language-check.mjs` wired into `check-docs.mjs`; exit codes preserved |
| Checker tests | PASS | `node --test` 37 pass / 0 fail; TDD red-green recorded in session |
| Documentation migration | FAIL | Partial by design: Groups A, B, H, I complete; C–F terminology + targeted fixes only; 551 compound / 106 passive / 25 sentence-length warnings remain and are recorded |
| Semantic review | PASS | Two-stage independent review; blocking + 7 minor findings all corrected (527b76d) |
| Installer compatibility | PASS | Installer tests + clean-project smoke install |
| Host compatibility | PASS | Host-adapter tests unchanged and green; adapters/README.md revised |
| Context budget | PASS | Budgets enforced (AGENTS 102/120, MANIFEST 193/200, skills ≤100); no security text removed to save tokens |
| Agent evaluation | NOT RUN | No live model/host available; conditions prepared and documented |
| Final verification | PASS | check-docs exit 0; node --test exit 0; LICENSE/legal/permissions diffs empty |

## Known limitations

- Automatic checks are heuristics: warnings are possible problems, not proof of violations; a passing check does not prove STE compliance.
- No licensed copy of the ASD-STE100 dictionary; the register is AXON-specific vocabulary only.
- Groups C–F not fully rewritten sentence-by-sentence; remaining style debt is dominated by semicolon-joined compound instructions (530) recorded per rule in `reports/warnings-final.json`.
- Passive-voice heuristic accepts some legitimate descriptive passives after examination.

## Unresolved decisions (need maintainer input)

1. Follow-up rewrite pass for groups C–F with per-group semantic review?
2. Authorization and budget for the live paired evaluation?
3. Whether the 45-word error threshold should also apply to historical tables (currently satisfied at zero errors).
