# Software factory: DHCW service design team

This repository designs digital services for Digital Health and Care Wales (DHCW) using the DHCW design system, and builds and tests changes to that design system. The work is split into skills in `.claude/skills/` (shared with **GitHub Copilot** via `.github/copilot-instructions.md` and `.github/agents/`, and with **Google Antigravity** via `.agents/skills.json`), run in a fixed order so each piece is designed, checked and tested before anyone depends on it.

- `deliver-story` holds the pipeline order, the person-review gates and the `work/<area>/<name>/` layout for new work; `modernise-legacy` runs the legacy-replacement front end (`characterise-legacy` → `triage-legacy` → `parity.js`) before converging into the same design and story-splitting steps. Run `node .claude/skills/deliver-story/scripts/status.js` to list work items, next free IDs, blocking questions, stale prototypes and the next step.
- For anything brand new, run `grill-request` first in the main conversation; when replacing existing legacy code, run `characterise-legacy` (Llewelyn Legacy) then `triage-legacy` (Bryn Bridge) so defects (`LD-*`) and dead paths (`LO-*`) are queried before target BDD is written.
- `sion-sass`, `tesni-test`, `ceri-contrast` and `seren-safety` are agents, because they change code or must stay independent. Sion and Tesni work only in a fresh copy of the design system under `work/<area>/<name>/build/`, never touch design files, never commit or push, and are bound by the hooks in `.claude/hooks/`. Run `node .claude/hooks/test-hooks.js` to check the hooks still work.
- Product-specific conventions (UI stack, tags, work item IDs, test style) live in `context/products/<name>.md` (WIS, PRISM). The request and brief name the product, and each skill reads that profile before it starts. Run `onboard-product` (Dewi Discovery) on a product's repository — or copy `context/products/_template.md` — to add or refresh a product profile.
- Skills have persona names (Griff Grill, Dewi Discovery, Llewelyn Legacy, Bryn Bridge, Gethin Gherkin, Nia Navigation, Carys Copy, Huw Eye, Wendy Wireframe, Ceri Contrast, Seren Safety, Rhian Review, Teleri Translation, Ffion Feature, Sion Sass, Tesni Test). The roles are in `deliver-story`, `modernise-legacy` and `README.md`.
- A whole screen, or anything bigger than one story, is a **feature** (`work/<area>/<name>/`): designed once as a whole, then split into stories in `work/<area>/<name>/stories/<story-name>/` by `split-feature`. `deliver-story` has the steps.
- Work folders are grouped by area and given a short name: `work/design-system/<name>/` for design system work with no product, or `work/<product>/<name>/` (for example `work/wis/user-management/`). The ID (`ST-nnn`, `FT-nnn`) lives in `request.md` and the tags, not the folder name. `deliver-story/references/work-folder.md` has the rules.
- After the design review step, `share-prototype` collates the design into one offline HTML file in `work/<area>/<name>/share/` that people can email. When review comments come back, run `apply-feedback` (Rhian Review) to record decisions and update files in pipeline order, then rebuild the wireframes and shared bundle.

## Rules every skill and agent follows

**Design system**
- Use the DHCW design system at the version and location set in `context/dhcw-design-system.md`. Its rules are in `.agent/design-system-rules.md` and `.agent/component-registry.md`. The code decides what exists (classes, tokens, macro params); the published guidance decides when to use it.
- Never invent components, colours or spacing. If the design system can't meet a need, record it as a gap.

**Welsh and English**
- Every service is bilingual. Welsh users get an equal experience, not a translated afterthought.
- Every user-facing string has an English and a Welsh version. Mark missing Welsh as `[CY: needs translation]`; never machine-translate clinical or legal content. Use `prepare-translation` (Teleri Translation) to package strings for translators and import approved Welsh back.
- In code, every visible string is a parameter, so it can be translated.

**Clinical safety and privacy**
- Use realistic but fictional data. Never use real patient details or real NHS numbers.
- Treat wrong-patient, ambiguous date or dose, duplicate submission and silent failure as risks to design out, tag the scenarios that cover them `@clinical-safety`, and run `clinical-safety-review` (Seren Safety) on clinical work so a Clinical Safety Officer has a draft hazard log (`clinical-safety.md`).

**Accessibility**
- WCAG 2.2 AA is the minimum, for every page and every state.

**Gherkin**
- Follow the DHCW repo's `specs/gherkin/` convention: tag scenarios `@automated` or `@manual`, and put the WCAG reference in the scenario name when a check comes from one.
- Tag every feature `@<story-id>`; tag design checks with `@page-<page-id>` too.
- **Refer to scenarios by their exact name, never by number.** Numbers change when scenarios are added.

**Recording decisions**
- When a person answers an open question, record the answer in the file where the question was raised: strike the question through and write **Decided: …** beside it. The next agent only knows what is written down.

**Writing**
- Wording comes from Carys Copy's `content.md`, following `.claude/skills/content-design/references/content-design.md`. Other agents use it as written and raise changes as open questions.
- Plain English, sentence case, active voice. Say what you decided and why in one line; don't pad.
- End every output with *Open questions* (mark blocking ones **Blocking**) and *Assumptions*.
