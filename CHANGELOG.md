# Changelog

- 2026-11-25: Introduce native requirements-clarity, incremental-delivery, evidence-review and complexity-review workflows; retain historical provenance. Replaces the former four skill identifiers; update consumers explicitly.

All notable changes to this collection are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: [SemVer](https://semver.org/).

## [Unreleased]

- Add the interface-design-cycle skill for substantial design work, with a design contract, a private prototype gate for new or materially redesigned experiences, and rendered acceptance evidence. Preserve the existing implementation and read-only review routes.

- 2026-12-01: Adopt controlled technical English as the AXON language policy. The canonical policy in `core/language-standard.md` applies an ASD-STE100 Issue 9 writing-rules subset plus explicit AXON extensions. The term register is `language/terminology.json`; the exception registry is `language/exceptions.json`. Deterministic language checks run inside `scripts/check-docs.mjs` with regression tests. The revised language covers entry points, core rules and cross-repository terminology. Migration evidence is in `reports/`. No compliance claim is made; warnings and remaining limits are recorded.

- Add mandatory agent integrity guidance against evaluator gaming, fabricated evidence, concealed failures and self-approval; distinguish complete, partial, blocked and unverified outcomes, and document independent acceptance and enforcement boundaries.

- Adopt the product name AXON by Neuroklast; keep repository paths and skill IDs compatible.

- Harden local tooling and managed installer lifecycle; reconcile rule ownership, add reproducible evidence, comparison and original project branding.

- 2026-11-25: Add 15 on-demand UI/UX specialists; integrate routing, setup and review, update web accessibility and performance baselines and retain external reference attribution.

### Added
- load-contract skill: mandatory explicit loading decision (primary + max two specialists) before reading skill bodies, to control context growth.
- Anti-failure skills: verification-before-done, pr-comment-concise, minimal-change, context-thread, systematic-debugging.
- Quality skills: frontend-taste (anti-slop UI judgment), humanize-output (remove AI writing patterns).
- Proprietary LICENSE; see the actual license text for applicable rights.

### Integrated 2026-11-23

- Ported four focused on-demand skills: BMAD discovery, delivery and evidence-based review; Ponytail lean review. No upstream runtimes or hooks bundled.
- Replaced long always-on instructions with a shorter router and condensed README, workflow, context, quality and clean-code rules, retaining canonical ownership.
- Fixed skills installer default to copy to both supported tools. Rewrites cross-folder Markdown links to the installed docs collection, fails early without its documents, and adds regression tests.

### Added

- Architecture quality programme, reference living-documentation CI gate and factual quality-journal template. Existing application repositories must adapt the local gate to their boundaries.

- `SECURITY.md` (root) — vulnerability reporting + pointer to `security/`.


- 2026-11-25: Close prioritized research gaps with four task workflows, canonical operations, supply-chain, agent handoff, performance, AI and brownfield topics; extend host verification and evaluation fixtures.
