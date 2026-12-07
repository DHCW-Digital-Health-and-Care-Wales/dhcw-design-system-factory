# Ground requests in UCD questions with prompt or form intake

**Status:** Proposed
**Updated:** 2026-12-07
**Deciders:** DHCW service factory team, from review feedback by Chae and Chris

## Summary

The request clarifier (`grill-request`) asked general product questions, missed several user-centred design (UCD) and prototyping questions, and offered a binary skip (`"Skip this skill only if the person says the request is already complete"`). We will ground `grill-request` and `request.md` in DHCW's six UCD question themes, keep the front door open to **either** a simple prompt **or** a structured intake form (`intake.md` or a Microsoft Forms response), and require an answer-quality check before writing `request.md` so shallow form answers are challenged rather than waved through.

## Drivers

- **Meaningful human input as a mini-PRD.** Chae noted that the main value of AI-led questioning is ensuring meaningful human input upfront, and that `request.md` can act as a mini-PRD if anchored in core UCD questions.
- **Missing UCD and prototyping context.** Chris's core DHCW UCD questions surfaced gaps in `grill-request`: frequency of use, what happens immediately before and after the task, current tools and user workarounds, solo versus collaborative/patient-present use, inclusion and differences between Welsh and English content/interfaces, and prototyping goals (what we want to learn, assumptions to test, journey slice, who we will test with, and fidelity needed). Several of these were expected later in `brief.md` without `grill-request` having asked them.
- **Teams work in two modes.** Sometimes one person starts from a one-line prompt in chat; other times a UCD researcher or product manager gathers input asynchronously with clinicians via a Markdown template or Microsoft Form.
- **Static forms alone invite shallow answers.** Turning all 31 UCD prompt variants into mandatory form boxes causes form fatigue and one-word compliance answers (`"Staff"`, `"WCAG AA"`, `"Yes"`), and skipping `grill-request` when a form is supplied lets weak answers flow unchecked into `write-story`.

## Options

### Option 1: Conversational grilling only, with a binary skip for existing specs

Keep `grill-request` conversational only, add Chris's questions to `SKILL.md`, and keep the rule that people with a written spec skip `grill-request`.

### Option 2: Mandatory upfront 31-question intake form

Require every requester to fill in a form containing all 31 UCD questions before running any factory skill, replacing interactive grilling.

### Option 3: Dual entry (simple prompt or consolidated UCD intake form) through one quality gate

Provide an optional consolidated 6-section Markdown intake form (`intake-form.md`) and matching Microsoft Forms setup (`ms-forms-guide.md`), keep simple one-line prompts open, and route **both** through `grill-request` using Chris's UCD question bank (`ucd-questions.md`) and `check-intake.js` so solid answers are kept and thin answers are challenged. Let prototyping intent (`discovery-prototype` vs `delivery`) and fidelity (`low` vs `high`) steer the pipeline.

## Options analysis

### Option 1: Conversational grilling only, with a binary skip

- Pro: no templates to maintain; fast to start from a one-liner.
- Con: gives teams no structured template or MS Form to fill in offline with clinicians or stakeholders.
- Con: keeps the skip loophole, so pasted forms or thin specs bypass UCD scrutiny completely.

### Option 2: Mandatory upfront 31-question form

- Pro: every topic is visible upfront.
- Con: several of Chris's 31 questions are alternate phrasings of one concept; asking all 31 on a static form causes box-ticking fatigue and one-word answers.
- Con: raises friction for small stories or quick exploratory prompts.

### Option 3: Dual entry through one quality gate

- Pro: keeps low-friction one-line prompts open while giving teams a clean 6-section Markdown / 9-question MS Form template (with Chris's sub-questions surfaced as hint text under each question) when they want structured upfront intake.
- Pro: closes the skip loophole — `check-intake.js` and explicit thin-answer rules in `ucd-questions.md` catch generic roles (`"Staff"`), UI solutions disguised as goals (`"Add a modal"`), and boilerplate accessibility/Welsh answers, grilling only what is weak.
- Pro: keeps a clean separation between `request.md` and `brief.md` — `request.md` is the single UCD mini-PRD read directly by `map-journey`, `content-design`, `design-pages`, `accessibility-review` and `share-prototype`, while `brief.md` holds only story-to-design hand-off mechanics (track, journey start/end, shell/patient header, stack constraints, and scenario field formats) so the two files cannot drift.
- Pro: drives three explicit pipeline tracks (`Concept discovery` in low-fidelity greyscale on the slice under test, `Validation prototype` in high fidelity, and `Delivery`) and generates `share/test-plan.md` for discovery prototypes.
- Con: one extra check step (`grill-request` + `check-intake.js`) even when someone brings a filled form, though well-answered sections add zero questions.

## Recommendation

**Option 3: dual entry through one quality gate.** It preserves meaningful human input whether someone starts with a sentence or an MS Form, without letting box-ticked answers become requirements.

### Consequences

- Pro: `request.md` works as a complete UCD mini-PRD covering users, frequency, before/after tasks, current workarounds, context, inclusion, Welsh/English differences, and prototype learning goals.
- Pro: early discovery prototypes can default to greyscale low-fidelity wireframes (`Fidelity: low`) and stop at `share-prototype` (`Intent: discovery-prototype`) instead of being pushed into story-splitting or code too early.
- Con: `request.md` has more sections than before; genuinely inapplicable fields say `"none"` or `"not applicable"`.

### Confirmation

- `.claude/skills/grill-request/references/` holds `intake-form.md`, `ms-forms-guide.md`, `ucd-questions.md` and the updated `template.md`.
- `node .claude/skills/grill-request/scripts/check-intake.js <file-or-folder>` flags unfilled placeholders, thin answers, solution-only goals and 10-digit identifier patterns.
- `node .claude/skills/deliver-story/scripts/status.js` detects un-grilled `intake.md` files, placeholder `request.md` drafts, and `Intent: discovery-prototype` items.

## More information

- Feedback: "Questions pulled from AI itself", from Chae, incorporating Chris's core DHCW UCD questions.
- Related: [ADR 0004](0004-escalate-design-system-gaps-instead-of-inventing-ui.md), handling gaps in the DHCW design system, from the same feedback section.
