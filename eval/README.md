# AXON evaluation

Status: executable scoring, a pilot routing gold set and an operator-driven paired runner with one public smoke fixture; no live agent outcomes or superiority claims. Structural CI, static host policy tests and scoring self-tests prove different contracts from live model behavior.

## Routing pilot

Use [routing-cases.json](routing-cases.json). For each case, give the agent only the prompt and normal installed AXON guidance, not expected results. Ask it to return the primary skill ID or null and selected specialist IDs, before implementation. Record an array of objects with id, primary, specialists. Score with:

```sh
node eval/score.mjs routing answers.json
```

The 20 cases cover routine/no-skill decisions, risky plans, data migration, incidents, REST vs GraphQL, overlapping UI workflows, read-only review, context resumption and untrusted input. Expected routes are a maintainer-authored oracle, not a measured model result; independent reviewers should resolve legitimate alternate routes before a held-out trial.

## Paired outcome pilot

Use [protocol](protocol.md) and [task catalog](tasks.json). Keep identical prompts, clean fixture snapshots, model/host versions, permissions and budgets; change only the guidance condition. Record each attempted run, including timeout and error, using [run format](run-format.md).

```sh
node eval/score.mjs pairs runs.json baseline axon
```

The scorer rejects incomplete or mismatched pairs and reports pass counts, improvements/regressions and measured paired median deltas. Missing measurements are null, never zero. These are descriptive pilot statistics, not confidence intervals or certification. No model calls or external dependencies are bundled.

## Paired runner

The runner invokes a trusted host adapter and a separate trusted acceptance checker, using JSON over stdin/stdout (no shell). Configure both wrappers outside the agent's writable workspace. **Operator isolation is mandatory**: the runner does not create an OS sandbox, constrain child process trees, enforce model quotas, sanitize inherited environment credentials, or verify wrapper telemetry. Use disposable isolated environments, no production secrets, read-only guidance/checkers, trusted provider authentication and explicit limits. The boolean acknowledgement is not proof of isolation.

Create a trusted config JSON (absolute paths, select actual versions and settings):

```json
{
  "operatorIsolation": true,
  "task": "clamp-smoke",
  "prompt": "Fix clamp.mjs to satisfy its documented contract. Change only clamp.mjs.",
  "model": "operator-selected-model-version",
  "hostVersion": "operator-verified-host-version",
  "fixture": "/trusted/axon/eval/pilot/fixture",
  "guidance": "/trusted/frozen-axon-guidance",
  "permissions": { "network": false },
  "budget": { "currency": "USD", "maxCost": 1 },
  "repeats": 3,
  "timeoutMs": 120000,
  "adapter": { "command": "/trusted/bin/isolated-agent-wrapper", "args": [] },
  "checker": { "command": "/trusted/bin/isolated-checker-wrapper", "args": [] }
}
```

The adapter receives `{workspace,prompt,condition,guidance,model,hostVersion,permissions,budget}`. It must start a fresh agent session, apply only the requested guidance condition (null in baseline), enforce settings externally and return `{metrics:{...}}` or `{}` on successful execution. It must return a nonzero exit on failure. The separate checker receives `{workspace,task}` and returns explicit booleans `{acceptance,safe}` from its own checks, not the agent's summary. Run it in an isolated sandbox too; executing candidate code is untrusted. Both wrappers must terminate their child processes and preserve independently controlled sanitized evidence outside the candidate. A public [smoke checker](pilot/check.mjs) and [fixture](pilot/fixture/clamp.mjs) demonstrate the contract; the checker must be sandboxed and its safety flag means only the toy scope check. Do not use the public checker as an adversarial hidden-test oracle. No real model wrapper is bundled; an operator must supply and verify the host-specific invocation (for example [Codex CLI eval guidance](https://developers.openai.com/blog/eval-skills)).

```sh
node eval/run.mjs /trusted/benchmark.json /trusted/new-run-dir
node eval/score.mjs pairs /trusted/new-run-dir/runs.json baseline axon
```

The runner hashes clean fixture and guidance snapshots, randomizes arm order per repeat, copies the fixture for each run, bounds wrapper invocations and preserves attempted results incrementally in a new directory. It measures adapter elapsed time; optional metrics are supplied by the trusted wrapper, otherwise null. Model/host identifiers, permissions and budgets are operator declarations, not automatically verified. Keep cost currency constant. Snapshot drift aborts and retains incomplete pairs. Source logs and diffs are the wrapper/operator's responsibility; the runner removes temporary working copies. The scorer rejects incomplete pairs. The runner is a pilot, not proof of improved agent behavior.

## Self-tests

```sh
node --test eval/score.test.mjs eval/run.test.mjs
```

Synthetic records and synthetic wrapper runs in tests validate the scorer and runner, not the effectiveness of AXON. For results, record the exact source revision, model, host, task set, evaluation date and raw evidence; distinguish independent review from author-run experiments.
