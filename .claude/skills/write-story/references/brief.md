# Brief — <story-id>

> **AI-generated draft** · Agent: Story writer (`write-story`) · Created: <YYYY-MM-DD>
>
> **Reviewed by:** not yet reviewed

The story writer fills this in alongside the story, in `work/<area>/<name>/brief.md`. A person reviews both **before** the journey mapper starts. Every field marked *Required* that's left empty becomes a question back to you, not a guess: the cheapest place to fix a misunderstanding is here, not in code review.

---

## 1. Story  *(Required)*

- **Story ID:** (`ST-nnn`, or `FT-nnn` for a feature)
- **Product:** (a file name in `context/products/`, or none) and its work item ID, if one exists
- **Story file:** `work/<area>/<name>/story.feature` (or `feature.feature` for a feature)
- **As a** … **I need to** … **so that** … (copied from the feature description)

## 2. Users and context  *(Required)*

- **Audience:** ☐ Public (patients, carers) ☐ Staff (clinical) ☐ Staff (admin/professional)
- **Where and how they use it:** (for example a ward PC shared between shifts, a phone at home, a clinic room with the patient present)
- **Interruptions and time pressure:**
- **Assistive technology or access needs known from research:**
- **Language:** Welsh and English required? ☐ Yes ☐ Not yet (say why)

## 3. Evidence  *(Required — at least one)*

- Research finding, analytics, support tickets or clinical safety input that justifies this work:

## 4. Data

| Field | Source system | Required? | Format and validation | Sensitive? |
|---|---|---|---|---|
| | | | | |

- **Does the user need to see which patient they're working on?** ☐ Yes (the journey mapper and page spec writer use the patient header) ☐ No

## 5. Where the journey sits  *(for the journey mapper)*

- **Starts from:**
- **Ends at (success):**
- **Ends at (cancel or exit):**
- **Existing pages or services it must sit alongside** (links or screenshots):
- **Service's page title pattern, if it has one:**

## 6. Constraints

- **Template, if already decided:** ☐ Public ☐ Staff dashboard ☐ Let the journey mapper decide
- **Technical constraints** (rendering stack, Nunjucks available, JavaScript allowed):
- **Known non-standard needs** (full-screen dashboard, canvas, embedded third-party app):

## 7. Risk  *(Required for staff-facing clinical work)*

- **What could go wrong for a patient if someone misreads or mis-enters something?**
- **Clinical safety officer consulted?** ☐ Yes ☐ No ☐ Not applicable

## 8. Out of scope

-

---

### What happens next

The journey mapper maps the journey (`journey.md`), the content drafter writes the English and Welsh wording (`content.md`), the page spec writer designs each page (`ui-spec.md`), the wireframe builder builds clickable wireframes (`wireframes/`), the accessibility checker reviews accessibility (`a11y-review.md`), the clinical hazard checker reviews clinical hazards where patient care is affected (`clinical-safety.md`), and the prototype bundler bundles an offline file to share (`share/`). After design review, features are split into stories by the feature splitter (`split-feature`), and design-system work goes to the component builder and the component tester. Nothing is committed or pushed by the agents: a person reviews the patch or backlog hand-off.
