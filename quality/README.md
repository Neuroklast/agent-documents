# AXON quality pilot

Opt-in, dependency-free tools for the existing [integrity workflow](../core/workflow.md#agent-integrity). Node.js 20+; the change guard also requires Git. These tools do not change repository settings, install hooks, grant permissions or run automatically.

## Enforcement: check the actual candidate commit

Create a policy **outside the agent's writable checkout** before implementation. Paths are Git-relative; a trailing slash means directory prefix, otherwise an exact path. Protected paths take precedence over allowed paths. Example (adapt to the authorized task):

```json
{
  "allowedPaths": ["src/", "tests/regression.test.mjs"],
  "protectedPaths": ["src/security/", ".github/", "tests/acceptance/"],
  "maxFiles": 8,
  "maxChangedLines": 300,
  "allowBinary": false
}
```

From an independently controlled AXON checkout, run:

```sh
node quality/guard.mjs /path/to/project BASE_SHA HEAD_SHA /trusted/task-policy.json
```

Use full commit IDs. The base must be an ancestor of head (review the actual merge candidate if needed). The script reads committed changes, including deletions, and treats renames as delete/add. It reports changed paths, line counts and violations as JSON. Exit 0 means the scope policy passed, 1 means policy violations, 2 means invalid input or unavailable Git evidence. Binary changes are denied by default; when explicitly allowed they are counted as files but not as text lines. Mode-only changes count as files.

A passing scope check is **not** functional acceptance or a security audit. It does not evaluate code semantics, uncommitted changes, transient actions or actual tool access. Protect the script, policy, acceptance tests and CI configuration independently, use a trusted read-only Git repository/configuration and require review of the exact accepted revision. Do not execute a checker from the candidate's editable branch or treat path/line budgets as security boundaries. Use host permissions and sandboxing for runtime enforcement. For legitimate changes to protected files, require a separately authorized and independently reviewed policy revision; never allow the implementing agent to self-approve.

## Learning: identify recurring verified failure classes

Collect normalized, sanitized incident references in a project-owned JSONL file. One row per distinct event:

```json
{"id":"incident-01","project":"example","date":"2026-11-30","failureClass":"regression","rootCause":"missing-boundary-test","evidence":"issue-17","regression":null}
```

Use lowercase hyphenated codes and stable event IDs. Evidence and regression fields are opaque non-secret references, not logs, credentials or user data. Set regression to null if no verified regression check exists. Verify evidence and root-cause classification before aggregation; redact even references when they contain private data. No automatic uploads or cross-project collection.

```sh
node quality/learning.mjs /trusted/sanitized-incidents.jsonl
```

Identical project/event records are deduplicated; conflicting IDs or invalid records fail closed. Groups use failure class and root cause. One event is recorded only; repeated events in one project trigger local rule review; repeated events across projects trigger upstream rule review. Missing regression evidence is counted separately. The output is a review queue, not proof of recurrence or a rule mutation. An authorized maintainer checks independent events, root cause, canonical ownership and whether a narrow executable regression check is preferable before following the [lesson promotion path](../lessons/README.md).

## Benchmark

Use the [evaluation runner](../eval/README.md) to compare real agent runs once an operator provides isolated host and checker wrappers. Public smoke fixtures and synthetic adapter tests do not establish agent performance.

## Next milestones

- Host-specific runtime smoke checks and independently protected enforcement examples.
- More frozen task fixtures, held-out tests and real repeated model comparisons.
- Project capability discovery and architecture dependency checks as optional, stack-aware tools.
- Agent diagnostics from operator-owned telemetry; bounded loops, cost limits and drift signals.
- Reviewable skill update proposals and rule lifecycle metrics; no autonomous policy changes.
