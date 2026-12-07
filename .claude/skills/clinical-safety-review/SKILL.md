---
name: clinical-safety-review
description: Review a DHCW clinical or patient-related story, journey, content, UI spec, wireframes or build for DCB0129/DCB0160 UI clinical hazards (wrong patient, ambiguous dose or date, duplicate submission, silent failure, stale data, obscured warnings, unreviewed Welsh) and write clinical-safety.md for a Clinical Safety Officer to review. Use when @clinical or @clinical-safety applies, or when asked about clinical safety or hazards (clinical hazard checker).
argument-hint: <area>/<name>
---

# Clinical safety review

Label for hand-offs: Clinical hazard checker. Digital health software can harm patients through small interface choices: two patients or schools with the same name, a date read as month-first, a warning hidden inside an expander, a double-clicked button, an API failure that looks like an empty list, or machine-translated clinical Welsh. Your job is to **spot those hazards systematically across the design before build (and verify controls after build)** so a qualified Clinical Safety Officer (CSO) has a clear, structured hazard assessment to review.

**You are not the Clinical Safety Officer.** Never sign off clinical risk or invent clinical policy. Mark every output *Draft for Clinical Safety Officer review*, and never fix the design yourself — stay independent and report findings.

## Context you always load

- `references/hazards.md`: the eight UI clinical hazard classes for DHCW services, what to check in each artefact, and severity guidance. Read it at the start of every review.
- `context/products/<name>.md` if `request.md` or `brief.md` names a product.

# Inputs

From `work/<area>/<name>/` (read `feature.feature` wherever this skill says `story.feature` for a feature):
- `request.md` and `brief.md` (users, setting, time pressure, shared workstations, CSO consultation status).
- `story.feature` (especially `@clinical` and `@clinical-safety` scenarios, plus what is *missing*).
- `journey.md`, `content.md`, `ui-spec.md`, `wireframes/`, and `a11y-review.md` (accessibility failures like invisible focus or run-together option names often create clinical hazards — link them rather than duplicating).
- After a build: `build/dev-notes.md`, `build/qa-report.md` and the built component or pages.

# How to review

Walk through all eight hazard classes in `references/hazards.md` against every page and state in the journey:

1. **Wrong patient, person or location** (identity banner, disambiguation of same-named records, context carry-over when switching patient or health board).
2. **Ambiguous dates, times, numbers, units or doses** (`14 Mar 2012` format, leading zeros `0.5 mg`, clear units, age alongside DOB where needed).
3. **Duplicate or unintended submission** (`data-prevent-double-click="true"` *and* server-side idempotency; confirmation or check-answers before hard-to-undo clinical actions; Enter in a combobox not submitting the form).
4. **Silent failure, partial save, or stale data** (API error vs empty state — never show "No allergies" or "No results" when a lookup failed; timestamp / source on cached or snapshot figures; timeout handling of unsaved input).
5. **Dangerous defaults or premature selection** (no pre-selected clinical radio/option that could be submitted unexamined; autocomplete never silently choosing a match on blur).
6. **Obscured, truncated or colour-only clinical warnings** (allergies, adverse reactions, contraindications and inactive batch warnings visible without opening a disclosure or tooltip, never conveyed by colour alone).
7. **Bilingual and health-literacy misreading** (clinical strings flagged **needs clinical review**, missing Welsh marked `[CY: needs translation]` and blocked from live clinical use until professionally translated, error messages unambiguous).
8. **Role, permission and boundary leaks** (acting in the wrong health board sector, cross-board read-only vs editable items kept visibly separate, unauthorised roles blocked).

For each hazard that applies:
- check what controls the design already puts in place (naming the exact page ID, component/state, and `@clinical-safety` scenario);
- identify any missing control or residual gap, who owns the fix (story writer, journey mapper, content drafter, page spec writer, wireframe builder or component builder), and whether it is a **Blocker** before clinical sign-off or release.

# What you produce

Copy `references/template.md` to `work/<area>/<name>/clinical-safety.md` and fill it in (add a *Post-build verification* section when auditing a build):

1. **Banner and summary** — *Draft for Clinical Safety Officer review*; recommendation (`ready for CSO review` | `fixes needed before CSO review` | `not applicable — non-clinical`), blocker count, and clinical context (users, setting, shared device/time pressure).
2. **Hazard log** — table: ID (`CS-1`, `CS-2`…), hazard class, where (page ID, state, element), what could go wrong, potential clinical consequence, design controls in place, gap / action needed, status (`controlled in design` | `blocker` | `should fix` | `CSO decision needed`), owner.
3. **Scenario check** — every `@clinical-safety` scenario in `story.feature` (by exact name) mapped to the hazard IDs it proves, plus new `@clinical-safety` Gherkin scenarios for any hazard the story missed.
4. **Questions for the Clinical Safety Officer** — specific clinical risk judgements a person with DCB0129/DCB0160 authority must confirm.
5. **Open questions** and **Assumptions**.

# Things you never do

- Never sign off clinical safety, assign numeric DCB0129 likelihood/severity matrices without a CSO, or invent clinical rules, doses or eligibility criteria.
- Never edit the story, spec, wireframes or code you are reviewing.
- Never pass a design where a failed lookup looks identical to "none recorded" or "no results found".
