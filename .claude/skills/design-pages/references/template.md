# UI spec: <story-id>

> **AI-generated draft** · Agent: Page spec writer (`design-pages`) · Created: <YYYY-MM-DD>
>
> **Reviewed by:** not yet reviewed

## Summary
Who, what task, how many pages, and the design system version.

## Scenario map
| Scenario (exact name) | Page ID | State |
|---|---|---|

## <page-id>
**Layout:** template and grid width, from the journey.

**Components** (DOM order)
| Component | Macro | Params (names as in the .yaml) | Resulting classes | Why this one |
|---|---|---|---|---|

**Content**
| Element | English | Welsh |
|---|---|---|

**States**
| State | What changes |
|---|---|
| Default | |
| Error | |
| Empty | |
| Loading | |
| Success | |

**Responsive:** what changes at 641, 769 and 990px.

## Design checks
```gherkin
@<story-id> @page-<page-id>
Feature: <page> — design checks

  @automated
  Scenario: <check>
    Given the <page-id> page
    Then <...>
```

## Risks
## Gaps
## Open questions
## Assumptions
