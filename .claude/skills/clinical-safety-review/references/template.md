# Clinical safety review: <story-id>

> **AI-generated draft** · Agent: Clinical hazard checker (`clinical-safety-review`) · Created: <YYYY-MM-DD>
>
> **Reviewed by:** not yet reviewed

> **Draft for Clinical Safety Officer review.** Produced by an AI agent (the clinical hazard checker) to support DCB0129 / DCB0160 hazard identification. This document does not constitute Clinical Safety Officer sign-off.

## Summary
Recommendation: ready for CSO review | fixes needed before CSO review | not applicable — non-clinical.
Blockers: <n> · Should fix: <n> · CSO decisions needed: <n>.
Context: <users, clinical setting, shared workstation / time pressure, product>.

## Hazard log
| ID | Hazard class | Where (page ID, state, element) | What could go wrong | Potential clinical consequence | Controls in design | Gap / action needed | Status | Owner |
|---|---|---|---|---|---|---|---|---|
| CS-1 | | | | | | | blocker / should fix / controlled in design / CSO decision needed | |

## Scenario coverage (`@clinical-safety`)
| Scenario (exact name) | Hazard IDs covered | Notes |
|---|---|---|

### Additional `@clinical-safety` scenarios recommended
```gherkin
@<story-id> @clinical-safety
Feature: <name> — clinical safety checks

  @automated @clinical-safety
  Scenario: <short unique name>
    Given <...>
    When <...>
    Then <...>
```

## Questions for the Clinical Safety Officer
1. …

## Post-build verification *(added after build, if built here)*
Controls verified in tests and build, and any residual manual or deployment checks for DCB0160.

## Open questions
1. **Blocking** …

## Assumptions
- …
