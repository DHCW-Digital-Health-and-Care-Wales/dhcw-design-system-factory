# DHCW service factory

A set of Claude Code skills, and three agents, that design a DHCW digital service and then build and test it as a change to the design system: story, journey, page design, wireframes, accessibility review, code and tests. It uses the [DHCW design system](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system), so everything the agents produce is built from real components, tokens and guidance.

| Persona | Skill | Produces |
|---|---|---|
| Griff Grill (Requirements Coach) | `grill-request` | `request.md` |
| Gethin Gherkin (Story Writer) | `write-story` | `story.feature`, `brief.md` |
| Nia Navigation (Journey Designer) | `map-journey` | `journey.md` |
| Carys Copy (Content Designer) | `content-design` | `content.md` |
| Huw Eye (UI Designer) | `design-pages` | `ui-spec.md` |
| Wendy Wireframe (Wireframer) | `wireframes` | `wireframes/` |
| Ceri Contrast (Accessibility Checker) | `accessibility-review` (agent `ceri-contrast`) | `a11y-review.md` |
| Wendy Wireframe (Wireframer) | `share-prototype` | `share/<id>-wireframes.html`, and `share/<id>-prototype.html` for a component: one file to email |
| Ffion Feature (Feature Splitter) | `split-feature` | `feature.md`, and per story `stories/ST-nnn/story.feature`, `story.md`, `wis-features.md` (WIS) |
| Sion Sass (Component Developer) | `build-in-design-system` (agent `sion-sass`) | code in `build/design-system/`, `build/dev-notes.md` |
| Tesni Test (Quality Assurer) | `test-in-design-system` (agent `tesni-test`) | tests in the copy, `build/qa-report.md` |

The rules they all follow are in [`AGENTS.md`](AGENTS.md). The order, review gates and folder layout are in the `deliver-story` skill; ask for it to run or resume a story end to end. You can still ask for a persona by name and the matching skill applies.

**Sion and Tesni never commit or push.** They work in a fresh copy of the design system inside `work/<story-id>/build/`, never in your own clone. A person reviews the patch they produce and applies it. Hooks in `.claude/hooks/` block git writes, `gh`, publishing, and writes outside `work/`.

## Set up

1. Clone this repository next to your design system clone, so the folders sit side by side:
   ```
   GitHub\
     dhcw-service-factory\
     nhsw-component-library\      (the design system)
   ```
2. Check [`context/dhcw-design-system.md`](context/dhcw-design-system.md) for which design system version and rules location the agents use.
3. Install **Git** and **Node 22** (the design system's version). In the design system clone run `npm ci` once. Wendy's wireframe scripts and Ceri's browser checks use the packages in `..\nhsw-component-library\node_modules`, including Playwright (run `npx playwright install chromium` if the browser is missing). On Windows PowerShell, use `npm.cmd` and `npx.cmd` if scripts are blocked.
4. Ceri can alternatively use Python: `pip install playwright`, then `playwright install chromium`.
5. Check the safety hooks work: `node .claude/hooks/test-hooks.js` should end with all checks passing.
6. The agents need **Claude Code**. Open it in this folder and run `/agents` to confirm the three agents are listed, and `/skills` for the skills.

## Start with Griff

For anything new, just say what you want in Claude Code, for example "I need a way to stop reports being published twice". The `grill-request` skill (Griff Grill, Requirements Coach) grills you in a few short rounds of multiple-choice questions, with a suggested answer each time, then writes `work/<story-id>/request.md` for you to check. Every other agent works from that file. Say "good enough" to stop early.

## Try it with a spec

If you already have a complete spec, skip Griff and save it yourself.

1. Create a folder for the work and save your spec in it:
   ```
   work\ST-001\request.md
   ```
2. In Claude Code, ask for the first step:
   > Ask Gethin Gherkin to write the story for `work/ST-001/request.md`.
3. Read his story and answer his open questions. This is the point where changes are cheapest.
4. Carry on down the line, one agent at a time:
   > Ask Nia Navigation to map the journey for ST-001.
   >
   > Ask Carys Copy to write the content for ST-001.
   >
   > Ask Huw Eye to design the pages for ST-001.
   >
   > Ask Wendy Wireframe to build the wireframes for ST-001.
   >
   > Ask Ceri Contrast to review ST-001.
5. Open `work/ST-001/wireframes/index.html` in a browser to click through the design, and review the design before anyone builds it.
6. Make the working copy of the design system, then ask for the build:
   ```
   node .claude/skills/build-in-design-system/scripts/setup-workspace.js ST-001
   ```
   > Ask Sion Sass to build ST-001.
   >
   > Ask Tesni Test to test ST-001.

   Defects Tesni finds go back to Sion, and they repeat until Tesni reports the work is ready. Ceri then audits the built component, Huw checks it against his spec and Carys checks its wording.
7. Review the result. `work/ST-001/build/changes.patch` holds every change and `qa-report.md` says what was tested. Apply it to your own clone when you are happy:
   ```
   cd ..\nhsw-component-library
   git checkout -b my-branch
   git apply ..\dhcw-service-factory\work\ST-001\build\changes.patch
   ```
   Then review, commit and push it yourself. `git apply --check` first shows whether the patch applies cleanly.

Each agent reads everything before it, so you can stop, edit a file by hand, and carry on.

## A whole screen: features

For a whole screen, for example "implement the session screen in WIS", say so when you start. Griff sets it up as a **feature**, `work/FT-001/`. Gethin writes every scenario for the screen in `feature.feature`, and the team designs and reviews the whole screen once, as usual. Then:

> Ask Ffion Feature to split FT-001 into stories.

Ffion cuts it into small, independently deliverable stories, in slices, starting with the thinnest version a user could really use. Each gets its own folder, `work/FT-001/stories/ST-020/`, with:

- `story.feature`: its scenarios, moved word for word from the feature;
- `story.md`: title, description and acceptance criteria to paste into Azure DevOps as a User Story under the Feature in `feature.md`;
- `wis-features.md` for WIS: the same scenarios in WIS SpecFlow style, for test automation.

Check nothing was lost: `node .claude/skills/split-feature/scripts/coverage.js work/FT-001`. For a product built in the design system, each story then goes to Sion and Tesni with its own folder: `setup-workspace.js FT-001/stories/ST-020`.

## Send the design to someone

> Ask Wendy Wireframe to share ST-001.

The `share-prototype` skill bundles every wireframe page and state into **one HTML file** that opens offline, with a page picker and the click-throughs still working, and for a design system component, a showcase page with a working demo and a gallery of its states:

```
node .claude/skills/share-prototype/scripts/bundle.js work/ST-001
node .claude/skills/share-prototype/scripts/check.js work/ST-001/share/ST-001-wireframes.html
```

The files go in `work/<id>/share/`. It runs as part of the pipeline after the accessibility review; run it again if the design changes.

## Wireframes

Wendy writes a page definition, `work/<story-id>/wireframes/pages.js`, and the kit builds the HTML from it:

```
node .claude/skills/wireframes/scripts/build.js work/ST-001/wireframes/pages.js
node .claude/skills/wireframes/scripts/test.js work/ST-001/wireframes
```

If the spec changes, edit `pages.js` and build again. Screenshots from the test go in `work/<story-id>/wireframe-shots/` (not tracked by git). Add `--ds <folder>` if the design system clone is somewhere else.

## What's in here

```
AGENTS.md                the shared rules every skill and agent follows
CLAUDE.md                imports AGENTS.md for Claude Code
.claude/skills/          one skill per job; each has its references/ and scripts/
  deliver-story/         pipeline order, review gates, work folder layout
  grill-request/  write-story/  map-journey/  content-design/  design-pages/  wireframes/
  accessibility-review/  share-prototype/  split-feature/  build-in-design-system/  test-in-design-system/
.claude/agents/          sion-sass, tesni-test, ceri-contrast
.claude/hooks/           guards that stop Sion and Tesni committing, pushing or writing outside work/
context/                 design system pointer and the PRISM UI notes
work/                    one folder per story or feature (your inputs and their outputs; not tracked by git)
```
