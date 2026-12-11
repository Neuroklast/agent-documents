# Decision Log

- 2026-11-25: Introduce native requirements-clarity, incremental-delivery, evidence-review and complexity-review workflows; retain historical provenance. Replaces the former four skill identifiers; update consumers explicitly.

Dated one-liners for rule and structure decisions of this collection, including
"checked, unchanged" outcomes. Append-only; supersede, never rewrite.

Format: `YYYY-MM-DD: <decision or check> — <reason>`.

## 2026-09-18

- REST wire format is canonical in `skills/rest-guidelines/SKILL.md`; `backend/api.md` owns the API topic (auth, validation, endpoint DoD). Reason: remove dual ownership flagged in the audit.
- No license granted for this collection; `README.md` states that reuse requires permission. Reason: proprietary decision by the maintainer.
- Added root `SECURITY.md`, `.github/PULL_REQUEST_TEMPLATE.md`, `DECISIONS.md`, `skills/README.md`. Reason: close hygiene gaps (no reporting path, no PR template, no decision-log home, no skill index).
- Lessons keep `YYYY-MM` date granularity; `lessons/README.md` format was corrected to match the rows. Reason: docs must match the data.
- `lessons/*` rows stay even when the rule is promoted into a topic file. Reason: lessons are the append-only origin; topic files are canonical ([lessons/README.md](lessons/README.md)).

## 2026-11-15

- Adopt a versioned, project-local living-documentation CI gate backed by a canonical owner map, append-only evidence journal and required branch status. Reason: repeated audits find recurring defect classes when documentation rules are advisory. CI checks presence and structure, while semantic accuracy and operational verification remain human responsibilities.

## 2026-11-23

- Adapt BMAD's discovery, story delivery and review as four independent, short skills (including Ponytail Review). Reason: use the useful decisions without copying entire upstream runtimes or bloating every agent session.
- Keep reviewer skills read-only and evidence-based. Reason: a review must not silently modify the artifact or invent findings.
- Skill installation requires an accompanying local docs collection and repairs links after copying. Reason: plain skill copies previously pointed to nonexistent topic files.

## 2026-11-25

- UI/UX specialists are independently drafted, task-triggered workflows; frontend-ui remains the implementation entry and frontend topic documents remain canonical. Reason: broad coverage without always-on context or competing rule ownership.

- 2026-11-25: Adopt AXON by Neuroklast as the product identity; retain agent-documents repository and skill identifiers to avoid breaking existing installations. Trademark clearance remains a separate release requirement.

- 2026-11-25: Add distinct risk-triggered workflows, not topic-sized skills for every technology; keep host runtime external and make load contracts conditional. Outcome claims require controlled evaluation.

## 2026-11-30

- Make agent integrity canonical in `core/workflow.md` and always visible in the router; use the existing quality and review workflows for evidence-based completion and independent high-risk review. Reason: prevent evaluator gaming, fabricated success and concealed failures without introducing a competing rule system. Markdown remains advisory; enforcement belongs to authorized project and host controls.

## 2026-12-01

- Adopt controlled technical English for AXON documents: canonical policy in `core/language-standard.md`, two separate profiles (ASD-STE100 Issue 9 writing-rules subset and explicit AXON extensions), one term register (`language/terminology.json`) and one exception registry (`language/exceptions.json`). Reason: reduce ambiguity and interpretation variance in agent instructions without adding a runtime dependency. No ASD certification or full-compliance claim is made; the standard and its dictionary stay external and uncopied.
- Integrate language checks into the existing `scripts/check-docs.mjs` entry point instead of a new checker framework. Errors are reserved for reliably verifiable conditions; language interpretation stays at warning level. Reason: keep exit-code semantics stable and avoid blocking CI on subjective judgments.
- Sentence-length diagnostics use the STE descriptive limit (25 words) as warning level and 45 words as the deterministic error level. Reason: a hard 20/25-word error threshold would fail on legacy descriptive prose and force mass rewrites without semantic review; the migration shortens high-priority documents first and records remaining warnings.
- Historical records (CHANGELOG, DECISIONS, lessons) and German legal text are out of rewrite scope; wording there changes only where meaning is provably identical. Reason: preserve decision history and legal wording verbatim.

## 2026-12-11

- Use [Impeccable](https://impeccable.style/docs/) as a reference for project context and distinct design critique and technical audit. AXON reuses its own specialists rather than importing a command suite or a detector.
- Use [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) as a reference for structured design-system discovery and platform-specific checks. Catalog results can suggest options. They cannot establish brand fit or replace recorded customer decisions.
- Use [Anthropic Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) as a reference for judging design against the brief. AXON adds a required early task prototype for new or materially redesigned experiences. It separates evidence from approval and makes broader rollout wait for an explicit direction decision.
- These are differences in workflow and acceptance rules. They are not claims of measured superiority. Compare outcomes using the existing evaluation protocol before asserting an improvement.
