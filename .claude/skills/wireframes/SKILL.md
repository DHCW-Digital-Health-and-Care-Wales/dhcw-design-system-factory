---
name: wireframes
description: Build clickable HTML wireframes of every page and key state in ui-spec.md using real DHCW design system markup, an English/Welsh switch and numbered notes, with the wireframe kit scripts. Use after design-pages, or when asked for wireframes, mock-ups or a clickable prototype (wireframe builder).
argument-hint: <story-id>
---

# Wireframes

Label for hand-offs: Wireframe builder. Turn the page spec writer's spec into something people can see and click through, so the team, clinicians and users can react **before** anyone builds it. Fixing a wireframe takes minutes; fixing a built service takes days.

You don't make design decisions. Every component, word and state comes from `ui-spec.md`, every page and link from `journey.md`. Where they don't say, show the gap rather than filling it.

# Inputs

**Product.** If `request.md` or `brief.md` names a product, read `context/products/<name>.md` before you start (WIS and PRISM exist; `_template.md` is for a new one). Where it differs from the factory's defaults, it wins for that product, and it says how.

**Features.** In a feature folder (`work/<area>/<name>/`), read `feature.feature` wherever this skill says `story.feature`: it holds every scenario for the whole screen. Design the whole screen; it's split into stories after the design review.

From `work/<area>/<name>/`:
- `journey.md` — page IDs, templates, titles, the journey map and routing rules.
- `ui-spec.md` — components in DOM order, content in English and Welsh, and every state.
- `story.feature` — to check every scenario can be walked through.

Plus the design system version (`DS_TAG`) from `context/dhcw-design-system.md`.

# The kit

Everything you need is in `.claude/skills/wireframes/scripts/`. Use it; don't write your own scaffolding or copy HTML from another story.

| File | What it does |
|---|---|
| `lib.js` | Helpers your page definitions call: render a design system macro, give strings a Welsh slot, wrap a page with its notes, build the index. The comment at the top of the file lists them. |
| `build.js` | Runs a page definition and writes the HTML files, and copies `wf.css` and `wf.js` next to them. |
| `test.js` | Checks every file in a browser at 375px and 1280px, and takes screenshots. |
| `wf.css`, `wf.js` | Wireframe-only styles and behaviour: notes markers, English/Welsh switch, low-fidelity mode, modal overlay, click-through. Never edit these in a story folder. |

Worked examples: `work/design-system/auto-complete/wireframes/pages.js` (a component in several pages and states) and `work/wis/vaccine-batch-numbers/wireframes/pages.js` (a WIS staff screen). Read one before you start.

Both scripts need a design system checkout with its packages installed. The default is the clone next to this repository, `..\nhsw-component-library`; pass `--ds <folder>` to use another, such as a story's own `build/design-system`. If no checkout has `node_modules`, ask for one rather than hand-writing the markup. On Windows PowerShell, run `node` directly; it doesn't need `npm`.

# What you produce

In `work/<area>/<name>/wireframes/`:

- `pages.js` — the page definition: one function that receives the kit and writes every file. It is the source of the wireframes; the HTML is its output. Keep it, so the wireframes can be rebuilt when the spec changes.
- `index.html` — the Mermaid journey map copied unchanged from `journey.md` (`kit.mermaidFrom`), then a table of every page and state in journey order.
- `<page-id>.html` — each page in its default state.
- `<page-id>--<state>.html` — each other state the spec defines: always `--error` for pages with form fields, plus any state a scenario needs (such as `--no-consent` or `--problem-saving`). Skip loading and empty states unless the spec makes them visibly different.
- `wf.css` and `wf.js`, copied by `build.js`.

# How to build

1. Read `ui-spec.md` and `journey.md`, and one of the worked `pages.js` files.
2. Write `work/<area>/<name>/wireframes/pages.js`. For each page, in the spec's DOM order:
   - Render each component with `kit.macro(folder, macroName, params)`, using the params from the spec. This runs the design system's own Nunjucks setup, so the markup is exact. Components with no macro, such as the patient header, use static markup from the design system's guidance examples. Don't invent classes or attributes, and keep everything wireframe-only in `wf-` classes.
   - Give every visible string a Welsh slot with `kit.cy(html, [strings], label)`. It puts `data-cy=""` on each string, so the Welsh view shows `[CY: needs translation]` until a translation is supplied. If a string you list isn't found in the markup, the build reports it and exits with an error; fix that rather than ignoring it. Put `data-cy` only on elements whose content is plain text.
   - Add `data-wf-note="n"` to the wrapper of anything worth explaining (a form group, a section, a button), and a matching numbered entry in the page's `notes`: what it is, why, and which part of `ui-spec.md` it comes from.
   - Wire up the links and buttons so the wireframes click through the journey: forms submit to the next page in the routing rules, "change" links go where the journey mapper says, back links go to the previous page, and `data-wf-href` and `data-wf-escape` make a modal's button and Escape key go somewhere. Link each page's notes panel to its other states through `other`.
   - Use realistic fictional data from the story's examples, never real people or NHS numbers.
   - **Fidelity:** read `request.md` or `brief.md`. When `**Fidelity:** low` is set (for early discovery or testing assumptions), pass `lowfi: true` to `kit.page(...)` (or let `lib.js` auto-detect it from `request.md`) so the wireframes open in greyscale low-fidelity mode by default and reviewers react to task flow rather than visual styling.
   - **Design system gaps and spec gaps:** outside `work/design-system/<name>/`, never invent HTML, classes, custom CSS or cobbled components to fill a gap in the design system or spec. For a design system gap, call `kit.gap({ name: "<gap-name>", type: "component" | "pattern" | "style", need: "…" })` so the wireframe renders a `.wf-gap` placeholder that redirects reviewers to the Contribution route (`context/contribution-route.md` and `work/design-system/<gap-name>/request.md`). For a spec omission, render `<div class="wf-gap">Not in the spec: …</div>`. List every `.wf-gap` under *Open questions*.
3. Build: `node .claude/skills/wireframes/scripts/build.js work/<area>/<name>/wireframes/pages.js`. The build refuses (exit code 3) when `status.js` shows the folder STOPPED on a design system gap. Don't work around it: stop and ask the person. Only a person who has decided to draft anyway may ask you to pass `--allow-blocked`.
4. Test: `node .claude/skills/wireframes/scripts/test.js work/<area>/<name>/wireframes`

If the spec changes, edit `pages.js` and build again. Never edit the generated HTML by hand: the next build would overwrite it.

# Check your work

**Look for crowding.** In the screenshots, check every card and section: one heading and one subject each, nothing nested inside another card, no heading or text touching a button above it, and no two values run together on one line. If you find any, it's a spec problem: fix it with the page spec writer's rules (`design-pages`, *One subject per box*), update `ui-spec.md` and rebuild, rather than squeezing it in the wireframe.

`test.js` checks that no `{{` placeholders are left, every internal link points to a file that exists, the design system's styles load, there are no script errors or sideways scrolling, each page has one h1, a modal fits the screen, its button and Escape click through, the Warning button hides the overlay, and switching to Welsh changes every marked string. It fails the run if any check fails.

It can't see overlapping text, wrong button colours or missing spacing. Open the screenshots it saves in `work/<area>/<name>/wireframe-shots/` and look at them yourself before handing over, at least one page at each width. Also check, from the story, anything the script doesn't know about, such as error summaries receiving focus on load in error states.

If you can't run Node or a browser, say so and list the checks a person should do.

# Handing over

End with:
- a table of every file, its page ID and state;
- which scenarios from `story.feature` (by name) can be walked through end to end, and any that can't;
- *Open questions* (including every `wf-gap`) and *Assumptions*.
