---
name: interface-design-cycle
description: Guide substantial interface design, redesign or visual refinement from a product brief to rendered evidence. Use for multi-screen work or a requested design iteration. Use ux-quality-review alone for an audit with no design changes.
---

# Interface design cycle

Use this workflow to make and verify a deliberate interface decision. It connects the existing AXON specialists. It does not replace their rules or authorize edits during a review.

## Choose a lane and freeze a baseline

- **Shape** a new experience or change a flow when the user's goal is clear but the design is open.
- **Refine** an existing experience when you need to keep the flow but improve its hierarchy, layout, type, content or motion.
- **Review only** stays in [UX quality review](../ux-quality-review/SKILL.md). Capture findings and proposed work without editing product files.

Read existing product goals, brand guidance and design tokens first. Do not start a parallel design system. If missing context would change the outcome, ask the smallest decision needed. Otherwise document assumptions. Pin the target routes or screens, roles, primary tasks, supported platforms and unchanged behavior.

For existing surfaces, capture the rendered starting state and run the primary task with representative data. Record the revision, environment, role, content and viewport. For new surfaces, record the accepted brief and the reference or prototype used for comparison. Mark unavailable evidence as unverified. Do not fabricate a baseline.

## Make one design decision at a time

Write a short design contract. Name the audience, task and intended focal point. Define the role of typography, spacing and visual materials. Record which interactions must still work and what must not change. For new art direction use [Visual design](../visual-design/SKILL.md). To refine an established direction use [Frontend taste](../frontend-taste/SKILL.md) when needed. Describe concrete choices and their purpose, not just mood words.

Record which decisions came from the customer or approved brand guidance, which came from product evidence, and which are suggestions or assumptions. Record the source for consequential choices. Do not treat a generated palette, a reference image or a guess as customer approval. Take a suggestion into an existing token or component only when it serves the task. Add platform-specific checks only for the target stack and available devices.

Compare alternatives only when the choice affects the outcome. A screen about reading a story and an editor for managing many records should not have identical density. Keep the product's identity without forcing a signature effect onto every component.

Separate two questions before choosing a change:

| Lens | Ask | Typical response |
| --- | --- | --- |
| Experience | Can the intended person find and complete the task? Does the visual hierarchy point to the right thing? | Change sequence, prominence, layout, labels or information density. |
| Resilience | Does the same task survive keyboard input, narrow or short windows, long content, delay and failure? | Fix the shared layout, focus, state or data contract first. |

Pick changes by impact and recurring cause. Extract a shared primitive when evidenced repetition has the same behavior and ownership. Do not make a one-off wrapper around every symptom, rewrite unrelated screens or chase style scores.

## Prove the direction before broad implementation

For a new experience or material redesign, build an early private prototype of one primary task. Use actual customer content and approved assets when permitted. When these are unavailable or restricted, use faithful private equivalents. Match the relevant language, length, density, image crops and data states. Label the substitutes and explain any decision they cannot support.

Render and exercise the prototype on mobile and desktop for responsive web. For native work or a product with one supported device class, use the actual target surfaces. Include at least the normal interaction and the state most likely to invalidate the direction. Capture the route, role, viewport, setup and result. A mood board, screenshot or style-token preview alone does not pass the prototype gate.

Show the prototype, explain what it proves and name open questions. Obtain an explicit direction decision from the customer or authorized project owner before expanding it across screens or changing shared components for production. Record who gave the decision, what it covers and the prototype revision. If review is pending or unavailable, stop broad rollout. You may continue unrelated preparation within scope. Do not infer approval from silence or from permission to prototype. A materially different direction needs another decision.

A focused correction to an existing flow does not need a separate prototype. Verify that correction against the existing rendered baseline. Review-only work never builds a prototype unless the user expands the scope.

## Change and prove

1. Work in a small, testable slice using [Frontend UI](../frontend-ui/SKILL.md) as the implementation specialist. Keep existing product behavior unless the user authorizes a change. Capture a failing behavior test before fixing a regression when feasible.
2. Repeat the same task using the baseline conditions. For web work, use the project's actual browser harness. Use the supported simulator or device for native work. For visual comparisons, capture before and after frames under the same conditions.
3. Stress the change with relevant narrow and short layouts, long or translated content, keyboard and focus, and important loading, empty, error and recovery states. Use reduced motion when motion changes. Verify shared components in affected neighboring screens.
4. Have [UX quality review](../ux-quality-review/SKILL.md) assess the changed state against the original contract. Separate measured failures from judgment. When the project requires independent acceptance, the reviewer checks the exact candidate revision. A clean screenshot does not prove interaction, and an automated score does not prove design quality.
5. Address blockers within scope and run the same checks again. Stop when the agreed criteria pass or when missing evidence, a tradeoff or a new scope decision requires the user. Never lower criteria to make a review pass.

Report the change and its reason, the surfaces and interactions actually checked, evidence locations and remaining risks. Label fixture, integration and production evidence separately. If a browser or role is unavailable, state which claim it prevents.
