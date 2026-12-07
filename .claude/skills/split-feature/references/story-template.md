# ST-nnn: <title, 80 characters or fewer, starting with a verb: "Choose the school for a session">

> **AI-generated draft** · Agent: Feature splitter (`split-feature`) · Created: <YYYY-MM-DD>
>
> **Reviewed by:** not yet reviewed

**Feature:** FT-nnn <feature title> (`../../feature.md`)
**Product:** <product> · **Area:** <area tag>
**Work item:** <Azure DevOps User Story ID, or blank until a person adds it> · **Parent:** <Feature work item ID, or blank>
**Slice:** <1, 2 or later> · **Needs:** <ST-nnn, or none>

## User story
As a <named user>,
I need to <goal>,
so that <reason>.

## Description
What this story delivers, in two to four sentences a developer and a tester can act on: the pages and states, the data, and what the user can do at the end that they couldn't before. Then one line on what is **not** in this story and which story has it.

## Acceptance criteria
Paste into the Azure DevOps *Acceptance Criteria* field. One line per scenario in `story.feature`, by exact name, with its meaning in plain English. The Gherkin is the full test.

- **<Scenario name>**: <one line>.

## Design
- Pages and states: `<page-id>` (<states>), from `../../ui-spec.md` §<n>.
- Wireframes: `../../wireframes/<file>.html`, or the page picker in `../../share/<name>-wireframes.html`.
- Wording: `../../content.md` §<n>. Use it as written, in English and Welsh.
- Accessibility: findings from `../../a11y-review.md` that apply (<IDs>), and the `@a11y` scenarios in this story.

## Notes for developers
- Components and parameters from `ui-spec.md` that this story needs, and any gap it depends on.
- Product specifics (for WIS: the `.resx` pair for new strings, the role and seeded data the scenarios need).

## Notes for testers
- Test data and roles. `@manual` scenarios and who runs them. For WIS: `wis-features.md`.

## Clinical safety
- The `@clinical-safety` scenarios in this story and the risk each one covers, or "none".

## Changes from the feature scenarios
- `Given` steps added so a scenario stands alone, by scenario name. "None" if there are none.

## Definition of done
- Every scenario in `story.feature` passes (`@automated` in the pipeline, `@manual` signed off).
- English and Welsh strings in place; missing Welsh marked `[CY: needs translation]` and sent for translation.
- WCAG 2.2 AA for every page and state in this story.
- <product-specific items from context/products/<name>.md>

## Open questions
1. …

## Assumptions
- …
