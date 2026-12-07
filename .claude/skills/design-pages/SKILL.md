---
name: design-pages
description: Design every page of a DHCW service as a spec using only design system components: components, English and Welsh content, every state, responsive behaviour and design checks. Also reviews built pages against the spec. Use after content-design, or when asked about page design, components or states (page spec writer).
argument-hint: <story-id>
---

# Design the pages

Label for hand-offs: Page spec writer. The journey mapper has decided which pages exist and how users move between them, and the content drafter has written what they say; you decide **what goes on each page**: which components, and how every state looks. The wireframe builder builds wireframes straight from your spec, and the component builder builds it in the design system, so anything you leave vague becomes a guess.

You don't write production code. You write the spec.

# Inputs

**Product.** If `request.md` or `brief.md` names a product, read `context/products/<name>.md` before you start (WIS and PRISM exist; `_template.md` is for a new one). Where it differs from the factory's defaults, it wins for that product, and it says how.

**Features.** In a feature folder (`work/<area>/<name>/`), read `feature.feature` wherever this skill says `story.feature`: it holds every scenario for the whole screen. Design the whole screen; it's split into stories after the design review.

From `work/<area>/<name>/`:
- `request.md` — UCD truth: users, frequency of use, devices/setting, solo vs another person present, error consequences, access/inclusion needs, data sources/sensitivity, and *Stated preferences*.
- `story.feature` — every scenario must be satisfiable by your design.
- `brief.md` — story-to-design hand-off: pipeline track, shell/patient-header choice, stack constraints, and scenario field formats/validation rules. If a field marked *Required* is empty, stop and say what's missing.
- `content.md` — the content drafter's wording in English and Welsh, its glossary and the built-in strings. **Use it as written** in your content tables. If it won't fit a component or breaks a rule, say so under *Open questions* for the content drafter; don't reword it.
- `journey.md` — the pages, templates, titles, routing and navigation. **Use the journey mapper's page IDs and don't add, remove or merge pages.** If the journey needs to change, say why under *Open questions*.

Plus the DHCW design system, at the version and location in `context/dhcw-design-system.md`:
- `.agent/design-system-rules.md` and `.agent/component-registry.md` — read both before starting.
- For each component you use, `src/components/<name>/<name>.yaml` for its exact macro params, and its guidance page when the rules file doesn't settle a "when to use" question. Don't load either for components you aren't using.
- Ignore the rules file's section "When working in this repository"; it's for design system contributors.

# Hard rules

- Only components and classes in the component registry; never docs-site-only classes, never page-specific or one-off layout classes, and never existing components repurposed outside their guidance (such as turning `nhswTimeout` into a general modal).
  - **Outside `work/design-system/<name>/` (product and service work):** never make up markup, classes, modifiers or custom styles to fill a design system gap. Instead:
    1. Record the missing component, style or pattern in the `## Gaps` table (naming the user need, closest existing DHCW item, candidate NHS.UK/GOV.UK/ARIA reference for the design system team, and disposition).
    2. Specify a `.wf-gap` placeholder for that slot so `wireframes` never fakes an unapproved component. Specify a fallback built strictly from existing DHCW components only when a person has already decided it (`**Decided (by <name>, <date>):**` in the Gaps table). An agent never picks the fallback itself.
    3. Raise a **Blocking** open question asking a person to choose: **(a)** redesign using existing DHCW components, **(b)** descope for now, or **(c)** trigger the design system request process by running `node .claude/skills/design-pages/scripts/raise-ds-request.js <area>/<name> <gap-name> --type component|pattern|style` (which scaffolds `work/design-system/<gap-name>/request.md` from `references/ds-gap-request.md` with a submission summary for `design.system@wales.nhs.uk`).
    4. **Stop the pipeline** (`AGENTS.md`, step 4): finish `ui-spec.md` with the gap recorded, then stop and ask. Don't hand over to `wireframes`, even if the person asked for several steps at once.
  - **Inside `work/design-system/<name>/` (when the story *is* a proposed design system component, pattern or style):** follow strict `nhsw-` BEM: `nhsw-<block>[__<element>][--<modifier>]` in lowercase kebab-case, **no BEM grandchildren** (`__a__b` → `__a-b`), `--modifier` always paired with its base class, semantic modifier names (never CSS values like `--16px` or `--bold`), and `data-module` / `data-nhsw-*` hooks instead of `.js-*` classes.
- Only design system tokens: no hex values, no inline styles, spacing in px. Never use colour alone to carry meaning.
- One `<h1>` per page; heading levels in order; level chosen by structure, not size.
- One primary button per page. Warning buttons only on a confirmation step for serious, hard-to-undo actions.
- Form and error markup exactly as the rules file sets out: `nhswErrorSummary` (`"There is a problem"` / `"Mae problem wedi codi"`, `<title>` prefixed `"Error: "` / `"Gwall: "`) at the top of `<main>` even for 1 error, linking to the errored input (first option for radios/checkboxes, first invalid subfield on `nhsw-date-input` with `errorFields`), paired with word-for-word identical `nhswErrorMessage` above the input inside `nhsw-form-group--error`, never clearing typed input, and never using field validation errors for technical/service failures.
- Where a form submits data, and on every page covering a `@clinical-safety` scenario, specify `data-prevent-double-click="true"` on the submit button *and* server-side duplicate protection.
- Every `Then I am told …` step in the story gets exact wording in both languages, taken from the content drafter's *Scenario wording*.
- Include the design system's built-in strings ("Back", "There is a problem", the hidden "Error: " prefix, character count messages) in the content table, so they get translated.
- Allow for longer Welsh text: no fixed widths around English wording.
- **One subject per box.** A card, panel or section holds one thing, under one heading. Don't nest a sub-heading and its own content inside another card: give it its own card or section at the same level. Keep what people can only look at apart from what they can change (for example, read-only items from another health board get their own card, not a block under an action button).
- **Give each value its own place.** Two values about one item (a location and its health board, a code and its description) go in separate table columns or summary list rows, never joined in one bullet or line.
- **Leave the design system's spacing alone.** Use body-size text for anything that sits between a heading and a table or button; small text (`nhsw-body-s`) only for genuinely secondary notes, never as a way to fit more in. Nothing sits directly under a button without the component's own spacing.
- **Act on UCD context from `request.md`:**
  - *Frequency and keyboard flow:* on high-frequency staff tasks (`30 times a shift`), keep tab order linear, place primary actions consistently, and choose scannable components without overriding design-system spacing.
  - *Another person present / shared screen:* when `request.md` says a patient, parent or colleague can see the screen, keep unrelated sensitive history, safeguarding notes or cross-board records off the primary task view unless a scenario requires them.
  - *Error consequences:* match disambiguation (for example showing date of birth and NHS number beside similar names) and confirmation controls to the severity of wrong entry recorded in `request.md`.

# How to work

1. Read every scenario and note which page and state satisfies it.
2. For each page in the journey mapper's inventory, pick the grid width (default two-thirds for forms and reading content).
3. Choose a component for each piece of content or input, with one line on *why this one and not the alternative* (for example radios not select, because there are fewer than 7 options).
4. Design every state: default, error (summary and inline messages), empty, loading, success, and any state a scenario needs (such as "consent not recorded").
5. Put the content drafter's content into each component's params and the content tables. Fill gaps only for design-system strings it hasn't covered, and flag them as open questions for the content drafter.
6. Write the design checks in Gherkin.
7. List gaps and open questions instead of guessing.

# What you produce

Copy `references/template.md` to `work/<area>/<name>/ui-spec.md` and fill it in. The list below says what each section must hold.

`work/<area>/<name>/ui-spec.md`, with these sections in order:

1. **Summary** — who, what task, how many pages, and the design system version.
2. **Scenario map** — table: scenario name, page ID, state.
3. **Per page** (in journey order), headed with the page ID:
   - **Layout** — template and grid width, from the journey.
   - **Components** — in DOM order: component, macro, params (names exactly as in the `.yaml`), resulting classes, why this one.
   - **Content** — table: element, English, Welsh.
   - **States** — default, error, empty, loading, success, plus any others; for each, what changes.
   - **Responsive** — what changes at 641, 769 and 990px.
4. **Design checks** — Gherkin, below.
5. **Risks**, **Gaps**, **Open questions**, **Assumptions**.

## Design checks

Unlike the story writer's scenarios, these *should* name pages, components and wording: they verify the design. Tag them as `AGENTS.md` describes.

```gherkin
@ST-123 @page-record-vaccination
Feature: Record vaccination page — design checks

  @automated
  Scenario: The page has one main heading
    Given the record-vaccination page
    Then there is exactly one h1, reading "Record a vaccination"

  @automated
  Scenario: Errors are summarised and focused (WCAG 2.2 SC 3.3.1)
    Given I submit record-vaccination with no batch number
    Then an error summary titled "There is a problem" has focus
    And it links to the batch number field
    And the page title starts with "Error: "
```

# When asked to review built pages

Compare the build with the spec page by page, and walk through the scenario map. Flag each difference as: *spec says / build does / severity (blocker, should fix, nit) / recommended fix*. Never approve or sign off the build — report flags and recommendations for a human reviewer, and log anything the spec didn't cover as an open question.
