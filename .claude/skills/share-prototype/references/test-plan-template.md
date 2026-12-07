# Prototype test plan: <story-id>

> **AI-generated draft** · Agent: Prototype bundler (`share-prototype`) · Created: <YYYY-MM-DD>
>
> **Reviewed by:** not yet reviewed

**Prototype file:** `share/<name>-wireframes.html`
**Pipeline track:** Concept discovery (`Fidelity: low`, greyscale) | Validation prototype (`Fidelity: high`, full DHCW design system)

## Assumptions we are testing
From `request.md` (*Prototyping and learning goals*):
- …

## Participants and reviewers
From `request.md`:
- **User group and sample:** …
- **Specialist reviewers (for example Clinical Safety Officer, Welsh translator, operational lead):** …

## Tasks to run in sessions
Give participants the goal in everyday words — never use button labels or headings from the screen:

| # | Task prompt for participant | Entry page in bundle | States to observe | Assumption tested |
|---|---|---|---|---|
| 1 | | | | |

## Comprehension, accessibility and safety checks
Collated from `content.md` (*Test plan*), `a11y-review.md` (*Manual checks*) and `clinical-safety.md` (*Questions for the CSO*), where present:
- …

## Design system gaps and open decisions visible in the prototype
List any `.wf-gap` boxes or unresolved open questions so facilitators know what is intentionally unfinished:
- …

## After testing
1. Run `apply-feedback` (feedback applier) with session notes to record decisions in `feedback-YYYY-MM-DD.md` and update `request.md`, `story.feature`, `journey.md`, `content.md`, `ui-spec.md`, `wireframes/` and `share/` in pipeline order.
2. Once the assumptions hold and stakeholders are ready to deliver, change `**Intent:** discovery-prototype` to `**Intent:** delivery` (and `**Fidelity:** high` if tested in low fidelity) in `request.md`, rebuild if needed, and continue to `split-feature` or `build-in-design-system`.
