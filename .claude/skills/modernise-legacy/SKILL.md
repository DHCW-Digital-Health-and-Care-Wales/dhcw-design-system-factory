---
name: modernise-legacy
description: Run the end-to-end DHCW legacy modernisation pipeline for a legacy screen or module: characterise legacy code into legacy-spec.md and as-is BDD, grill defects and obsolete features into request.md, write target BDD with automated parity checks, design the replacement DHCW UI once, and split into vertical stories. Use when replacing, migrating or modernising legacy WinForms, WebForms, .NET or web screens.
argument-hint: <area>/<name> [path-to-legacy-code]
---

# Modernise a legacy screen or module

This is the **legacy-entry pipeline**, counterpart to `deliver-story`. It uses a dedicated two-step archaeological front end (`characterise-legacy` → `triage-legacy`) and automated rule-parity gates (`parity.js`), then **converges into the factory's standard design, review and story-splitting skills** so the replacement UI is built as a genuine, accessible, bilingual DHCW service — never a web clone of a legacy desktop screen, and never silently copying legacy bugs or silently losing business rules.

## Why this order matters

1. **Characterise before deciding (`M1`):** read the code honestly first (`legacy-spec.md` + `legacy-characterisation.feature`), flagging suspected defects (`LD-*`) and dead paths (`LO-*`) without guessing.
2. **Triage defects *before* writing target BDD (`M2`):** querying defects and obsolete features *before* `write-story` keeps legacy bugs, retired features and WinForms widget steps out of `feature.feature`.
3. **Design the whole replacement screen *before* splitting into stories (`M4`–`M9` → `M10`):** splitting straight from BDD into 10 stories before designing the journey and pages produces a fragmented UI. Design the screen once as a **feature** (`FT-nnn`), review it with stakeholders via `share-prototype`, and *then* let the feature splitter (`split-feature`) slice it into vertical stories (plus any enabling API story).

## Pipeline steps

| # | Skill | Agent | Produces in `work/<area>/<name>/` | Gate / check |
|---|---|---|---|---|
| M1 | `characterise-legacy` | Legacy code analyser | `legacy-spec.md`, `legacy-characterisation.feature` | `parity.js --pre-triage` |
| M2 | `triage-legacy` *(main conversation)* | Legacy triage | Triaged `legacy-spec.md`, `request.md` | **Person decides Keep / Fix / Change / Drop**; `parity.js` passes |
| M3 | `write-story` | Story writer | `feature.feature` (or `story.feature`), `brief.md`, scenario links in `legacy-spec.md` | `parity.js` proves every Keep/Fix/Change rule maps to a target scenario; **Person reviews** |
| M4 | `map-journey` | Journey mapper | `journey.md` (new task-based DHCW journey, not legacy tabs/modals) | |
| M5 | `content-design` | Content drafter | `content.md` (plain English + Welsh, GOV.UK/NHS/DHCW errors — never raw legacy error strings) | |
| M6 | `design-pages` | Page spec writer | `ui-spec.md` (real DHCW design system components; gaps recorded) | |
| M7 | `wireframes` | Wireframe builder | `wireframes/` | `wireframes/scripts/test.js` |
| M8 | `accessibility-review` (+ `clinical-safety-review` if clinical) | Accessibility checker (+ clinical hazard checker) | `a11y-review.md` (+ `clinical-safety.md`) | |
| M9 | `share-prototype` | Prototype bundler | `share/<name>-wireframes.html` | **Person reviews the replacement screen** (`apply-feedback` if changes arise) |
| M10 | `split-feature` *(for features)* | Feature splitter | `feature.md`, `stories/<story-name>/` (`story.feature`, `story.md`, `wis-features.md` for WIS, plus any enabling API story) | `coverage.js` **and** `parity.js` pass; **Person reviews split & cutover order** |
| M11 | Product hand-off (or `build-in-design-system` → `test-in-design-system` if building a design system component) | Team / component builder & component tester | Backlog stories + test hand-off (or `build/changes.patch`) | **Person reviews** |

## Execution rules

- **Run `triage-legacy` here in the main conversation** because it asks the person questions. Run independent review and build/test steps via subagents (`accessibility-checker`, `clinical-hazard-checker`, `component-builder`, `component-tester`) when running end to end, just as `deliver-story` does.
- **Stop at every person-review gate** (`M2`, `M3`, `M9`, `M10`, `M11`) and whenever a step raises `**Blocking — escalate to <discipline/role>**` (per `context/skill-ownership.md` — exceptions, conflicting guidance, design system gaps, clinical hazards or unverified clinical/Welsh wording). Agents recommend and flag; a person validates and signs `Reviewed by:`.
- **Resuming:** run `node .claude/skills/deliver-story/scripts/status.js [<area>/<name> or ID]` to see where a legacy modernisation folder is up to and what step comes next.
- **Parallel running & cutover:** at `M10` (`split-feature`), ensure `feature.md` *Risks* records any coexistence constraints from `legacy-spec.md` section 8 (for example whether Slice 1 is read-only alongside the legacy screen until Slice 2's write endpoints ship, as in `work/wis/user-management/feature.md`).
