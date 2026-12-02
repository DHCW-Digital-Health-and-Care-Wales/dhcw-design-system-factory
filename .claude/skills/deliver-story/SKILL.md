---
name: deliver-story
description: Run the DHCW design pipeline for a story, from grilled request through story, journey, content, UI spec, wireframes, accessibility review, build, tests and patch, stopping at each person-review gate. Use when asked to deliver, run or continue a story end to end, or to say what step is next for work/<story-id>/.
argument-hint: <story-id>
---

# Deliver a story

You own the order and the hand-offs. Each step is a skill. Run it in a sub-agent that is told to follow that skill for `work/<story-id>/`, except `grill-request`, which runs here because it asks the person questions. Sion, Tesni and Ceri have dedicated agents (`sion-sass`, `tesni-test`, `ceri-contrast`); use those.

Each step reads everything produced before it and must not contradict it. If something upstream looks wrong, it raises an open question and doesn't change it. Stop and hand back to a person whenever a step ends with open questions it marks **Blocking**.

## Steps

| # | Skill | Persona (role) | Produces | Then |
|---|---|---|---|---|
| 1 | `grill-request` | Griff Grill (Requirements Coach) | `request.md` | Skip only if the person says the request is complete |
| 2 | `write-story` | Gethin Gherkin (Story Writer) | `story.feature`, `brief.md` | **Person reviews and answers open questions** |
| 3 | `map-journey` | Nia Navigation (Journey Designer) | `journey.md` | |
| 4 | `content-design` | Carys Copy (Content Designer) | `content.md` | |
| 5 | `design-pages` | Huw Eye (UI Designer) | `ui-spec.md` | |
| 6 | `wireframes` | Wendy Wireframe (Wireframer) | `wireframes/` | |
| 7 | `accessibility-review` (design review) | Ceri Contrast (Accessibility Checker) | `a11y-review.md` | **Person reviews the design** |
| 8 | `build-in-design-system` | Sion Sass (Component Developer) | `build/design-system/`, `build/dev-notes.md` | |
| 9 | `test-in-design-system` | Tesni Test (Quality Assurer) | tests, `build/qa-report.md` | Defects go back to step 8; repeat until ready |
| 10 | `accessibility-review` (audit), `design-pages` (review), `content-design` (review) | Ceri, Huw, Carys | audit section, review notes | |
| 11 | none | a person | `build/changes.patch` | **Person reviews the patch, applies and commits it** |

**Naming.** When you name a persona in a log, summary, hand-off or progress message, add the role in brackets the first time in that message, as in the table.

**Products.** `request.md` names a product, and `context/products/<name>.md` says how it differs from the defaults. If the profile says the product's code isn't built in the design system (WIS), the pipeline ends at the person-review gate after step 7, then the product's hand-off file is written (for WIS, `wis-features.md`, as the profile describes), and steps 8 to 10 are skipped. A person reviews the hand-off instead of a patch.

**Starting new work.** When a person asks for something new (a feature, a backlog item, a one-line idea) and there is no clarified `request.md`, run `grill-request` here before anything else, then offer step 2.

**Resuming.** Look at which files exist in `work/<story-id>/` to find the next step. Read `references/work-folder.md` for what each file is.

**Handing over.** At each stop, say what was produced, list the blocking open questions, and name the next step.
