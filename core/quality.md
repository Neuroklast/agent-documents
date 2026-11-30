# Quality

Canonical Definition of Done and review bar.

## Done means

- [ ] Every original acceptance criterion mapped to observed behavior, including error/denied cases; any authorized changes disclosed.
- [ ] Applicable required lint/types/tests/build checks run and pass; unavailable or failing checks explicitly prevent a verified completion claim.
- [ ] Affected callers and data flows checked for regression.
- [ ] Tests protect changed behavior, not merely a mocked method call.
- [ ] No introduced security holes, secrets, obsolete code or speculative abstractions.
- [ ] Docs changed where facts changed, or explicitly unchanged with a reason.
- [ ] Residual risks and follow-up work visible in the issue/PR.
- [ ] [Agent integrity](workflow.md#agent-integrity) preserved; required independent review obtained or explicitly outstanding.

## Completion status

Use the status that matches the actual evidence:

- COMPLETE: all authorized requirements and required checks satisfied.
- PARTIAL: some requirements remain, even if implemented portions pass.
- BLOCKED: an unresolved dependency, permission or failure prevents progress.
- UNVERIFIED: implementation exists but required proof or review is missing.

State the remaining criteria, failed or unrun checks and next action. Do not use COMPLETE for an unverified outcome. Non-applicable checks may be omitted with a concrete reason.

## Prioritize findings

1. Correctness and data loss.
2. Security and authorization at real trust boundaries.
3. Expected load, concurrency and operational failure.
4. Missing behavioral tests.
5. Significant performance regression.
6. Duplication, complexity and maintainability.

Review recipes: [Evidence review](../skills/evidence-review/SKILL.md) for multiple evidence lenses; [Complexity review](../skills/complexity-review/SKILL.md) for rigorous lean review. A review is not passed merely because CI is green. Do not invent defects to fill a quota.

## Evidence and debt

- Test risky branches (permissions, money, persistence, exports) regardless of numerical coverage. Use the project's coverage policy if it has one; a numeric target never replaces a meaningful test.
- Distinguish source/contract checks (wiring) from behavior checks (observable output).
- Track real debt with severity, location, impact, reason for deferral and revisit trigger. An introduced P0 must be resolved before the feature ships.
- For incidents, add a non-duplicated lesson to [lessons/](../lessons/README.md).
- Architecture-wide remediation: [quality programme](architecture-quality-programme.md).
