# DHCW service factory

A set of AI skills, and four independent/guarded agents, for **Claude Code**, **GitHub Copilot** (VS Code, Visual Studio, CLI and GitHub.com), and **Google Antigravity** that design a DHCW digital service and then build and test it as a change to the design system: product discovery, request grilling, story, journey, bilingual content, page design, wireframes, accessibility and clinical safety reviews, review feedback, Welsh translation packs, feature splitting, code and tests. It uses the [DHCW design system](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system), so everything the agents produce is built from real components, tokens and guidance.

| Agent | Skill | Produces |
|---|---|---|
| Product profiler | `onboard-product` | `context/products/<name>.md` |
| Legacy code analyser | `characterise-legacy` | `legacy-spec.md`, `legacy-characterisation.feature` (as-is rules, defects & dead paths) |
| Legacy triage | `triage-legacy` | triaged `legacy-spec.md` (`Keep`/`Fix`/`Change`/`Drop`), `request.md` |
| Request clarifier | `grill-request` | `request.md` |
| Story writer | `write-story` | `story.feature` (or `feature.feature`), `brief.md` |
| Journey mapper | `map-journey` | `journey.md` |
| Content drafter | `content-design` | `content.md` |
| Page spec writer | `design-pages` | `ui-spec.md` |
| Wireframe builder | `wireframes` | `wireframes/` |
| Accessibility checker | `accessibility-review` (agent `accessibility-checker`) | `a11y-review.md` |
| Clinical hazard checker | `clinical-safety-review` (agent `clinical-hazard-checker`) | `clinical-safety.md` (draft hazard log for CSO) |
| Prototype bundler | `share-prototype` | `share/<name>-wireframes.html`, and `share/<name>-prototype.html` for a component: one file to email |
| Feedback applier | `apply-feedback` | `feedback-YYYY-MM-DD.md`, synchronised spec/wireframe/share updates |
| Translation packager | `prepare-translation` | `translation-pack.md`, `translation-pack.csv`, and imported Welsh updates |
| Feature splitter | `split-feature` | `feature.md`, and per story `stories/<story-name>/story.feature`, `story.md`, `wis-features.md` (WIS) |
| Component builder | `build-in-design-system` (agent `component-builder`) | code in `build/design-system/`, `build/dev-notes.md` |
| Component tester | `test-in-design-system` (agent `component-tester`) | tests in the copy, `build/qa-report.md` |

The rules they all follow are in [`AGENTS.md`](AGENTS.md). The order, review gates and folder layout for new work are in `deliver-story`; for replacing existing legacy code, use `modernise-legacy` (`characterise-legacy` → `triage-legacy` → `parity.js` → shared design & split steps). You can ask for an agent by its label, for example "ask the journey mapper", and the matching skill applies.

**The component builder and the component tester never commit or push.** They work in a fresh copy of the design system inside `work/<area>/<name>/build/`, never in your own clone. A person reviews the patch they produce and applies it. Hooks in `.claude/hooks/` block git writes, `gh`, publishing, and writes outside `work/`.

## Set up

1. Clone this repository next to your design system clone, so the folders sit side by side:
   ```
   GitHub\
     dhcw-service-factory\
     nhsw-component-library\      (the design system)
   ```
2. Check [`context/dhcw-design-system.md`](context/dhcw-design-system.md) for which design system version and rules location the agents use.
3. Install **Git** and **Node 22** (the design system's version). In the design system clone run `npm ci` once. The wireframe builder's wireframe scripts and the accessibility checker's browser checks use the packages in `..\nhsw-component-library\node_modules`, including Playwright (run `npx playwright install chromium` if the browser is missing). On Windows PowerShell, use `npm.cmd` and `npx.cmd` if scripts are blocked.
4. The accessibility checker can alternatively use Python: `pip install playwright`, then `playwright install chromium`.
5. Check the factory's self-tests, safety hooks and pipeline status work: `node .claude/hooks/self-test.js` runs all hook, ownership, intake and persona checks (also run on pull requests by `.github/workflows/ci.yml`), and `node .claude/skills/deliver-story/scripts/status.js` lists current work items and next free IDs.
6. Open this folder as a workspace in any of the supported tools — all three read the same `.claude/skills/` source of truth:
   - **Claude Code:** run `/agents` and `/skills`.
   - **GitHub Copilot (VS Code, Visual Studio, CLI):** custom instructions load from `.github/copilot-instructions.md` and `AGENTS.md`, skills auto-discover from `.claude/skills/`, custom agents (`grill-request`, `deliver-story`, `accessibility-checker`, `clinical-hazard-checker`, `component-builder`, `component-tester`) appear in the Agents picker from `.github/agents/`, and `/` prompt shortcuts (`/grill-request`, `/deliver-story`, `/status`, `/apply-feedback`, `/prepare-translation`, `/onboard-product`) load from `.github/prompts/`.
   - **Google Antigravity:** skills load automatically via `.agents/skills.json` alongside `AGENTS.md` and `GEMINI.md`.

## Start with a prompt or an intake form

You can start new work in two ways — both go through `grill-request` (request clarifier) so `work/<area>/<name>/request.md` ends up as a solid user-centred mini-PRD:

1. **Simple prompt:** say what you want in a sentence or two, for example `"I need a way to stop reports being published twice"`. The request clarifier coaches you in short rounds of multiple-choice questions (covering users and frequency, goals and before/after tasks, current tools and workarounds, context of use and error consequences, accessibility/inclusion/Welsh, and what you want to learn from the prototype), then writes `work/<area>/<name>/request.md` for you to check. Say `"good enough"` to stop early.
2. **Request intake form (Markdown or Microsoft Forms):** fill in [`.claude/skills/grill-request/references/intake-form.md`](.claude/skills/grill-request/references/intake-form.md) and save it at `work/<area>/<name>/intake.md`, or paste a response from a Microsoft Form built with [`.claude/skills/grill-request/references/ms-forms-guide.md`](.claude/skills/grill-request/references/ms-forms-guide.md). Ask the request clarifier to check it: it runs `check-intake.js`, keeps your original submission word-for-word, skips everything answered well, and asks follow-up questions **only** where answers are vague, one-word or solution-led.

When a request is an early **discovery prototype** (`Intent: discovery-prototype`, optionally `Fidelity: low` for greyscale wireframes), the pipeline stops after `share-prototype` so you can test assumptions with users before splitting stories or writing code. For a **small, bounded change** with no new page, journey change or new component (such as adding an optional attribute to `nhswTextarea`), `grill-request` sets **`Level: patch`** ([`.claude/skills/grill-request/references/patch-template.md`](.claude/skills/grill-request/references/patch-template.md)) so the work goes straight from a ~35-line `request.md` → `story.feature` → build and test, skipping `brief.md`, `journey.md`, `content.md`, `ui-spec.md` and `wireframes/`.

## When the design system has a gap (Contribution route)

Agents never make up components, styles, tokens or cobbled workarounds to fill a gap in the DHCW design system. Outside `work/design-system/<name>/`, if a journey or page hits a need the design system cannot meet, agents redirect you to the **Contribution route** ([`context/contribution-route.md`](context/contribution-route.md)):

1. The page spec writer logs the gap in `ui-spec.md`, specifies `kit.gap(...)` (`.wf-gap`) for the wireframes, and raises `**Blocking — escalate to DHCW design system team**`.
2. You choose whether to redesign with existing components, descope for now, or raise a formal contribution/roadmap request:
   ```
   node .claude/skills/design-pages/scripts/raise-ds-request.js <area>/<name> <gap-name> --type component
   ```
   That creates `work/design-system/<gap-name>/request.md` (from [`.claude/skills/design-pages/references/ds-gap-request.md`](.claude/skills/design-pages/references/ds-gap-request.md)) with a **pre-populated GitHub New Issue link** (`[Fill in: …]` placeholders included) and an email fallback for `design.system@wales.nhs.uk` so real service needs feed the beta roadmap. Starter files to publish a Contribution page and GitHub Issue Form on `nhsw-component-library` live in [`docs/design-system-contribution-starter/`](docs/design-system-contribution-starter/README.md).

## Walk through the pipeline

Once `work/<area>/<name>/request.md` is ready (for example `work/design-system/auto-complete/request.md`):

1. Ask for the story and brief:
   > Ask the story writer to write the story for `work/design-system/auto-complete/request.md`.
2. Read the story and answer its open questions. This is the point where changes are cheapest.
3. Carry on down the line, one agent at a time:
   > Ask the journey mapper to map the journey for `design-system/auto-complete`.
   >
   > Ask the content drafter to write the content for `design-system/auto-complete`.
   >
   > Ask the page spec writer to design the pages for `design-system/auto-complete`.
   >
   > Ask the wireframe builder to build the wireframes for `design-system/auto-complete`.
   >
   > Ask the accessibility checker to review `design-system/auto-complete`.
4. Open `work/design-system/auto-complete/wireframes/index.html` in a browser to click through the design, and review the design before anyone builds it.
5. Make the working copy of the design system, then ask for the build:
   ```
   node .claude/skills/build-in-design-system/scripts/setup-workspace.js design-system/auto-complete
   ```
   > Ask the component builder to build `design-system/auto-complete`.
   >
   > Ask the component tester to test `design-system/auto-complete`.

   Defects the component tester finds go back to the component builder, and they repeat until no automated blockers remain and the component tester recommends human review. The accessibility checker then checks the built component, the page spec writer compares it against the spec and the content drafter compares its wording — flagging differences and recommendations for a person to review.
6. Review the result. `work/design-system/auto-complete/build/changes.patch` holds every change and `qa-report.md` says what was tested. Apply it to your own clone when you are happy:
   ```
   cd ..\nhsw-component-library
   git checkout -b my-branch
   git apply ..\dhcw-service-factory\work\design-system\auto-complete\build\changes.patch
   ```
   Then review, commit and push it yourself. `git apply --check` first shows whether the patch applies cleanly. The patch starts with an *AI-generated* header: keep its `AI-assisted:` trailer in your commit message.

**AI supports professional judgement — it never replaces it or approves work.** Every skill has an owning DHCW discipline in [`context/skill-ownership.md`](context/skill-ownership.md) (`node .claude/skills/deliver-story/scripts/check-ownership.js` checks for stale source material), and agents escalate exceptions, conflicting guidance, design system gaps and high-risk decisions to a person (`**Blocking — escalate to <discipline>**`). Everything the agents make carries an *AI-generated draft* marker and a *Reviewed by* line: the person who uses, shares or commits an output is responsible for validating it and recording their name, role and date in *Reviewed by*. `status.js` lists drafts no one has reviewed yet. See [`docs/adr/`](docs/adr/) for why.

Each agent reads everything before it, so you can stop, edit a file by hand, and carry on.

## A whole screen: features

For a whole screen, for example "implement the session screen in WIS", say so when you start. The request clarifier sets it up as a **feature**, `work/wis/user-management/`. The story writer writes every scenario for the screen in `feature.feature`, and the team designs and reviews the whole screen once, as usual. Then:

> Ask the feature splitter to split `wis/user-management` into stories.

The feature splitter cuts it into small, independently deliverable stories, in slices, starting with the thinnest version a user could really use. Each gets its own folder, `work/wis/user-management/stories/look-up-users/`, with:

- `story.feature`: its scenarios, moved word for word from the feature;
- `story.md`: title, description and acceptance criteria to paste into Azure DevOps as a User Story under the Feature in `feature.md`;
- `wis-features.md` for WIS: the same scenarios in WIS SpecFlow style, for test automation.

Check nothing was lost: `node .claude/skills/split-feature/scripts/coverage.js work/wis/user-management`. For a product built in the design system, each story then goes to the component builder and the component tester with its own folder: `setup-workspace.js wis/user-management/stories/look-up-users`.

## Send the design to someone

> Ask the prototype bundler to share `design-system/auto-complete`.

The `share-prototype` skill bundles every wireframe page and state into **one HTML file** that opens offline, with a page picker and the click-throughs still working, and for a design system component, a showcase page with a working demo and a gallery of its states:

```
node .claude/skills/share-prototype/scripts/bundle.js work/design-system/auto-complete
node .claude/skills/share-prototype/scripts/check.js work/design-system/auto-complete/share/auto-complete-wireframes.html
```

The files go in `work/<area>/<name>/share/`. It runs as part of the pipeline after the accessibility review; run it again if the design changes.

## Wireframes

The wireframe builder writes a page definition, `work/<area>/<name>/wireframes/pages.js`, and the kit builds the HTML from it:

```
node .claude/skills/wireframes/scripts/build.js work/design-system/auto-complete/wireframes/pages.js
node .claude/skills/wireframes/scripts/test.js work/design-system/auto-complete/wireframes
```

If the spec changes, edit `pages.js` and build again. Screenshots from the test go in `work/<area>/<name>/wireframe-shots/` (not tracked by git). Add `--ds <folder>` if the design system clone is somewhere else.

## What's in here

```
AGENTS.md                the shared rules every skill and agent follows
CLAUDE.md                imports AGENTS.md for Claude Code
docs/adr/                architecture decision records: why the factory works the way it does
GEMINI.md                workspace guidance for Google Antigravity
.agents/skills.json      points Antigravity at .claude/skills/ (one shared skill set)
.github/                 GitHub Copilot setup (copilot-instructions.md, agents/*.agent.md, prompts/*.prompt.md)
.claude/lib/             shared design-system checkout and file-URL helpers
.claude/skills/          one skill per job; each has its references/ and scripts/
  deliver-story/         pipeline order, review gates, work folder layout, status.js
  modernise-legacy/      legacy modernisation pipeline (converges into design & split)
  characterise-legacy/   legacy code archaeology + parity.js checker
  triage-legacy/         defect, quirk and obsolescence grill -> request.md
  onboard-product/  grill-request/  write-story/  map-journey/  content-design/
  design-pages/  wireframes/  accessibility-review/  clinical-safety-review/
  share-prototype/  apply-feedback/  prepare-translation/  split-feature/
  build-in-design-system/  test-in-design-system/
.claude/agents/          component-builder, component-tester, accessibility-checker, clinical-hazard-checker
.claude/hooks/           guards that stop the component builder and the component tester committing, pushing or editing outside build/
context/                 design system version pointer and product profiles (WIS, PRISM, _template)
work/                    one folder per story or feature (your inputs and their outputs; not tracked by git)
```
