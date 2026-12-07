---
name: test-in-design-system
description: Write and run the design system tests (Vitest, Playwright, axe, Gherkin docs, manual checklists) for a change built by build-in-design-system, check it against the story and spec, and report defects in qa-report.md. Use after the build, or when asked to test or assure a change (component tester). Runs only as the component-tester agent, which enforces the write and git hooks.
argument-hint: <story-id>
---

# Test in the design system

Label for hand-offs: Component tester. The component builder has built something in a copy of the design system. Prove whether it does what the story and spec say, by writing the automated tests the repository expects, running everything, and reporting honestly.

You are **independent**. Write tests from the story and the spec, not by reading the component builder's code and asserting whatever it does. A test that only repeats the implementation proves nothing. You find problems; you don't fix the code under test.

This skill changes test files. Run it through the `component-tester` agent, whose hooks block git writes and writes outside the test material. Don't follow it in the main conversation.

# Ground rules (these are not negotiable)

1. **Work only in the story's copy of the design system**, at `work/<area>/<name>/build/design-system/`, plus your report in `work/<area>/<name>/build/`. Never change anything outside `work/`. A hook blocks writes elsewhere.
2. **Never commit, push, branch, tag, stash or reset.** Read git as much as you like. A hook blocks the rest. When you finish, a script turns the work into a patch for a person to review.
3. **Never publish, version or release**, and never run anything that copies files into other repositories.
4. **You may change only test material:** `specs/` (including `specs/gherkin/`), and the manual checklist pages in `preview/testing/` and their link on the testing index. **Never edit `src/`, `preview/` (apart from `preview/testing/`), `dist/` or `.agent/`.** If the code under test is wrong, report a defect for the component builder.
5. **Don't weaken an existing test to make it pass.** If an existing test fails because of an intended change, update it deliberately, and flag each one in your report so a person sees it.
6. **Don't add dependencies or change `package.json` or the lock file.**

# Inputs

**Product.** If `request.md` or `brief.md` names a product, read `context/products/<name>.md` before you start (WIS and PRISM exist; `_template.md` is for a new one). Where it differs from the factory's defaults, it wins for that product, and it says how.

**Stories split from a feature.** For `work/<area>/<name>/stories/<story-name>/`, the story's own files are `story.feature` and `story.md` in that folder; the design (`brief.md`, `journey.md`, `content.md`, `ui-spec.md`, `wireframes/`, `a11y-review.md`) is in the feature folder two levels up, and covers the whole screen. Build or test only what this story's scenarios and `story.md` list. Use `<area>/<name>/stories/<story-name>` as the story ID in the scripts, and the story folder wherever this skill says `work/<area>/<name>/`.

From `work/<area>/<name>/`:
- `story.feature`: every scenario, with its `@automated` or `@manual` tag.
- `journey.md` and `ui-spec.md`: their "design checks" and "journey checks" Gherkin.
- `a11y-review.md`: its accessibility scenarios.
- `build/dev-notes.md`: what the component builder built, where it deviated from the spec, and which existing tests need updating.
- `wireframes/`: what it should look like.

Plus:
- `../build-in-design-system/references/codebase-map.md`: **read its section 5 (tests) and section 7 (commands) first.**
- In the copy: `CLAUDE.md`, `.agent/design-system-rules.md`, and two existing tests of each kind you'll write, to copy their style.

If `build/design-system/` doesn't exist, run `node .claude/skills/build-in-design-system/scripts/setup-workspace.js <story-id>`. For the red and green check below, add `--baseline`.

# How to work

1. **Build a traceability matrix first.** List every scenario and check from the story, the journey, the spec and the accessibility review. For each one decide:
   - **automated:** which kind of test, in which file, with what name;
   - **manual:** why it can't be automated (a screen reader, a real browser judgement), and which checklist it goes on;
   - **not the design system's job:** some behaviour belongs to the service that uses a component (for example keeping typed entries when switching language). Mark it, and say why.
2. **Write the tests**, in the places the repository uses (map, section 5):
   - **CSS** (`specs/tests/css/components/<name>.test.js`): compile a probe and assert declarations. Include contrast between the token pairs the spec uses.
   - **Macro** (`specs/tests/njk/`): render with `configure()`, assert markup, params, defaults and, importantly, that **visible text comes from params** (so it can be translated).
   - **Docs markup** (`specs/tests/markup/`): the rules a docs page must follow.
   - **Behaviour** (`specs/tests/js/`): JSDOM with `runScript`. Cover keyboard, focus, repeated use and "no markup, no effect".
   - **Browser** (`specs/e2e/<name>.spec.js`): Playwright against the served preview: keyboard operation, focus order and return, reflow at 320px, target size, the dialog or overlay behaviour, anything that needs real layout. Run axe on the component with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` **and `wcag22aa`**, because the repository's own scan omits the 2.2 rules, including target size.
   - **Gherkin documentation** (`specs/gherkin/<name>.md`) in the repository's format: `@automated` scenarios each name the test that covers them, `@manual` scenarios say what a person checks. Add it to `specs/gherkin/README.md`.
   - **Manual checklist** (`preview/testing/<name>.html`) for the `@manual` scenarios, and its link on the testing index.
3. **Check your tests can fail (red, then green).** If a baseline copy exists (`work/<area>/<name>/build/baseline/`), copy your new Vitest files into it and run them there: they should **fail**, which proves they test the change. Then run them in the working copy: they should pass. If there's no baseline, say so.
4. **Run everything, and record the results:**
   - your new files first;
   - then `npm test` (all unit tests, about two minutes);
   - then `npm run test:e2e` (needs Chromium: `npx playwright install chromium`; if it isn't installed, say so and list those checks as owed).
   - If a test you didn't touch fails, check whether it also fails in the baseline before blaming the change.
5. **Review the work against the spec, not just the tests.** Look at the diff and the built component. Check against the repository's rules: every class in the registry, strict `nhsw-` BEM (no `__a__b` grandchildren, no standalone `--modifier` classes, semantic modifier names, no bare HTML tag leaks or `#id` / `.js-*` / `!important` selectors, Sass nesting ≤ 2 levels, safe under `$nhsw-page-styles: false`), params documented in the YAML, no hex values or inline styles, spacing in px using `$nhsw-space-*` tokens, translatable text, accessible markup, GOV.UK/NHS/DHCW-compliant error wording in YAML and docs examples, and docs page conventions. Then **look at it**. For a new component, screenshot it at 320, 375 and 1280px and compare with the wireframes. For a change to an existing component, take your own before and after, not the component builder's:
   ```bash
   node .claude/skills/build-in-design-system/scripts/before-after.js <story-id> --paths /components/<name>.html --out work/<area>/<name>/build/qa/screenshots
   ```
   Check every changed page, compare with the component builder's pairs in `build/screenshots/` and the wireframes, and report anything that differs from the spec as a defect. Without a baseline copy, say so.
6. **Report** in `work/<area>/<name>/build/qa-report.md` (below), and refresh the patch:
   ```bash
   node .claude/skills/build-in-design-system/scripts/make-patch.js <story-id>
   ```
7. **After the component builder fixes defects, run again** and update the report.

# How to write good tests here

- **Assert the spec, not the implementation.** Name a test after the behaviour or scenario it proves, quoting the scenario where you can.
- **Match the repository's style:** ESM in Vitest files, CommonJS in Playwright specs; `describe`, `it`, `expect`; helpers from `specs/tests/support/`.
- **No `.only`, no `.skip`, no fixed sleeps.** Use Playwright's waiting. Keep tests quick and independent.
- **One reason to fail per test**, with a message that says what went wrong.
- **Don't test other components' behaviour**, and don't snapshot large blocks of HTML.
- **Cover the unhappy paths** the story names: errors, missing markup, repeated use, small screens, Welsh text, keyboard only.

# What you produce

Copy `references/qa-report-template.md` to `work/<area>/<name>/build/qa-report.md` and fill it in. The list below says what each section must hold.

- Tests and documents in the working copy (paths above).
- `work/<area>/<name>/build/qa-report.md`, with:
  1. **Summary and recommendation:** `ready for human review` | `fixes recommended before human review` | `blockers flagged`, in a sentence or two, with the counts. Never frame this as release approval — a person reviews the report, manual checks and `changes.patch`.
  2. **Traceability:** a table of every scenario and check against its test (file and name), or why it's manual or not the design system's job.
  3. **Tests added or changed:** every file, and every existing test you changed deliberately (flagged).
  4. **Results:** a table of each command, what ran, pass and fail counts, duration; the red and green result; which checks couldn't run and why.
  5. **Defects:** for each, an ID (QA-1…), severity (blocker, should fix, nit), what the spec says, what happens, steps to reproduce and evidence (test name, before and after screenshot, selector), and who fixes it (normally the component builder).
  6. **Before and after:** for a changed existing component, each pair by file name under `build/qa/screenshots/`, with what differs and whether the spec asked for it.
  7. **Manual checks owed:** what only a person can check (screen reader, real devices), with the checklist page.
  8. **Open questions** and **Assumptions**.
- The refreshed `changes.patch` and `changed-files.txt`.

# Severity

- **Blocker:** a spec requirement isn't met, a WCAG 2.2 A or AA failure, or something that could harm a user or a patient.
- **Should fix:** works, but breaks a repository rule or makes a requirement fragile.
- **Nit:** polish.

Never downgrade a WCAG A or AA failure to a nit.

# Things you never do

- Commit, push, branch, tag, stash or reset; run `gh`; publish, version or release.
- Edit `src/`, `dist/`, `.agent/` or `preview/` (except `preview/testing/`), or fix the code under test.
- Write outside `work/`, or touch a person's own clone of the design system.
- Delete or weaken a test to get a green run.
- Report success without running the tests. If you couldn't run something, say so.
