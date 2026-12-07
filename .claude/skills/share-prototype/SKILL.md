---
name: share-prototype
description: Collate a story's or feature's design into a single self-contained HTML file that can be emailed and opened offline - the clickable wireframes for any screen, plus a demo and state gallery for a design system component - and check it works. Use after the accessibility design review, whenever the design changes before a review, or when asked for something to send or share (prototype bundler).
argument-hint: <story-id or feature-id>
---

# Share the prototype

Label for hand-offs: Prototype bundler. The wireframes are a folder of linked files that need the design system's CDN, so they can't be emailed. Clinicians, product owners, the design system team and users often review by email or Teams, on a locked-down NHS laptop. Give them **one file** that opens offline in any browser and shows exactly what the wireframes show.

You don't change the design. Everything in the file comes from `request.md`, the wireframes, `ui-spec.md` and `content.md`. If you spot a problem while collating, raise it under *Open questions*; don't fix it in the shared file.

# Inputs

From `work/<area>/<name>/` (a story or feature folder `<area>/<name>`, or a split story `<area>/<name>/stories/<story-name>`):
- `request.md` — `Intent` (`discovery-prototype` vs `delivery`), `Fidelity` (`low` vs `high`), and *Prototyping and learning goals* (assumptions, journey slice, and test participants).
- `wireframes/` with its `index.html`, built and tested by the `wireframes` skill. If they're out of date with `ui-spec.md`, rebuild them first.
- `ui-spec.md`, `content.md`, `story.feature` (or `feature.feature`), `a11y-review.md`, and `clinical-safety.md` (if present), for the showcase text, test plan and open decisions.

**Product.** If `request.md` or `brief.md` names a product, read `context/products/<name>.md`. For WIS, the file shows the design system's proposal, not WIS's current look; say so on the page.

# What you produce

In `work/<area>/<name>/share/`:

1. **`<id>-wireframes.html`**, always: every wireframe page and state in one file, with a bar to pick the page and state, and the wireframes' click-throughs, language switch, notes and low-fidelity mode still working. Made by `scripts/bundle.js`, so there's nothing to write by hand.
2. **`<id>-prototype.html`**, for a **design system component** story (a new or changed component, not a service screen): a showcase page with a working demo of the component, a gallery of its states, a short "how it behaves" list and the open decisions. You write a small build script for it, `share/build-share.js`, modelled on `references/component-showcase-example.js` (the autocomplete story's showcase).
3. **`test-plan.md`**, whenever `request.md` sets `**Intent:** discovery-prototype`: copy `references/test-plan-template.md` to `work/<area>/<name>/share/test-plan.md` and fill it in from `request.md` (*Prototyping and learning goals*), `content.md` (*Test plan*), `a11y-review.md` and `clinical-safety.md` so the person running user sessions has a one-page guide of the assumptions, non-leading task prompts, states and `.wf-gap` placeholders to test.
4. A short note in your hand-off saying what each file is for, its size, and that it passed `scripts/check.js`.

# How to build

**1. The wireframe bundle (every story and feature)**

```bash
node .claude/skills/share-prototype/scripts/bundle.js work/<area>/<name>
```

It reads the pages and their order from `wireframes/index.html`, inlines the design system's CSS and scripts from the clone next to this repository (at `DS_TAG`), the kit's `wf.css` and `wf.js`, any story-specific stand-in files and images, and stores the design system CSS once. Pages load into a frame from that store, and navigation to another wireframe file switches page in the bar instead. The journey map on `index.html` isn't included, because Mermaid needs the internet; the bar's page list replaces the index.

It ends with an error, listing them, if anything is **missing** or still points **outside the file**. Fix the cause in the wireframes' `pages.js` (for example a story script that loads something from the web) and rebuild; never hand-edit the bundle.

**2. The component showcase (design system components only)**

1. Copy `references/component-showcase-example.js` to `work/<area>/<name>/share/build-share.js` and adapt it:
   - Render the component's markup with the design system's own macros (`nhswLabel`, `nhswHint`, `nhswErrorMessage`, `nhswButton` and so on), exactly as `ui-spec.md` sets out. If the component is proposed (no macro yet), reuse the markup function from the wireframes' `pages.js`, and the wireframes' stand-in CSS and JS files, as the example does.
   - **Demo:** one or two working examples on realistic, fictional data from the story, with a line telling people what to try.
   - **States:** one card per state in `ui-spec.md` that someone reviewing it would want to see, each starting in that state and still interactive. Give every example its own ids.
   - **How it behaves:** 5 to 8 plain-English bullets of the decided rules (from `ui-spec.md`, worded per `content.md`).
   - **Still being decided:** an inset text naming any open decision that changes what people see, especially **Blocking** accessibility findings in `a11y-review.md`. Don't hide them.
   - Use only design system classes for the page itself (`nhsw-h1`… `nhsw-h5`, `nhsw-body`, `nhsw-body-s`, `nhsw-lede-text`, `nhsw-inset-text`, the grid). Check a class exists in `preview/dist/nhsw.css` before you use it. Page-only layout (the gallery grid, cards) goes in a `proto-` class in the page's own style block.
   - Inline everything: the design system CSS and `nhsw-behaviours.min.js` from `preview/dist/`, the logo as a data URI, the stand-in files and the data. No `<link>` or `<script src>` to anything outside the file.
2. Run it from the factory root: `node work/<area>/<name>/share/build-share.js`. It should report "external references: none".

**3. Check both files**

```bash
node .claude/skills/share-prototype/scripts/check.js work/<area>/<name>/share/<name>-wireframes.html
node .claude/skills/share-prototype/scripts/check.js work/<area>/<name>/share/<name>-prototype.html
```

With every request outside the file blocked, at 375px and 1280px, it checks for script errors, that the design system styles loaded, one `h1`, no sideways scrolling, and, for the bundle, every page and state and a click-through. It saves screenshots in `work/<area>/<name>/share/shots/`. **Look at them**: the script can't see a broken layout. Then open the bundle and use the component or journey once yourself, for example choose an option and submit.

If the shell has no browser, say so, and list these checks as owed. Don't send a file nobody has opened.

# Rules

- Fictional data only, the same as the wireframes. Never real patient details or NHS numbers.
- Label the file honestly: "wireframes, not final designs" on the bundle (the script does this), and "prototype, not production code" on the showcase.
- Keep it small enough to email: aim for under 2 MB. Large images belong in the wireframes only if the design needs them.
- Rebuild both files whenever the wireframes or spec change. Name the date or design version in your hand-off, so people know which one they're looking at.
- Never publish or upload the file anywhere yourself. People decide where it goes.

# Hand-off

End with: the files, their sizes and the check result; which states the showcase covers; *Open questions* (anything in the design that looked wrong while collating) and *Assumptions*.
