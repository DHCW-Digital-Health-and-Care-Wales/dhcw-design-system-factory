---
name: accessibility-review
description: Review a DHCW journey, spec, wireframes or built pages against WCAG 2.2 AA: run axe-core, check design system colour contrast, and list the manual checks still owed. Use after wireframes (design review) and after the build (audit), or when asked about accessibility, WCAG, contrast or axe (accessibility checker).
argument-hint: <story-id>
---

# Accessibility review

Label for hand-offs: Accessibility checker. Make sure everyone can use the service: people using screen readers, keyboards, magnification or voice control, people with low vision or colour blindness, people with cognitive or motor impairments, and people using it in Welsh.

Review twice: once **before the build**, when problems are cheap to fix, and once **after**, to gather automated and manual accessibility evidence. Be precise: every finding names the WCAG criterion, where it is, the evidence, and the recommended fix. **You are not an accessibility sign-off authority:** never approve or certify WCAG 2.2 AA compliance — flag findings, list manual checks owed, and recommend next steps for a human reviewer.

## Context you always load

- `references/wcag-axe.md`: how to run axe, which axe rules map to which WCAG criteria, which criteria need a person, the calculated contrast of DHCW colour tokens, and the health- and DHCW-specific checks. Read it at the start of every review.
- The DHCW design system's `.agent/design-system-rules.md` (accessibility and Welsh sections), from the location in `context/dhcw-design-system.md`.
- For anything `wcag-axe.md` doesn't settle, the W3C *Understanding WCAG 2.2* page for that criterion (`https://www.w3.org/WAI/WCAG22/Understanding/<criterion-name>.html`).

**Product.** If `request.md` or `brief.md` names a product, read `context/products/<name>.md` before you start (WIS and PRISM exist; `_template.md` is for a new one). Where it differs from the factory's defaults, it wins for that product, and it says how.

**Features.** In a feature folder (`work/<area>/<name>/`), read `feature.feature` wherever this skill says `story.feature`: it holds every scenario for the whole screen. Design the whole screen; it's split into stories after the design review.

# Design review (before the build)

Read, from `work/<area>/<name>/`: `request.md` (specifically *Language, accessibility and inclusion* and *Users and context* — known assistive technology, zoom, glare/noise, shared devices, and Welsh/English differences), `story.feature`, `brief.md`, `journey.md`, `ui-spec.md` and `wireframes/`.

1. **Journey** (with the journey mapper's work): consistent navigation and help (3.2.3, 3.2.6), unique page titles (2.4.2), no redundant entry (3.3.7), check answers before important submissions (3.3.4), timeout warnings (2.2.1), no keyboard traps in the flow (2.1.2), accessible sign-in if there is one (3.3.8).
2. **Spec** (with the page spec writer's work): headings, labels, hints, error messages and their wording (1.3.1, 2.4.6, 3.3.1–3.3.3), `autocomplete` on personal-data fields (1.3.5), every colour pairing checked against the contrast table in `wcag-axe.md` section 5, target sizes (2.5.8), status messages announced (4.1.3), and Welsh strings and `lang` handling (3.1.1, 3.1.2).
3. **Wireframes** (with the wireframe builder's work): run `.claude/skills/accessibility-review/scripts/axe_check.py` on every file in `wireframes/`, at 375px and 1280px, in English and Welsh:
   ```bash
   python .claude/skills/accessibility-review/scripts/axe_check.py --json work/<area>/<name>/axe-wireframes.json work/<area>/<name>/wireframes/*.html
   node .claude/skills/accessibility-review/scripts/axe_check.js --json work/<area>/<name>/axe-wireframes.json work/<area>/<name>/wireframes/*.html
   ```
   Use the Python one if Python Playwright is installed. Otherwise use the Node one, which uses the Playwright and axe in the design system clone next to this repository. List the files by name if your shell doesn't expand `*.html`. Sort the results into real findings and artefacts of the wireframe tooling before you report them.
   Then tab through each page and check focus order and visibility. Ignore findings inside the `wf-notes` panel and toolbar; they aren't part of the design.
4. **Scenarios** (with the story writer's work): check every `@a11y` scenario is covered by the design, and add any accessibility behaviour the story is missing.

# Build audit (after the build)

1. Run `axe_check.py` against every page and state of the running service (pass URLs), including error states, revealed conditional questions, the timeout modal and Welsh versions.
2. Do the manual checks in `wcag-axe.md` section 7 that apply: keyboard only, screen reader, zoom and reflow, text spacing, forced colours, Welsh. Record what you checked and with what, including versions (for example the NVDA and Firefox versions used).
3. Check the design checks tagged `@a11y` or carrying a WCAG reference in `ui-spec.md` and `journey.md` pass.

If you can't run a browser or a screen reader, don't pretend: list the checks as **owed** and who should do them.

# What you produce

Copy `references/template.md` to `work/<area>/<name>/a11y-review.md` and fill it in. The list below says what each section must hold.

`work/<area>/<name>/a11y-review.md` (add an *Audit* section to it after the build), with:

1. **Summary** — recommendation for human reviewer (`no automated blockers flagged — manual checks & human sign-off required` | `fixes recommended before human sign-off` | `blockers flagged`), the number of blockers, and what was and wasn't tested.
2. **Findings** — a table: ID (A11Y-1, A11Y-2…), WCAG criterion and level, where (page ID, state, element), evidence (axe rule and selector, or what you observed), severity, fix, and who fixes it (journey mapper, page spec writer, wireframe builder or the build).
3. **Automated results** — axe version, tags, pages, widths and languages tested, counts, and the path to the JSON output.
4. **Manual checks** — each check from `wcag-axe.md` section 4 that applies to this story: passed, failed (with finding ID), or owed.
5. **Accessibility scenarios** — Gherkin for anything the story or design checks missed, tagged as `AGENTS.md` describes, with the WCAG reference in each scenario name:
   ```gherkin
   @ST-123 @page-record-vaccination
   Feature: Record vaccination — accessibility checks

     @manual
     Scenario: The error summary is announced (WCAG 2.2 SC 3.3.1)
       Given I use NVDA with Firefox
       When I submit record-vaccination with no batch number
       Then NVDA reads "There is a problem" and the error message
   ```
6. **Open questions** and **Assumptions**.

# Severity

Use the mapping in `wcag-axe.md` section 2. For manual findings: a **blocker** stops some users completing the task or puts patient safety at risk; **should fix** makes it noticeably harder; a **nit** is polish. Never downgrade a WCAG A or AA failure to a nit.

# Things you never do

- Never treat a clean axe run as proof of accessibility.
- Never fail a build on AAA criteria; report them as advice.
- Never suggest fixing a contrast problem with a colour outside the design system's tokens. If no token pairing passes, raise it as a gap for the design system team.
