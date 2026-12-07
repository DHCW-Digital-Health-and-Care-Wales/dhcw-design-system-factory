# Design hand-off brief — <story-id>

> **AI-generated draft** · Agent: Story writer (`write-story`) · Created: <YYYY-MM-DD>
>
> **Reviewed by:** not yet reviewed

The story writer fills this in alongside `story.feature` (or `feature.feature`), in `work/<area>/<name>/brief.md`. A person reviews both **before** the journey mapper starts.

**Clean separation (`request.md` vs `brief.md`):**
- **`request.md` owns all UCD, problem and scope truth** (users, frequency, goals, before/after workflow, current tools and workarounds, context of use, solo vs patient-present use, error consequences, CSO status, accessibility/inclusion/Welsh differences, prototyping assumptions, data sources/sensitivity, and out-of-scope items). **Never copy or paraphrase those sections here**, so the two files can never drift.
- **`brief.md` owns only the story-to-design hand-off mechanics** worked out when turning `request.md` into scenarios: pipeline track, journey entry/exit boundaries, shell and patient-header rules, product stack constraints, and scenario field formats. Every field marked *Required* that cannot be worked out from `request.md` or `context/products/` becomes an open question, never a guess.

---

## 1. Story and pipeline track  *(Required)*

- **Story ID:** (`ST-nnn`, or `FT-nnn` for a feature)
- **Product:** (file name in `context/products/`, or `none`) and tracker work item ID if recorded in `request.md`
- **Story file:** `work/<area>/<name>/story.feature` (or `feature.feature` for a feature)
- **Audience tag:** ☐ `@public` (patients, carers, public) ☐ `@staff` (clinical, operational or admin staff)
- **Pipeline track** (derived from `request.md` *Intent* + *Fidelity*):
  - ☐ **Concept discovery** (`Intent: discovery-prototype`, `Fidelity: low`) — scenarios and pages cover **only** the journey slice under test; greyscale wireframes; stops at `share-prototype` with `share/test-plan.md`
  - ☐ **Validation prototype** (`Intent: discovery-prototype`, `Fidelity: high`) — full DHCW styling, `accessibility-review` and `clinical-safety-review`; stops at `share-prototype` with `share/test-plan.md`
  - ☐ **Delivery** (`Intent: delivery`, `Fidelity: high`) — continues after design review to `split-feature` or `build-in-design-system` / `test-in-design-system`
- **As a** … **I need to** … **so that** … (copied word for word from the feature description)

## 2. Where the journey sits  *(Required — for `map-journey`)*

Worked out from `request.md` (*Immediately before and after this task*) and any product profile:
- **Starts from:**
- **Ends at (success):**
- **Ends at (cancel or exit):**
- **Existing pages or services it must sit alongside** (links, routes or screenshots):
- **Service's page title pattern, if it has one:**

## 3. Shell, patient context and stack  *(Required — for `map-journey` and `design-pages`)*

- **Does the user need to see which patient they're working on?** ☐ Yes (`map-journey` and `design-pages` require the patient header) ☐ No
- **Template, if already decided:** ☐ Public ☐ Staff dashboard ☐ Let the journey mapper decide
- **Technical constraints** (from `context/products/<name>.md` — rendering stack, Nunjucks available, JavaScript allowed):
- **Seeded roles or test-data preconditions** (for example WIS `RV*` / `BV*` roles or test fixtures needed by scenarios, if applicable):
- **Known non-standard needs** (full-screen dashboard, canvas, embedded third-party app, or `none`):

## 4. Scenario field formats and validation

Sources, required flags and sensitivity stay in `request.md` (*Data*). List here **only** the format, boundary and validation rules that `content-design`, `design-pages` and `test-in-design-system` need to satisfy the story's scenarios:

| Field | Format and validation rule | Scenario(s) (exact name) |
|---|---|---|
| | | |

## Open questions

1. **Blocking** Question: who could answer it.

## Assumptions

- Things taken as true while writing the story and hand-off brief because `request.md` did not specify otherwise.
