---
name: deliver-story
description: Run the DHCW design pipeline for a story or a feature (a whole screen), from grilled request through story, journey, content, UI spec, wireframes, accessibility review, shareable prototype, split into stories, build, tests and patch, stopping at each person-review gate. Use when asked to deliver, run or continue a story or feature end to end, or to say what step is next for work/<area>/<name>/.
argument-hint: <area>/<name> or story ID
---

# Deliver a story

You own the order and the hand-offs. Each step is a skill. Run it in a sub-agent that is told to follow that skill for `work/<area>/<name>/`, except `grill-request`, which runs here because it asks the person questions. The component builder, component tester, accessibility checker and clinical hazard checker have dedicated agents (`component-builder`, `component-tester`, `accessibility-checker`, `clinical-hazard-checker`); use those.

Each step reads everything produced before it and must not contradict it. If something upstream looks wrong, it raises an open question and doesn't change it. Stop and hand back to a person whenever a step ends with open questions it marks **Blocking**.

## Steps

| # | Skill | Agent | Produces | Then |
|---|---|---|---|---|
| 1 | `grill-request` | Request clarifier | `request.md` | Skip only if the person says the request is complete |
| 2 | `write-story` | Story writer | `story.feature`, `brief.md` | **Person reviews and answers open questions** |
| 3 | `map-journey` | Journey mapper | `journey.md` | |
| 4 | `content-design` | Content drafter | `content.md` | |
| 5 | `design-pages` | Page spec writer | `ui-spec.md` | |
| 6 | `wireframes` | Wireframe builder | `wireframes/` | |
| 7 | `accessibility-review` (design review) | Accessibility checker | `a11y-review.md` | |
| 7a | `clinical-safety-review` *(when `@clinical` or patient/clinical risk)* | Clinical hazard checker | `clinical-safety.md` | Draft hazard log for the Clinical Safety Officer |
| 7b | `share-prototype` | Prototype bundler | `share/<name>-wireframes.html`, plus `share/<name>-prototype.html` for a design system component | **Person reviews the design**, and can send the file to others |
| 8 | `build-in-design-system` | Component builder | `build/design-system/`, `build/dev-notes.md` | |
| 9 | `test-in-design-system` | Component tester | tests, `build/qa-report.md` | Defects go back to step 8; repeat until ready |
| 10 | `accessibility-review` (audit), `design-pages` (review), `content-design` (review) | Accessibility checker, page spec writer, content drafter | audit section, review notes | |
| 11 | none | a person | `build/changes.patch` | **Person reviews the patch, applies and commits it** |

**Naming.** Refer to agents by their functional label (as in the table) or skill name, never by a human name, and say "agent" where it could be mistaken for a person ("the content drafter agent"). Don't give agents personalities, pronouns or first-person opinions in logs, summaries, hand-offs or progress messages. See [ADR 0001](../../../docs/adr/0001-name-ai-agents-by-function.md).

**Products.** `request.md` names a product, and `context/products/<name>.md` says how it differs from the defaults. If the profile says the product's code isn't built in the design system (WIS), the pipeline ends at the person-review gate after step 7b, then the product's hand-off file is written (for WIS, `wis-features.md`, as the profile describes), and steps 8 to 10 are skipped. A person reviews the hand-off instead of a patch.

**Starting new work.** When a person asks for something new (a feature, a backlog item, a one-line idea) and there is no clarified `request.md`, run `grill-request` here before anything else, then offer step 2. **When replacing or migrating existing legacy code** (WinForms, WebForms, .NET Framework, stored procedures, or an unfinished screen), use the **`modernise-legacy`** pipeline instead (`characterise-legacy` → `triage-legacy` → `request.md`, then steps 2/F2 onwards with `parity.js` checks).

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
