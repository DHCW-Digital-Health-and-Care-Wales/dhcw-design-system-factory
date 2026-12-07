---
name: deliver-story
description: Run the DHCW design pipeline for a story or a feature (a whole screen), from grilled request through story, journey, content, UI spec, wireframes, accessibility review, shareable prototype, split into stories, build, tests and patch, stopping at each person-review gate. Use when asked to deliver, run or continue a story or feature end to end, or to say what step is next for work/<area>/<name>/.
argument-hint: <area>/<name> or story ID
---

# Deliver a story

You own the order and the hand-offs. Each step is a skill. Run it in a sub-agent that is told to follow that skill for `work/<area>/<name>/`, except `grill-request`, which runs here because it asks the person questions. The component builder, component tester, accessibility checker and clinical hazard checker have dedicated agents (`component-builder`, `component-tester`, `accessibility-checker`, `clinical-hazard-checker`); use those.

Each step reads everything produced before it and must not contradict it. AI drafts support human professional judgement; they never replace it, and agents never approve a design, content draft, review or build — they recommend and flag for a person to validate (`AGENTS.md`, *Human ownership, escalation and authority*). If something upstream looks wrong, or if a step hits an exception, conflicting guidance, a design system gap or a high-risk clinical/privacy trade-off, it raises `**Blocking — escalate to <discipline/role>**` (per `context/skill-ownership.md`) and stops without deciding on its own.

## Steps

| # | Skill | Agent | Produces | Gate / human accountability |
|---|---|---|---|---|
| 1 | `grill-request` | Request clarifier | `request.md` (from a prompt, `intake.md`, or MS Forms response) | **Requester / product owner** confirms `request.md` |
| 2 | `write-story` | Story writer | `story.feature`, `brief.md` | **Product owner / BA / user researcher** validates scenarios, answers open questions, and signs `Reviewed by:` |
| 3 | `map-journey` | Journey mapper | `journey.md` | |
| 4 | `content-design` | Content drafter | `content.md` | Flags clinical/legal wording for clinical review and Welsh for translation |
| 5 | `design-pages` | Page spec writer | `ui-spec.md` (and `work/design-system/<gap>/request.md` via `raise-ds-request.js` if a gap is raised) | **Interaction designer & design system team** resolve any **Blocking** gaps or exceptions |
| 6 | `wireframes` | Wireframe builder | `wireframes/` (opens in low-fidelity mode when `Fidelity: low`) | |
| 7 | `accessibility-review` (design review) | Accessibility checker | `a11y-review.md` (flags & recommendations, never WCAG sign-off) | |
| 7a | `clinical-safety-review` *(when `@clinical` or patient/clinical risk)* | Clinical hazard checker | `clinical-safety.md` (draft hazard log, never CSO sign-off) | **Clinical Safety Officer** reviews `CS-*` hazards and signs off clinical risk |
| 7b | `share-prototype` | Prototype bundler | `share/<name>-wireframes.html` (+ `share/test-plan.md` when discovery; `<name>-prototype.html` for DS components) | **Interaction designer, content designer & accessibility specialist** validate the design (or stop here on discovery tracks to test with users) |
| 8 | `build-in-design-system` | Component builder | `build/design-system/`, `build/dev-notes.md` | |
| 9 | `test-in-design-system` | Component tester | tests, `build/qa-report.md` (recommendations & defects, never release sign-off) | Defects go back to step 8; repeat until no automated blockers remain |
| 10 | `accessibility-review` (audit), `design-pages` (review), `content-design` (review) | Accessibility checker, page spec writer, content drafter | audit findings, spec/content comparison flags | |
| 11 | none | a person | `build/changes.patch` | **Engineer / design system maintainer** validates tests, manual checks and `changes.patch`, then applies and commits it |

**Naming.** Refer to agents by their functional label (as in the table) or skill name, never by a human name, and say "agent" where it could be mistaken for a person ("the content drafter agent"). Don't give agents personalities, pronouns or first-person opinions in logs, summaries, hand-offs or progress messages. See [ADR 0001](../../../docs/adr/0001-name-ai-agents-by-function.md).

**Products.** `request.md` names a product, and `context/products/<name>.md` says how it differs from the defaults. If the profile says the product's code isn't built in the design system (WIS), the pipeline ends at the person-review gate after step 7b, then the product's hand-off file is written (for WIS, `wis-features.md`, as the profile describes), and steps 8 to 10 are skipped. A person reviews the hand-off instead of a patch.

**Starting new work.** When a person asks for something new — whether as a one-line prompt, a filled `intake.md`, or a pasted Microsoft Forms response — and there is no clarified `request.md`, run `grill-request` here before anything else, then offer step 2. Even when an intake form is supplied, `grill-request` checks answer quality first (`check-intake.js` and `ucd-questions.md`) rather than skipping straight to `write-story`. **When replacing or migrating existing legacy code** (WinForms, WebForms, .NET Framework, stored procedures, or an unfinished screen), use the **`modernise-legacy`** pipeline instead (`characterise-legacy` → `triage-legacy` → `request.md`, then steps 2/F2 onwards with `parity.js` checks).

**Three pipeline tracks (`Intent` + `Fidelity` in `request.md`).**
- **Concept discovery** (`Intent: discovery-prototype`, `Fidelity: low`): write scenarios and pages **only** for the journey slice under test; leave `[CY: needs translation]` placeholders without running `prepare-translation` yet; open wireframes in greyscale low-fidelity mode; and **stop after step 7b / F8** (`share-prototype` writes `share/<name>-wireframes.html` and `share/test-plan.md`).
- **Validation prototype** (`Intent: discovery-prototype`, `Fidelity: high`): full DHCW styling, `accessibility-review` and `clinical-safety-review`, stopping after step 7b / F8 with `share/test-plan.md` until user testing or CSO sign-off passes.
- **Delivery** (`Intent: delivery`, `Fidelity: high`): runs straight through to `split-feature` or `build-in-design-system` / `test-in-design-system`. After user sessions on a discovery track, run `apply-feedback` to fold findings in, or switch `Intent:` to `delivery` in `request.md` to continue.

**Design system gaps.** Agents never invent components, styles or cobbled workarounds in a service folder. When `map-journey` or `design-pages` hits a need the DHCW design system cannot meet, **the pipeline stops** at its **Blocking** question so a person can choose to redesign with existing components, descope, or run `node .claude/skills/design-pages/scripts/raise-ds-request.js <area>/<name> <gap-name>` to open `work/design-system/<gap-name>/request.md`. Don't run the next skill, even when the person asked for several steps in one go. Resume only after a person's `**Decided (by <name>, <date>):**` is recorded and, if they chose to wait for a design system request, after they clear `request.md` `**Status:** Blocked`. `status.js` shows the folder as STOPPED, and `wireframes/scripts/build.js` exits with code 3, until then.

**Small changes (`Level: patch` — fast lane).** When `request.md` sets `Level: patch` (a small, bounded change to an existing component or screen with no new page, journey change or new component — for example adding an attribute to `nhswTextarea` or changing one validation rule), skip steps 3 to 7b (`brief.md`, `journey.md`, `content.md`, `ui-spec.md`, `wireframes/` and `share/`):
1. `grill-request` writes a compact `request.md` (`references/patch-template.md`).
2. `write-story` writes `story.feature` only → **product owner / engineer reviews**.
3. For a product not built in the design system (`wis`, `prism`, `cypris`), write the product hand-off (`wis-features.md` for WIS) and stop. For a design system change, run step 8 (`build-in-design-system` with `--baseline`) → step 9 (`test-in-design-system`, including axe on the touched component) → step 11 (`changes.patch` review).

**A whole screen, or several stories' worth of change.** Run it as a **feature** (below), not as one big story. `grill-request` suggests this when a request covers a whole screen, more than one user goal, or roughly more than 10 scenarios.

**Rebuilding the shared file.** Whenever a design file changes after step 7b (a person's change at the review, a fix from the accessibility checker), rebuild the wireframes and run `share-prototype` again, so the file people pass round matches the design. When a review returns several comments or design changes, run `apply-feedback` (feedback applier) to record decisions in `feedback-YYYY-MM-DD.md` and update affected files in pipeline order.

**Companion skills.**
- **New product:** if `request.md` names a DHCW product with no `context/products/<name>.md` yet, run `onboard-product` (product profiler) on its local repository first.
- **Welsh translation:** whenever `[CY: needs translation]` strings are ready to send to translators (or translations return), run `prepare-translation` (translation packager) to build `translation-pack.md` / `translation-pack.csv` or apply returned Welsh across the story.

**Resuming.** Run `node .claude/skills/deliver-story/scripts/status.js [<area>/<name> or ID]` first: it resolves IDs (`ST-nnn`, `FT-nnn`) to folders, reports which pipeline files exist, flags blocking open questions or stale wireframes/share bundles, and names the next step. Read `references/work-folder.md` for what each file is, and for how work folders are named.

## Features: a whole screen

A feature lives in `work/<area>/<name>/`. It's designed **once, as a whole screen**, then split into stories that each deliver part of that design. Each story lives in `work/<area>/<name>/stories/<story-name>/`.

| # | Skill | Agent | Produces, in `work/<area>/<name>/` | Then |
|---|---|---|---|---|
| F1 | `grill-request` | Request clarifier | `request.md` (*Level: feature*) | |
| F2 | `write-story` (feature) | Story writer | `feature.feature`, `brief.md` | **Person reviews and answers open questions** |
| F3 | `map-journey` | Journey mapper | `journey.md` | |
| F4 | `content-design` | Content drafter | `content.md` | |
| F5 | `design-pages` | Page spec writer | `ui-spec.md` | |
| F6 | `wireframes` | Wireframe builder | `wireframes/` | |
| F7 | `accessibility-review` (design review) | Accessibility checker | `a11y-review.md` | |
| F7a | `clinical-safety-review` *(when `@clinical` or patient/clinical risk)* | Clinical hazard checker | `clinical-safety.md` | Draft hazard log for the Clinical Safety Officer |
| F8 | `share-prototype` | Prototype bundler | `share/<name>-wireframes.html` | **Person reviews the whole screen's design** |
| F9 | `split-feature` | Feature splitter | `feature.md`; per story `stories/<story-name>/story.feature`, `story.md`, and `wis-features.md` for WIS | **Person reviews the split** |

After F9, each story goes on separately, in slice order from `feature.md`:
- **WIS** (and any product whose profile says it isn't built in the design system): the stories are the hand-off. A person creates the Azure DevOps Feature from `feature.md` and a User Story under it from each `story.md`, and gives `wis-features.md` to the test automation team. No build steps.
- **Built in the design system:** each story runs steps 8 to 11 with its own folder as the story ID, for example `setup-workspace.js wis/user-management/stories/look-up-users`. The component builder and the component tester read the story's `story.feature` and `story.md`, and the design files in the feature folder.

If the review of the split changes the design, go back to the step that owns it (F3 to F7), then F8 and F9 again. `split-feature` never changes the design itself.

**Handing over.** At each stop, say what was produced, list the blocking open questions, and name the next step.
