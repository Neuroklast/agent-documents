# AXON language standard

Canonical policy for the language of AXON documents. Read this file when you create or change an AXON document. You do not need it for normal coding tasks.

## Purpose and scope

- Purpose: make AXON instructions easy to read, easy to follow and easy to verify.
- Applies to: AXON documents, agent instructions that AXON supplies, and new AXON documentation.
- Does not apply to: source code identifiers, user language, target-project language rules, and external text that must stay unchanged.
- German legal text stays unchanged; see `language/exceptions.json`.

## Reference standard

- Standard: ASD-STE100 Simplified Technical English, Issue 9, published 2025-01-15.
- Maintainer: ASD (Aerospace, Security and Defence Industries), https://www.asd-ste100.org/.
- Status: AXON adopts a subset of the STE writing rules for technical prose. AXON is not certified by ASD. AXON does not claim full ASD-STE100 compliance.
- The STE standard and its dictionary are protected by copyright (© ASD, all rights reserved). AXON stores no copy of the standard or the dictionary. Do not copy dictionary content into this repository. The approved-word list of AXON is `language/terminology.json`, which lists AXON terms only.
- This document records the subset AXON uses; the standard remains the authority for the full rules.

## Profile 1: STE writing-rules subset (procedural and descriptive text)

| Rule | Requirement |
| --- | --- |
| Sentence length | Keep procedural sentences to 20 words and descriptive sentences to 25 words. A sentence over 45 words is a checker error. |
| One instruction | Put one primary instruction in each procedural sentence. |
| Voice | Use the imperative form and active voice for instructions. |
| Conditions | Keep each condition with its instruction. Keep all exceptions. |
| Vocabulary | Use one term for one concept. Use technical nouns and verbs when they are necessary. Do not use slang or figurative language in instructions. |
| Spelling | Use American English spelling for technical prose. |
| Protection | Do not rewrite code, commands, paths, identifiers, error text or quotations to satisfy these rules. |

## Profile 2: AXON extensions (not part of ASD-STE100)

These rules are AXON-specific. Do not describe them as official STE rules.

| Extension | Requirement |
| --- | --- |
| Instruction strength | Keep the strength class of each original instruction. Use a direct command for a mandatory action, a negative command for a prohibition and a condition for a conditional instruction. Mark optional actions and recommendations explicitly. Do not move an instruction between strength classes. |
| Rule priority | Security, correctness, authorization and verification invariants outrank suggested defaults; the task router states the order. |
| Completion | State the completion condition, the required evidence and the required tests. Do not make completion depend only on an agent statement. If a required check fails or cannot run, report that fact. |
| Evidence | Report actual results. Record unavailable measurements as null, not as zero. |
| Error handling | Report problems that you cannot correct. Record blockers as blockers. |
| Terminology | Use `language/terminology.json` as the AXON term register. Keep validation, verification, deployment, release, authentication and authorization as separate concepts. |

## Instruction types and examples

- Mandatory: Run the required tests.
- Prohibition: Do not remove a failing test.
- Conditional: If a required test fails, report the failure.
- Optional: If necessary, add a regression test.
- Recommendation: Prefer an existing component when it meets the requirements.

## Automatic checks

Entry point: `node scripts/check-docs.mjs`. The module is `scripts/language-check.mjs`; its tests are `scripts/language-check.test.mjs`.

| Level | Rules | Effect |
| --- | --- | --- |
| Error | `sentence-length` over 45 words. Register format. Duplicate register entries. Exception format. Exception file and check references | Fails the check (exit code 1) |
| Warning | `sentence-length` over 25 words (frontmatter descriptions included), `ambiguous-expression`, `passive-voice`, `compound-instruction`, `term-consistency`, `unclear-reference`, `unclosed-fence` | Requires examination; never fails the run |

- Each diagnostic has the fields file, line, column, rule, severity, message, suggestion.
- Warnings are possible problems; they do not prove a violation. A passing check does not prove STE compliance.
- Protected content (code, links, URLs, HTML, frontmatter except descriptions, commands, error text) is excluded from analysis. Table cells and list items are checked as prose.
- The checker does not rewrite text. Repairs are manual.

## Exceptions

Record an exception in `language/exceptions.json` with: file, check, reason, scope, reviewer, reviewCondition. Rules:

- Give a technical reason for each exception.
- One exception covers one file and one check, or one file with `check: "*"` when the file is out of scope (for example German legal text).
- Do not add an exception to make a failing check pass. Do not use exceptions to hide a violation. Remove obsolete exceptions.

## Governance

- Change the language of an AXON document only with a semantic review of its mandatory instructions.
- Add a new technical term to `language/terminology.json` with all fields.
- Update `RULE-OWNERS.md` when rule ownership changes and `MANIFEST.md` when document membership changes.
- Keep line budgets: this file and other topic documents stay within the existing checker budgets.
