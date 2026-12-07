# Escalate design system gaps instead of inventing UI

**Status:** Proposed
**Updated:** 2026-12-07
**Deciders:** DHCW service factory team, from review feedback by Emma and Chae

## Summary

When a service needed something the DHCW design system did not yet have, skills logged a passive row under `## Gaps` in `ui-spec.md` (or fell back to NHS.UK patterns), leaving wireframes to improvise around missing components and never redirecting teams to a contribution route. From now on, outside `work/design-system/<name>/`, agents never invent markup, styles or repurposed components to fill a gap: they render a visible `.wf-gap` placeholder (`kit.gap(...)`) redirecting reviewers to the Contribution route (`context/contribution-route.md`), raise `**Blocking — escalate to DHCW design system team**`, and provide `raise-ds-request.js` (with `ds-gap-request.md`) to open `work/design-system/<gap-name>/request.md` and feed the beta roadmap via `design.system@wales.nhs.uk`.

## Drivers

- **Feedback.** Emma noted that where there is a gap in the design system, AI must not attempt to make something up to fill it — it should trigger the request process for a new component, style or pattern instead.
- **Improvised UI looks official in wireframes.** Because wireframes use real `nhsw.css` styling, any invented layout, custom class or repurposed component (such as turning `nhswTimeout` into an unsaved-changes dialog) can be mistaken by stakeholders for an approved DHCW component.
- **Passive gap tables went nowhere.** Recording a table at the bottom of `ui-spec.md` left gaps buried inside a product folder (`work/wis/user-management/ui-spec.md`), with nothing reaching `work/design-system/` or `design.system@wales.nhs.uk`.

## Options

### Option 1: Log gaps passively and approximate with NHS.UK or custom markup

Keep logging gaps at the bottom of `ui-spec.md` while letting wireframes approximate missing components from NHS.UK/GOV.UK or custom HTML.

### Option 2: Halt the entire service story whenever any gap appears

Refuse to write `ui-spec.md` or `wireframes/` for any page in the story until the DHCW design system releases a new version covering the gap.

### Option 3: Never invent UI; render `.wf-gap`, block on a human choice, and scaffold a design system request

Allow composing *existing* DHCW components within their published rules (logging unpublished page patterns), but forbid inventing components, variants, tokens or repurposed behaviours in service folders. Render `.wf-gap` in wireframes, raise a **Blocking** question asking a person to redesign with existing components, descope, or raise a design system request, and provide `raise-ds-request.js` + `ds-gap-request.md` to scaffold `work/design-system/<gap-name>/request.md`.

## Options analysis

### Option 1: Log gaps passively and approximate

- Pro: wireframes look complete on the surface.
- Con: violates Emma's feedback directly; AI-invented patterns get reviewed and copied into products without design system governance, accessibility testing or bilingual parameterisation.

### Option 2: Halt the entire service story

- Pro: zero risk of unapproved UI.
- Con: blocks teams from testing the rest of a multi-page journey or deciding whether a simpler existing component (`nhswRadios`, `nhswTable`) would actually solve the problem without a new component.

### Option 3: Render `.wf-gap`, block on a human choice, and scaffold a design system request

- Pro: makes gaps unmistakably visible in specs and wireframes without inventing UI.
- Pro: forces an explicit human decision — often a journey can be simplified to use existing DHCW components; when it genuinely needs a new component, style or pattern, `raise-ds-request.js` turns the service's evidence directly into `work/design-system/<gap-name>/request.md` and a ready-to-email summary for `design.system@wales.nhs.uk`.
- Pro: `status.js` flags any `ui-spec.md` gap that has neither a `Decided:` disposition nor a matching `work/design-system/<gap-name>/` request.
- Con: wireframes with unresolved gaps show a dashed `.wf-gap` callout box instead of a polished mock-up of the missing control. That honesty is intended.

## Recommendation

**Option 3: never invent UI; render `.wf-gap`, block on a human choice, and scaffold a design system request.**

### Consequences

- Pro: new component, style and pattern requests reach the DHCW design system team backed by real service context, user needs and evidence rather than ad-hoc one-offs.
- Pro: proposed markup for a new component is only designed and built inside `work/design-system/<name>/`, where it goes through the full design system review, accessibility and test pipeline.
- Con: existing product specs in `work/` with undecided rows in `## Gaps` will show a warning in `status.js` until a person records `Decided:` or raises `work/design-system/<gap-name>/request.md`.

### Confirmation

- `AGENTS.md`, `context/dhcw-design-system.md`, `map-journey`, `design-pages` and `wireframes` forbid inventing components, styles or repurposed patterns in service folders.
- `.claude/skills/design-pages/references/ds-gap-request.md` holds the request template, and `node .claude/skills/design-pages/scripts/raise-ds-request.js` scaffolds `work/design-system/<gap-name>/request.md`.
- `node .claude/skills/deliver-story/scripts/status.js` warns when `ui-spec.md` contains unresolved design system gaps.

## More information

- Feedback: "Questions pulled from AI itself", from Emma.
- Related: [ADR 0003](0003-ground-requests-in-ucd-with-prompt-or-form-intake.md), UCD-grounded request intake, from the same feedback section.
