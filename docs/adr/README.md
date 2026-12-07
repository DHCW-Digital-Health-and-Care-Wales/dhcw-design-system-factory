# Architecture decision records

Significant decisions about how the DHCW service factory works, and why we made them. Each record covers one decision.

| ADR | Decision | Status | Updated |
|---|---|---|---|
| [0001](0001-name-ai-agents-by-function.md) | Name AI agents by what they do | Proposed | 2026-12-07 |
| [0002](0002-mark-ai-generated-output.md) | Mark everything AI agents produce as AI-generated | Proposed | 2026-12-07 |
| [0003](0003-ground-requests-in-ucd-with-prompt-or-form-intake.md) | Ground requests in UCD questions with prompt or form intake | Proposed | 2026-12-07 |
| [0004](0004-escalate-design-system-gaps-instead-of-inventing-ui.md) | Escalate design system gaps instead of inventing UI | Proposed | 2026-12-07 |
| [0005](0005-define-human-ownership-escalation-and-authority-boundaries.md) | Define human ownership, escalation and authority boundaries | Proposed | 2026-12-07 |
| [0006](0006-add-patch-fast-lane-hardened-hooks-and-factory-ci.md) | Add patch fast lane, hardened write hooks and factory CI | Proposed | 2026-12-07 |

## Writing a new record

1. Copy [`template.md`](template.md) to `nnnn-<imperative-verb-phrase>.md`, using the next number, for example `0003-choose-test-runner.md`.
2. Set the status to *Proposed* and raise it in a pull request with the change it describes. Set it to *Accepted* when the pull request is approved.
3. Add it to the table above.

Don't rewrite the reasoning of an accepted record. If something new comes to light, add a dated note under *More information*. If the decision changes, write a new record, and mark the old one *Superseded by* the new one.

The template follows the structure of the decision record template by GIG Cymru NHS Wales, published in the [architecture decision record examples](https://github.com/architecture-decision-record/architecture-decision-record) collection.
