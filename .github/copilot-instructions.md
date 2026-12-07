# GitHub Copilot instructions — DHCW service factory

Read and follow [`AGENTS.md`](../AGENTS.md) for all work in this repository. It holds the shared DHCW design system, Welsh/English, clinical safety, WCAG 2.2 AA, Gherkin and decision-recording rules that every skill and agent follows.

## Skills and agents (single source of truth)

All 19 skills live in `.claude/skills/<skill-name>/SKILL.md`. VS Code and GitHub Copilot CLI discover `.claude/skills/` automatically as Agent Skills; in Visual Studio or any Copilot surface where a skill is not auto-loaded, **read the matching `SKILL.md` file before starting**:

| Agent | Skill | File to read |
|---|---|---|
| Pipeline Orchestrator (greenfield) | `deliver-story` | `.claude/skills/deliver-story/SKILL.md` |
| Pipeline Orchestrator (legacy replacement) | `modernise-legacy` | `.claude/skills/modernise-legacy/SKILL.md` |
| Product profiler | `onboard-product` | `.claude/skills/onboard-product/SKILL.md` |
| Legacy code analyser | `characterise-legacy` | `.claude/skills/characterise-legacy/SKILL.md` |
| Legacy triage | `triage-legacy` | `.claude/skills/triage-legacy/SKILL.md` |
| Request clarifier | `grill-request` | `.claude/skills/grill-request/SKILL.md` |
| Story writer | `write-story` | `.claude/skills/write-story/SKILL.md` |
| Journey mapper | `map-journey` | `.claude/skills/map-journey/SKILL.md` |
| Content drafter | `content-design` | `.claude/skills/content-design/SKILL.md` |
| Page spec writer | `design-pages` | `.claude/skills/design-pages/SKILL.md` |
| Wireframe builder | `wireframes` | `.claude/skills/wireframes/SKILL.md` |
| Accessibility checker | `accessibility-review` | `.claude/skills/accessibility-review/SKILL.md` |
| Clinical hazard checker | `clinical-safety-review` | `.claude/skills/clinical-safety-review/SKILL.md` |
| Prototype bundler | `share-prototype` | `.claude/skills/share-prototype/SKILL.md` |
| Feedback applier | `apply-feedback` | `.claude/skills/apply-feedback/SKILL.md` |
| Translation packager | `prepare-translation` | `.claude/skills/prepare-translation/SKILL.md` |
| Feature splitter | `split-feature` | `.claude/skills/split-feature/SKILL.md` |
| Component builder | `build-in-design-system` | `.claude/skills/build-in-design-system/SKILL.md` |
| Component tester | `test-in-design-system` | `.claude/skills/test-in-design-system/SKILL.md` |

## Working in GitHub Copilot

- **Starting new work:** if there is no clarified `work/<area>/<name>/request.md`, run `grill-request` (request clarifier) first. Use Copilot's interactive question tool (`vscode_askQuestions` / `ask_questions`) if available, or end your turn with short numbered multiple-choice questions and wait for answers.
- **Checking status and IDs:** run `node .claude/skills/deliver-story/scripts/status.js` instead of reading every file under `work/`.
- **Custom agents:** `.github/agents/` provides selectable Copilot agents (`grill-request`, `deliver-story`, `accessibility-checker`, `clinical-hazard-checker`, `component-builder`, `component-tester`), and `.github/prompts/` provides `/grill-request`, `/deliver-story`, `/status`, `/apply-feedback`, `/prepare-translation` and `/onboard-product` slash commands.
- **Hard safety boundaries:** The component builder and the component tester work only inside `work/<area>/<name>/build/`, never edit upstream design files or `work/_design-system/`, never edit across the code/test boundary (`specs/` vs `src/`), and **never commit, push, branch, tag, run `gh`, or publish**. Humans review `build/changes.patch` and commit changes themselves.
