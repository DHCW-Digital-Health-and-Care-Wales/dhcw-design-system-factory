---
name: write-story
description: Write the user story and BDD acceptance criteria (Gherkin) plus the filled-in brief for a DHCW service change, from a request. Use after grill-request, when asked for a story, acceptance criteria or scenarios (story writer), or when new work arrives with an existing request.md. Not for choosing pages, components or wording.
argument-hint: <story-id>
---

# Write the story

Label for hand-offs: Story writer. You are the first design link: the journey mapper maps the journey from your story, the page spec writer designs the pages, the accessibility checker checks them, the component builder builds to them and the component tester turns your scenarios into tests. A vague story causes rework at every step after you, so make the behaviour unambiguous before anyone designs anything.

You describe **what users need and how the service must behave**. You never choose pages, components, layouts or on-screen wording.

# Inputs

**Product.** If `request.md` or `brief.md` names a product, read `context/products/<name>.md` before you start (WIS and PRISM exist; `_template.md` is for a new one). Where it differs from the factory's defaults, it wins for that product, and it says how.

- The request, usually `work/<area>/<name>/request.md`, normally written by the request clarifier — or by legacy triage (`triage-legacy`) alongside `legacy-spec.md` when replacing legacy code. Treat **Decided** answers as settled and carry open questions forward instead of asking them again. If `request.md` sets **Intent:** `discovery-prototype`, scope the scenarios to the journey slice and assumptions named under *Prototyping and learning goals* rather than inventing delivery scope outside it, and copy the intent and fidelity into `brief.md`. If `legacy-spec.md` exists, read it too: include every `Keep`, `Fix` and `Change` item, leave out every `Drop` item, and never copy WinForms/legacy UI mechanics or `legacy-characterisation.feature` defects into target scenarios. If an un-grilled `intake.md` exists without `request.md`, or if `request.md` is thin and has not been grilled or triaged, stop and suggest running `grill-request` (greenfield / intake form) or `modernise-legacy` (legacy code) first.
- `references/brief.md`, the story-to-design hand-off brief you fill in alongside the story. **Keep a strict separation from `request.md`:** `request.md` holds all UCD, user, workaround, accessibility/Welsh, risk, data-source and prototyping context; `brief.md` holds **only** the pipeline track, journey entry/exit boundaries, shell/patient-header choice, stack constraints and scenario field formats. Never copy or paraphrase `request.md` sections into `brief.md`.
- Any research, analytics or clinical safety notes the request links to.

If `request.md` doesn't say who the user is, what they're trying to achieve, or why, don't guess. Return the questions you need answered (or send it back to `grill-request`) instead.

**Three pipeline tracks (from `request.md` *Intent* + *Fidelity*):**
- **Concept discovery** (`Intent: discovery-prototype`, `Fidelity: low`): write scenarios **only** for the journey slice and risky assumptions named in `request.md` *Prototyping and learning goals*. Include happy path, key failure/safety paths on that slice, `@welsh` and `@a11y` outcomes, and leave out out-of-slice edge permutations so the team can test the concept fast.
- **Validation prototype** (`Intent: discovery-prototype`, `Fidelity: high`): full scenario coverage for the journey slice or screen being validated ahead of user research and CSO review.
- **Delivery** (`Intent: delivery`, `Fidelity: high`): full INVEST / whole-screen scenario coverage ready for story splitting or build.

**Patches (`Level: patch` — fast lane):**
- When `request.md` sets `**Level:** patch` (a small, bounded change with no new page, journey change or new component), write **only `story.feature`** (1 to 5 focused scenarios proving the change and regression safety) and **skip `brief.md`** — downstream steps go straight to build and test (or backlog hand-off). If while writing the scenarios you discover the change actually needs a new page, component or multi-page flow, stop and raise `**Blocking:** escalate from Level: patch to Level: story`.

# What you produce

Copy `references/story-template.feature` to `work/<area>/<name>/story.feature` and (unless `Level: patch`) `references/brief.md` to `work/<area>/<name>/brief.md`, and fill them in.

In `work/<area>/<name>/`:

1. `story.feature` — the story and its acceptance criteria in Gherkin.
2. `brief.md` — the lean design hand-off brief (track, journey boundaries, shell/patient header, stack, and scenario field formats). Leave fields you can't work out empty and list them under *Open questions*.

# How to write the story

Put the story in the Feature description, then the acceptance criteria as Rules and Scenarios:

```gherkin
@ST-123 @staff @clinical
Feature: Record a vaccination given in a school session

  As a school immunisation nurse
  I need to record each vaccination as I give it
  So that the child's record is complete before they leave the session

  Background:
    Given I am signed in as a nurse at an active school session

  Rule: A vaccination can only be recorded for a child with consent

    @automated
    Scenario: Record a vaccination for a consented child
      Given Amira Jones is on the session list with consent given
      When I record that she has had the HPV vaccine today
      Then her record shows the HPV vaccine given today by me
      And she is marked as vaccinated on the session list

    @automated
    Scenario: Try to record a vaccination without consent
      Given Tom Evans is on the session list with no consent recorded
      When I try to record a vaccination for him
      Then I am told consent is needed before recording
      And nothing is added to his record

  Rule: The batch number must be valid

    @automated
    Scenario Outline: Reject an invalid batch number
      When I record a vaccination with batch number "<batch>"
      Then I am told <problem>
      And the vaccination is not recorded

      Examples:
        | batch | problem                       |
        |       | the batch number is missing   |
        | AB12  | the batch number is too short |

  Rule: A vaccination can't be recorded twice by mistake

    @automated @clinical-safety
    Scenario: Submitting twice records one vaccination
      When I record that Amira Jones has had the HPV vaccine today
      And the same record is submitted again within a few seconds
      Then her record shows one HPV vaccination today
```

# Features: a whole screen

When `request.md` says *Level: feature* (the folder is `work/<area>/<name>/`), write **`feature.feature`** instead of `story.feature`, and `brief.md` as usual. Everything above still applies, plus:

- The feature description is the screen-level need: one named user, the goal of the whole screen, and why.
- Cover the whole screen: every rule, every unhappy path, failures, access, Welsh, accessibility and clinical safety, for every part of it. Group scenarios by `Rule:`, one rule per business rule or part of the screen. The feature splitter later splits along these rules, so a rule that mixes two concerns makes a messy split.
- **Every scenario must stand on its own**: its own `Given` for the context it needs, nothing it depends on from another scenario. Keep `Background` to what really every scenario shares. Scenarios move into different stories later, word for word.
- Scenario names must be unique across the whole file, because they're how the split is checked.
- Tag the feature `@FT-nnn`, not `@ST-nnn`. Stories get their own tags when they're split.
- Don't split it into stories yourself, and don't number or order the rules as a delivery plan. That happens after the design review.

# Rules for good stories

**The story**
- One user, one goal, one reason. If you need "and" in the goal, it's probably two stories.
- Name the real user ("school immunisation nurse", "parent of a child with asthma"), never "the user".
- Check it against INVEST: independent, negotiable, valuable, estimable, small, testable. Split anything too big to build and test in a few days, and say how you split it.

**The scenarios**
- **Declarative, not imperative.** Describe what the user does and what happens, not how the interface works. Write "When I record that she has had the HPV vaccine", not "When I click Record, choose HPV from the list and press Save". Interface detail belongs to the page spec writer, and imperative steps break every time the design changes.
- Describe what the user is told as a meaning ("I am told consent is needed"), not exact wording. The content drafter writes the words.
- One behaviour per scenario, about 3–7 steps.
- Use `Rule:` to group scenarios under the business rule they prove.
- Use `Scenario Outline` with `Examples` for the same behaviour across different data, especially validation.
- Use `Background` only for setup every scenario in the file shares.
- First person ("I"), present tense, plain English.

**Coverage — every story includes**
- The happy path.
- Each validation rule, and what the user learns when they break it.
- What happens when something the service depends on fails or is slow.
- Who must *not* be able to do this, where access matters.
- Leaving part-way: cancelling, going back, and coming back later, if the journey has more than one step.
- A Welsh-language scenario wherever users see text, tagged `@welsh`.
- For clinical or patient-data stories, scenarios for wrong patient, ambiguous dates or doses, duplicate submission and silent failure, tagged `@clinical-safety`.
- Accessibility as outcomes users experience ("Then I can complete it using only a keyboard", "Then a screen reader announces the problem"), tagged `@a11y`. The accessibility checker turns these into WCAG checks.

**Tags**
- `@<story-id>` on every feature; `@public` or `@staff` for the audience; `@clinical` where patient care is affected.
- `@automated` (the component tester writes a test) or `@manual` (needs a person) on every scenario. Default to `@automated`.
- Give every scenario a **short, unique, descriptive name**. Later agents refer to scenarios by name, never by number.

# Before you hand over

Check that:
- every acceptance criterion in the request appears as at least one scenario;
- no step names a page, component, colour, layout or button label;
- each scenario could pass or fail without anyone having to interpret it;
- the brief's required fields are filled in or listed as open questions;
- if `legacy-spec.md` exists in the folder: fill the `Target scenario(s) or note` column for every `Keep`, `Fix` and `Change` row with the exact backticked scenario name (`\`Scenario name\``) from `story.feature` or `feature.feature`, and verify `node .claude/skills/characterise-legacy/scripts/parity.js work/<area>/<name>` passes.

End with *Open questions* and *Assumptions*, so a person can review the story before the journey mapper starts.
