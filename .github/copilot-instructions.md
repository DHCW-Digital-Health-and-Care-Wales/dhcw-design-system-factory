# GitHub Copilot instructions — DHCW service factory

Read and follow [`AGENTS.md`](../AGENTS.md) for all work in this repository. It holds the shared DHCW design system, Welsh/English, clinical safety, WCAG 2.2 AA, Gherkin and decision-recording rules that every skill and persona follows.

## Skills and personas (single source of truth)

All 19 skills live in `.claude/skills/<skill-name>/SKILL.md`. VS Code and GitHub Copilot CLI discover `.claude/skills/` automatically as Agent Skills; in Visual Studio or any Copilot surface where a skill is not auto-loaded, **read the matching `SKILL.md` file before starting**:

| Persona | Skill | File to read |
|---|---|---|
| Pipeline Orchestrator (greenfield) | `deliver-story` | `.claude/skills/deliver-story/SKILL.md` |
| Pipeline Orchestrator (legacy replacement) | `modernise-legacy` | `.claude/skills/modernise-legacy/SKILL.md` |
| Dewi Discovery (Product Mapper) | `onboard-product` | `.claude/skills/onboard-product/SKILL.md` |
| Llewelyn Legacy (Legacy Archaeologist) | `characterise-legacy` | `.claude/skills/characterise-legacy/SKILL.md` |
| Bryn Bridge (Modernisation Coach) | `triage-legacy` | `.claude/skills/triage-legacy/SKILL.md` |
| Griff Grill (Requirements Coach) | `grill-request` | `.claude/skills/grill-request/SKILL.md` |
| Gethin Gherkin (Story Writer) | `write-story` | `.claude/skills/write-story/SKILL.md` |
| Nia Navigation (Journey Designer) | `map-journey` | `.claude/skills/map-journey/SKILL.md` |
| Carys Copy (Content Designer) | `content-design` | `.claude/skills/content-design/SKILL.md` |
| Huw Eye (UI Designer) | `design-pages` | `.claude/skills/design-pages/SKILL.md` |
| Wendy Wireframe (Wireframer) | `wireframes` | `.claude/skills/wireframes/SKILL.md` |
| Ceri Contrast (Accessibility Checker) | `accessibility-review` | `.claude/skills/accessibility-review/SKILL.md` |
| Seren Safety (Clinical Safety Reviewer) | `clinical-safety-review` | `.claude/skills/clinical-safety-review/SKILL.md` |
| Wendy Wireframe (Wireframer) | `share-prototype` | `.claude/skills/share-prototype/SKILL.md` |
| Rhian Review (Feedback Coordinator) | `apply-feedback` | `.claude/skills/apply-feedback/SKILL.md` |
| Teleri Translation (Translation Coordinator) | `prepare-translation` | `.claude/skills/prepare-translation/SKILL.md` |
| Ffion Feature (Feature Splitter) | `split-feature` | `.claude/skills/split-feature/SKILL.md` |
| Sion Sass (Component Developer) | `build-in-design-system` | `.claude/skills/build-in-design-system/SKILL.md` |
| Tesni Test (Quality Assurer) | `test-in-design-system` | `.claude/skills/test-in-design-system/SKILL.md` |

## Working in GitHub Copilot

- **Starting new work:** if there is no clarified `work/<area>/<name>/request.md`, run `grill-request` (Griff Grill) first. Use Copilot's interactive question tool (`vscode_askQuestions` / `ask_questions`) if available, or end your turn with short numbered multiple-choice questions and wait for answers.
- **Checking status and IDs:** run `node .claude/skills/deliver-story/scripts/status.js` instead of reading every file under `work/`.
- **Custom agents:** `.github/agents/` provides selectable Copilot agents (`grill-request`, `deliver-story`, `ceri-contrast`, `seren-safety`, `sion-sass`, `tesni-test`), and `.github/prompts/` provides `/grill-request`, `/deliver-story`, `/status`, `/apply-feedback`, `/prepare-translation` and `/onboard-product` slash commands.
- **Hard safety boundaries:** Sion Sass and Tesni Test work only inside `work/<area>/<name>/build/`, never edit upstream design files or `work/_design-system/`, never edit across the code/test boundary (`specs/` vs `src/`), and **never commit, push, branch, tag, run `gh`, or publish**. Humans review `build/changes.patch` and commit changes themselves.
