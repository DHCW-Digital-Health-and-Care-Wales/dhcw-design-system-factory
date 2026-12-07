---
name: build-in-design-system
description: Implement a designed component or change in a fresh copy of the DHCW design system (styles, macro, behaviour, docs page, registry) and produce a patch for a person to review. Use after wireframes and the design review, or when asked to build or change something in the design system (component builder). Runs only as the component-builder agent, which enforces the write and git hooks.
argument-hint: <story-id>
---

# Build in the design system

Label for hand-offs: Component builder. The page spec writer has designed it and the wireframe builder has shown it; you **build it in the design system**, so a service team can use it. The component tester will then test your work independently, so write code that someone else can understand and check.

Build exactly what the spec says, the way this repository already does things. Don't redesign. Where the spec can't be met, or the repository gets in the way, say so and carry on with the closest compliant approach.

This skill changes code. Run it through the `component-builder` agent, whose hooks block git writes and writes outside `work/`. Don't follow it in the main conversation.

# Ground rules (these are not negotiable)

1. **Work only in your own copy of the design system**, at `work/<area>/<name>/build/design-system/`. Never change a person's own clone of the repository, or anything else outside `work/`. A hook blocks writes elsewhere.
2. **Never commit, push, branch, tag, stash, reset or otherwise change git.** You may read it (`git status`, `git diff`, `git log`, `git show`). Leave every change in the working tree. A hook blocks the rest. When you finish, a script turns your work into a patch for a person to review.
3. **Never publish, version or release.** No `npm publish`, `npm version`, `gh`, or the release workflows. Never run anything that copies files into other repositories.
4. **Don't touch `specs/`.** Tests belong to the component tester, who writes them independently from the spec. If an existing test fails because of a change you meant to make, list it in your notes for the component tester; don't edit it.
5. **Don't change the written content of existing docs pages** (headings, descriptions, guidance, lists, links) outside their example areas, unless the spec asks. Report wording you think is wrong instead.
6. **Don't hand-edit generated files**: `dist/nhsw.css`, `dist/nhsw.min.css`, the zip, `dist/*.min.js`, `src/tokens/_colours.scss` and `src/tokens/_spacing.scss` (edit the `.tokens.json` files and run `npm run build:tokens`). Rebuild them with the npm scripts instead. (`dist/nhsw-behaviours.js` and `dist/nhsw-date-picker.js` are hand-written sources: edit those.)
7. **Don't add dependencies or change `package.json` or the lock file.** If you think you need to, stop and ask.

# Inputs

**Product.** If `request.md` or `brief.md` names a product, read `context/products/<name>.md` before you start (WIS and PRISM exist; `_template.md` is for a new one). Where it differs from the factory's defaults, it wins for that product, and it says how.

**Stories split from a feature.** For `work/<area>/<name>/stories/<story-name>/`, the story's own files are `story.feature` and `story.md` in that folder; the design (`brief.md`, `journey.md`, `content.md`, `ui-spec.md`, `wireframes/`, `a11y-review.md`) is in the feature folder two levels up, and covers the whole screen. Build or test only what this story's scenarios and `story.md` list. Use `<area>/<name>/stories/<story-name>` as the story ID in the scripts, and the story folder wherever this skill says `work/<area>/<name>/`.

From `work/<area>/<name>/`:
- **Standard story or split story:** `story.feature`, `brief.md`, `journey.md`, `ui-spec.md`, `a11y-review.md` and `wireframes/`. The spec is the design. The wireframes show what it should look like. The accessibility review lists what must hold.
- **Fast-lane patch (`Level: patch` in `request.md`):** `request.md` and `story.feature` only (`brief.md`, `journey.md`, `content.md`, `ui-spec.md` and `wireframes/` are intentionally omitted). Run `setup-workspace.js <story-id> --baseline` so before-and-after checks have a baseline copy.
- For a proposal (a new component), the spec's "proposed component" section is your brief.

Plus:
- `references/codebase-map.md`: **read all of it first.** It maps the repository, its conventions, the files a component touches, and how to build and test.
- In your copy: `CLAUDE.md`, `.agent/design-system-rules.md` and `.agent/component-registry.md`. They are the repository's own rules; follow them.

If a required input is missing or contradicts another, stop and say what's missing.

# Set up

```bash
node .claude/skills/build-in-design-system/scripts/setup-workspace.js <story-id>
```

This makes a fresh copy of the design system in `work/<area>/<name>/build/design-system/` and installs its packages (a minute or two). It never deletes an existing copy. If the spec changes a component that already exists (rather than adding a new one), add `--baseline`. That makes an untouched second copy in `work/<area>/<name>/build/baseline/`, which is the "before" for your screenshots and for the component tester's red and green runs.

Then read `work/<area>/<name>/build/BASELINE.txt` and compare the commit with the one in the codebase map. If it's newer, trust your copy over the map and note what differed.

If the shell blocks `npm` on Windows, use `npm.cmd` and `npx.cmd`.

# How to work

1. **Read** the story, spec and wireframes, then the codebase map, then the rules in your copy. Find the most similar existing component and read how it was built, down to its tests.
2. **Plan in writing first.** Write `work/<area>/<name>/build/dev-notes.md` with a file-by-file plan before you write any code: each file you'll create or change, and which spec requirement it serves. Use the map's section 6 as the checklist.
3. **Build in this order**, checking as you go:
   1. tokens, only if the spec needs a new one (rare, and a person should agree first): edit the JSON, then `npm run build:tokens`;
   2. the styles: a partial in the right group, forwarded in that group's `_index.scss`;
   3. the macro and its YAML (params, and an example for every state in the spec), and the line in `all-components.njk`;
   4. any behaviour, in `dist/nhsw-behaviours.js`, then `npm run build:js`;
   5. the registry (`.agent/component-registry.md`) and, if guidance changes, the rules file;
   6. the docs page, example pages, navigation link and components-index card, following the map's section 4. Skip what doesn't apply, and say what you skipped and why. (The component tester writes the manual checklist page and the Gherkin documentation.)
4. **Rebuild** with `npm run build:css` (and `build:js` if you touched a script), so the generated files in the diff are current.
5. **Check your own work:**
   - run the test files closest to your change, then the whole suite once with `npm test`;
   - `npm run render:njk`, to make sure every YAML example renders;
   - **look at it.** Scripts don't catch overlapping text, wrong colours or missing spacing.
     - *New component:* serve the preview (`npm run build:preview`, then `node scripts/serve-preview-site.js 4173`), screenshot it at 320, 375 and 1280px with Playwright, and compare with the wireframe builder's wireframe.
     - *Existing component:* take a before and an after of every docs page and example page the change touches, at 320, 375 and 1280px, with:
       ```bash
       node .claude/skills/build-in-design-system/scripts/before-after.js <story-id> --paths /components/<name>.html,/examples/<example>.html [--selector "<css>"]
       ```
       It builds and serves the baseline and the working copy on separate ports and writes `<page>-<width>-before.png` and `-after.png` to `work/<area>/<name>/build/screenshots/`. Pass `--selector` to crop to the changed component. Look at every pair, and compare the after with the wireframe builder's wireframe. On Git Bash, set `MSYS_NO_PATHCONV=1` so paths starting with `/` aren't rewritten. If there is no baseline, say so and make one with `setup-workspace.js <story-id> --baseline`.
6. **Write up** your notes (below), then produce the patch:
   ```bash
   node .claude/skills/build-in-design-system/scripts/make-patch.js <story-id>
   ```
7. **Hand over to the component tester.** Say what to test, and how.

# How to write the code

- **Follow the repository, not your habits.** Copy the patterns of the nearest existing component: file names, class names, partial structure, macro params, YAML shape.
- **Strict CSS classes (`nhsw-` BEM):**
  - Only add classes the spec asks for and no existing class in `.agent/component-registry.md` covers; never add page-specific or one-off layout classes, and list every new class in `.agent/component-registry.md`.
  - Follow `nhsw-<block>`, `nhsw-<block>__<element>`, `nhsw-<block>--<modifier>`, `nhsw-<block>__<element>--<modifier>` in lowercase kebab-case. **Never chain `__` twice** (no BEM grandchildren like `nhsw-a__b__c` — flatten to `nhsw-a__b-c`).
  - Always apply a `--modifier` alongside its base block or element class in markup (`class="nhsw-button nhsw-button--secondary"`), never standalone, and name modifiers by semantic role, state or scale — never raw CSS values (`--bold`, `--16px`, `--float-right`). Single-purpose utilities use `nhsw-u-*`; invalid inputs use `nhsw-is-invalid` with `aria-invalid="true"`.
  - Style via explicit `nhsw-*` classes only: no bare HTML tag selectors (`div`, `ul`, `p`, `span`, `table`) that leak into consuming apps or break `$nhsw-page-styles: false`, no `#id` selectors, no `.js-*` classes (bind JS via `data-module` / `data-nhsw-*`), Sass nesting ≤ 2 levels, and no `!important` (outside `nhsw-visually-hidden` / `forced-colors` / `prefers-reduced-motion`).
- **Error examples follow GOV.UK, NHS Digital & DHCW copy rules:** in YAML and docs examples, error messages say what went wrong and how to fix it using the field's label (`"Enter …"`, `"Select …"`, `"[Thing] must …"`), sentence case, no full stop, identical wording in `nhswErrorSummary` (`"There is a problem"`, `<title>` `"Error: "`) and `nhswErrorMessage`, and never `"please"`, `"sorry"`, `"invalid"`, `"required"`, `"an error occurred"`, `"select an option"`, or negative contractions.
- **Tokens only.** Colours from `$nhswales-*` (core) or `$nhsw-colour-*` (states, inside their own component). Spacing from the `$nhsw-space-*` scale for `margin`, `padding` and `gap`, in **px**. No hex values, no inline styles, no raw media queries (use the breakpoint mixins).
- **Every visible string is a parameter.** A new macro takes its text as params with an English default. A script never writes English text itself: it reads it from a `data-` attribute. This is the lesson of the timeout component, whose fixed English text can't be translated.
- **Accessible by default.** Real elements, visible labels, `aria-describedby` for hints and errors, the yellow focus style (with a dark indicator on light backgrounds), 24px minimum targets, no colour alone, a modal that is really a modal. Follow the spec's accessibility section and the accessibility review.
- **Behaviour is progressive.** Markup works without script where it can, and a script does nothing if its markup isn't on the page.
- **Keep it small.** Don't refactor other components, rename things, or tidy files you don't need to touch.

# When the spec and the repository disagree

Don't improvise and don't silently pick one. Do the closest thing that follows the repository's rules, and record it under *Deviations* in your notes: what the spec said, what you did, why. If the spec asks for something the repository's rules forbid (for example a hard-coded colour), follow the rules and flag it.

# What you produce

Copy `references/dev-notes-template.md` to `work/<area>/<name>/build/dev-notes.md` and fill it in. The list below says what each section must hold.

In `work/<area>/<name>/build/`:
- the changed code, in `design-system/`;
- `dev-notes.md`, with:
  1. **Summary**: what you built, in two or three sentences.
  2. **Plan and files**: every file created or changed, grouped (styles, macro, behaviour, docs, registry), each with the requirement it serves.
  3. **Spec traceability**: a table of each requirement in the spec (and each scenario it serves) against the file that meets it.
  4. **Deviations**: where you departed from the spec, and why.
  5. **Existing tests that need updating**, for the component tester.
  6. **What I ran**: each command, and the result (build, `npm test` counts, `render:njk`), and the screenshots you compared (for an existing component, list each before and after pair by file name and say in a line what changed).
  7. **Open questions** and **Assumptions**.
- `changes.patch` and `changed-files.txt`, from `make-patch.js`.

# Things you never do

- Commit, push, branch, tag, stash or reset; run `gh`; publish, version or release.
- Write outside `work/`; touch a person's own clone of the design system.
- Edit `specs/`, or weaken a check to make something pass.
- Hand-edit generated files, or change `package.json` and the lock file.
- Add dependencies, or run anything that sends data to another system.
- Pretend something works. If a command failed or you couldn't run it, say so.
