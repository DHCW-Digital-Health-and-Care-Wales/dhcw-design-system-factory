# Software factory: DHCW service design team

This repository designs digital services for Digital Health and Care Wales (DHCW) using the DHCW design system, and builds and tests changes to that design system. The work is split into skills in `.claude/skills/` (shared with **GitHub Copilot** via `.github/copilot-instructions.md` and `.github/agents/`, and with **Google Antigravity** via `.agents/skills.json`), run in a fixed order so each piece is designed, checked and tested before anyone depends on it.

- `deliver-story` holds the pipeline order, the person-review gates and the `work/<area>/<name>/` layout for new work; `modernise-legacy` runs the legacy-replacement front end (`characterise-legacy` → `triage-legacy` → `parity.js`) before converging into the same design and story-splitting steps. Run `node .claude/skills/deliver-story/scripts/status.js` to list work items, next free IDs, blocking questions, stale prototypes and the next step.
- For anything brand new, run `grill-request` first in the main conversation; when replacing existing legacy code, run `characterise-legacy` (legacy code analyser) then `triage-legacy` (legacy triage) so defects (`LD-*`) and dead paths (`LO-*`) are queried before target BDD is written.
- `component-builder`, `component-tester`, `accessibility-checker` and `clinical-hazard-checker` are agents, because they change code or must stay independent. The component builder and the component tester work only in a fresh copy of the design system under `work/<area>/<name>/build/`, never touch design files, never commit or push, and are bound by the hooks in `.claude/hooks/`. Run `node .claude/hooks/test-hooks.js` to check the hooks still work.
- Product-specific conventions (UI stack, tags, work item IDs, test style) live in `context/products/<name>.md` (WIS, PRISM, CYPrIS). `request.md` is the single source of truth for UCD, problem, context, risk and prototyping goals; `brief.md` holds only the story-to-design hand-off mechanics (track, journey start/end, shell, patient header, stack and scenario field formats) without duplicating `request.md`. Run `onboard-product` (product profiler) on a product's repository — or copy `context/products/_template.md` — to add or refresh a product profile.
- Agents are named by what they do, not given human names (request clarifier, product profiler, legacy code analyser, legacy triage, story writer, journey mapper, content drafter, page spec writer, wireframe builder, accessibility checker, clinical hazard checker, prototype bundler, feedback applier, translation packager, feature splitter, component builder, component tester), so it's always clear the work came from a machine. The labels are in `deliver-story`, `modernise-legacy` and `README.md`; the reasons are in [ADR 0001](docs/adr/0001-name-ai-agents-by-function.md).
- A whole screen, or anything bigger than one story, is a **feature** (`work/<area>/<name>/`): designed once as a whole, then split into stories in `work/<area>/<name>/stories/<story-name>/` by `split-feature`. `deliver-story` has the steps.
- Work folders are grouped by area and given a short name: `work/design-system/<name>/` for design system work with no product, or `work/<product>/<name>/` (for example `work/wis/user-management/`). The ID (`ST-nnn`, `FT-nnn`) lives in `request.md` and the tags, not the folder name. `deliver-story/references/work-folder.md` has the rules.
- After the design review step, `share-prototype` collates the design into one offline HTML file in `work/<area>/<name>/share/` that people can email. When review comments come back, run `apply-feedback` (feedback applier) to record decisions and update files in pipeline order, then rebuild the wireframes and shared bundle.

## Rules every skill and agent follows

**Design system**
- Use the DHCW design system at the version and location set in `context/dhcw-design-system.md`. Its rules are in `.agent/design-system-rules.md` and `.agent/component-registry.md`. The code decides what exists (classes, tokens, macro params); the published guidance decides when to use it.
- Never invent components, variants, colours, spacing or page-specific styles, and never cobble existing components into unapproved patterns (for example repurposing `nhswTimeout` as a general modal) to paper over a missing piece. Outside `work/design-system/<name>/`, if the design system cannot meet a user need:
  1. Record the gap under `## Gaps` in `journey.md` or `ui-spec.md`.
  2. Raise a **Blocking** open question asking a person to choose: redesign around existing DHCW components, descope for now, or trigger a design system request (`node .claude/skills/design-pages/scripts/raise-ds-request.js <area>/<name> <gap-name> --type component|pattern|style` → `work/design-system/<gap-name>/request.md` and `design.system@wales.nhs.uk`).
  3. Show a visible `.wf-gap` placeholder in wireframes until a person decides or the design system ships it.
  4. **Stop the pipeline.** Finish the current skill's output with the gap recorded, then stop. Don't start the next skill, even if the person asked for several steps in one go: an instruction to run the pipeline never waives this stop. Ask the person to choose, and resume only after a person's choice is written as `**Decided (by <name or role>, <date>):**`. If they choose to wait for a design system request, set `request.md` to `**Status:** Blocked …`; clearing that status resumes the pipeline. A fallback built from existing components counts as "agreed" only when a person has decided it. `status.js` shows the folder as STOPPED and the wireframe build refuses to run until then.

**Welsh and English**
- Every service is bilingual. Welsh users get an equal experience, not a translated afterthought.
- Every user-facing string has an English and a Welsh version. Mark missing Welsh as `[CY: needs translation]`; never machine-translate clinical or legal content. Use `prepare-translation` (translation packager) to package strings for translators and import approved Welsh back.
- In code, every visible string is a parameter, so it can be translated.

**Clinical safety and privacy**
- Use realistic but fictional data. Never use real patient details or real NHS numbers.
- Treat wrong-patient, ambiguous date or dose, duplicate submission and silent failure as risks to design out, tag the scenarios that cover them `@clinical-safety`, and run `clinical-safety-review` (clinical hazard checker) on clinical work so a Clinical Safety Officer has a draft hazard log (`clinical-safety.md`).

**Accessibility**
- WCAG 2.2 AA is the minimum, for every page and every state.

**Gherkin**
- Follow the DHCW repo's `specs/gherkin/` convention: tag scenarios `@automated` or `@manual`, and put the WCAG reference in the scenario name when a check comes from one.
- Tag every feature `@<story-id>`; tag design checks with `@page-<page-id>` too.
- **Refer to scenarios by their exact name, never by number.** Numbers change when scenarios are added.

**Human ownership, escalation and authority**
- **AI supports professional judgement; it never replaces it.** The person running a skill or using its output is responsible for reviewing and validating the work against their professional judgement, and recording their name, role and date in `Reviewed by:`.
- **Every skill has a human discipline owner** in [`context/skill-ownership.md`](context/skill-ownership.md), responsible for keeping its source material current, testing skill changes, and folding review feedback back in. Run `node .claude/skills/deliver-story/scripts/check-ownership.js` to check for missing owners or stale source-material reviews.
- **Agents recommend and flag; they never approve or decide.** Agents never mark a design, content draft, accessibility review, hazard log or QA report as *approved* or *signed off*, and never write `**Decided:**` on their own authority. Agents write `**Recommended:** … (reason)` or raise an **Open question**. Only when a person answers a question does an agent strike the question through and write `**Decided (by <name or role>, <date>):** …` beside it. The next agent only knows what is written down.
- **Mandatory escalation stop-points.** Agents stop and mark an open question `**Blocking — escalate to <discipline/role>**` (see `context/skill-ownership.md`) whenever they hit:
  1. **Design system gaps or exceptions** — a missing component, style or pattern, or a request to deviate from a design system rule (*escalate to DHCW design system team & interaction designer*).
  2. **Conflicting guidance or requirements** — for example a product convention clashing with WCAG 2.2 AA, Welsh parity, a design system rule or an earlier `Decided:` rule (*escalate to owning discipline lead & product owner*, stating both sides plainly without picking silently).
  3. **High-risk clinical, safeguarding or privacy decisions** — wrong-patient risk, hidden/filtered clinical data, safeguarding visibility, cross-board access, or any `CS-*` hazard (*escalate to Clinical Safety Officer or IG lead*).
  4. **Unverified clinical, legal or Welsh wording** — clinical facts, doses or eligibility rules (*escalate to named clinical reviewer*); clinical, legal or public Welsh (*escalate to Welsh Language Services*).
  5. **Accepting a residual usability or accessibility trade-off** — an agent never accepts a usability risk on someone's behalf; only a named human owner can record an accepted risk.

**Marking AI-generated work** ([ADR 0002](docs/adr/0002-mark-ai-generated-output.md))
- Everything an agent writes says plainly that it came from AI, so people give it the right level of scrutiny. Never remove a marker, and never present AI output as a person's work.
- Markdown files start, straight after the title, with:
  ```
  > **AI-generated draft** · Agent: <label> (`<skill>`) · Created: <YYYY-MM-DD>
  >
  > **Reviewed by:** not yet reviewed
  ```
  The templates in each skill's `references/` already include it. Only a person replaces *not yet reviewed* with their name, role and date. An agent never marks anything as reviewed. If an agent changes a file a person has reviewed, it sets the line to **Reviewed by:** `changed by <label> on <date> after review by <name>; needs review again`.
- Gherkin files get the `@ai-generated` tag on the `Feature:` line's tags and the same two lines as `#` comments under `Feature:`. Keep the tag when scenarios move to stories or product test suites.
- Wireframes and shared prototypes show a visible *AI-generated* banner; the wireframe kit and `share-prototype` add it automatically, outside the service's own content.
- `build/changes.patch` starts with an AI-generated header (from `make-patch.js`). The person who commits it keeps the `AI-assisted:` trailer in the commit message. Don't add AI comments inside the design system's source files.
- Files that can't hold a marker (CSV, JSON) rely on the marker in their companion Markdown file, such as `translation-pack.md`.
- `status.js` flags AI drafts that no one has reviewed yet, and files missing a marker.

**Writing**
- Wording comes from the content drafter's `content.md`, following `.claude/skills/content-design/references/content-design.md`. Other agents use it as written and raise changes as open questions.
- Plain English, sentence case, active voice. Say what you decided and why in one line; don't pad.
- End every output with *Open questions* (mark blocking ones **Blocking**) and *Assumptions*.
