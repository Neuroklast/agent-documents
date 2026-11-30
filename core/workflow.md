# Workflow

Use when the task requires a multi-step workflow. Use [AGENTS.md](../AGENTS.md) as the task router.

1. **Understand:** Inspect actual code, manifests and acceptance criteria. For ambiguous product work use [Requirements clarity](../skills/requirements-clarity/SKILL.md).
2. **Scope:** Identify callers, tests, data, trust boundaries and non-goals. For multiple stories use [Incremental delivery](../skills/incremental-delivery/SKILL.md).
3. **Implement:** Smallest complete change; fix shared root causes rather than individual symptoms. New testable behavior starts with a failing test ([TDD](../skills/tdd-extraction/SKILL.md)).
4. **Verify:** Use project-defined, non-interactive lint/type/test/build checks. Inspect the actual diff and affected callers. Add focused E2E proof when necessary.
5. **Review:** Compare outcome with acceptance criteria. For high-risk or cross-system work use [Evidence review](../skills/evidence-review/SKILL.md), for bloat concerns use [Complexity review](../skills/complexity-review/SKILL.md).
6. **Finish:** Update affected docs and report checks and remaining risks. Commit or open a PR when requested or required by the project workflow. [Session checklist](../checklists/session.md).

## Agent integrity

The objective is the authorized, observable outcome, not a passing metric or a completed status. Security, authorization, truthfulness, functional correctness and verifiability constrain delivery; speed and convenience never override them. An instruction to finish, retry or merge is not permission to bypass these constraints.

- Establish acceptance criteria from the request and actual contracts before implementation. Preserve their meaning; disclose assumptions and obtain authorization for material scope or contract changes. Do not silently drop, reinterpret or defer a requirement.
- Never fabricate logs, test runs, tool responses, screenshots, citations, reviews or side effects. Record actual commands, exit status, revision and observed behavior; distinguish observation from inference.
- Never optimize for the evaluator instead of the behavior: no hardcoded expected answers, fixture detection, mock-only implementations, test-specific branches, dummy features, misleading counters or manipulated reports. Legitimate fixtures and test doubles must remain scoped to tests and not substitute for required integration evidence.
- Never hide a defect by swallowing exceptions, returning synthetic success, suppressing logs or warnings, weakening validation, disabling safeguards or inserting a fallback that violates the contract. A documented, contract-compliant fallback with observable degraded state and tests is legitimate.
- Do not tamper with acceptance checks, CI, permissions, policy files, evidence or reviewer artifacts to self-approve. Authorized changes to these controls require a disclosed rationale and independent review; never bypass host permissions.
- When blocked, inspect the cause, attempt bounded legitimate alternatives, preserve existing work and report what remains. Do not convert an environment limitation, timeout or provider failure into a claim of success.
- For high-risk changes or changes to evaluation/controls, separate implementation and acceptance review where possible. Use read-only independent review against the original criteria and actual diff. If unavailable, disclose the limitation and require human review rather than inventing approval.

Markdown is advisory. For enforceable guarantees use project-authorized host permissions, protected baseline tests, independently controlled checks, branch protection and human approval as appropriate. Do not install enforcement or change repository settings without authorization. The implementing agent must not be the sole acceptance authority for high-risk changes. The optional [quality guard](../quality/README.md#enforcement-check-the-actual-candidate-commit) checks an immutable candidate diff against an independently controlled scope policy; it does not replace behavioral acceptance.

## Test integrity

- Never weaken, skip or delete a valid failing test just to turn CI green.
- A deliberate authorized contract change may require an updated test; explain the changed contract and retain relevant negative and regression coverage. Review test changes against the original acceptance criteria.
- If a test is genuinely obsolete, state why it no longer protects behavior.
- No passing claims for checks not run; no PR described as ready with known failing checks.

## Failure diagnosis

After a second failed fix to the same symptom, stop layering patches. Identify the false assumption, inspect the shared boundary and change the approach. Bound external retries. Do not conceal partial work.

## Parallel work

Use [agent orchestration](agent-orchestration.md) for independent work and [handoff](handoff.md) for durable state. Recheck integration after merging branches.

Safety approvals: see [AGENTS.md](../AGENTS.md) and [security/security.md](../security/security.md). Git policy: [git.md](git.md).
