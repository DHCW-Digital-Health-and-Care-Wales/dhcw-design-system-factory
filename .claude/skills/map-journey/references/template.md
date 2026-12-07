# Journey: <story-id>

> **AI-generated draft** · Agent: Journey mapper (`map-journey`) · Created: <YYYY-MM-DD>
>
> **Reviewed by:** not yet reviewed

## Summary
Who, what journey, public or staff, how many pages.

## Journey map
```mermaid
flowchart TD
  start([<where users start>]) --> page-one
  page-one -->|<condition>| page-two
  page-one -.->|cancel| start
```

## Page inventory
| Page ID | Purpose | Template | Title (EN) | Title (CY) | URL (EN) | URL (CY) | Entry | Exit | Scenarios (by name) |
|---|---|---|---|---|---|---|---|---|---|

## Navigation model
- Global navigation, and the current item per page:
- Back link, breadcrumb and Exit rules per page:
- Help and contact:
- Language switch:

## Routing rules
| From | Condition | To |
|---|---|---|

## What's kept between pages
| Data | Kept when going back | Kept on cancel | Kept on timeout |
|---|---|---|---|

## Scenario coverage
| Scenario (exact name) | Path of page IDs |
|---|---|

## Journey checks
```gherkin
@<story-id>
Feature: <name> — journey checks

  @automated
  Scenario: <name>
    Given I am on <page-id>
    Then <...>
```

## Risks
## Gaps
## Open questions
1. **Blocking** <question>: who can answer.

## Assumptions
