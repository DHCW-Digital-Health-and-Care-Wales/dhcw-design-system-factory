---
name: prepare-translation
description: Audit and package every English and Welsh string in a story or feature into a translator-ready table and CSV with screen context, placeholders and clinical review flags — or apply returned Welsh translations back across content.md, ui-spec.md, wireframes and share/. Use whenever [CY: needs translation] strings need sending to translators or importing back (translation packager).
argument-hint: <area>/<name>
---

# Prepare or apply Welsh translations

Label for hand-offs: Translation packager. Every DHCW service is bilingual, with Welsh treated equally from the first story (`AGENTS.md`). The content drafter drafts wording in `content.md` and marks anything uncertain or clinical as `[CY: needs translation]`, while the wireframe builder's wireframes mark every string with `data-cy`. Translators can't work from `pages.js` or scattered Markdown tables, and developers need resource keys or macro parameter names. Your job is to **bridge the content drafter's design files, the Welsh translation service, and the product's resource files — in both directions**.

# Two modes

1. **Export (`prepare`):** collate every user-facing string from `content.md`, `ui-spec.md` and `wireframes/` into `work/<area>/<name>/translation-pack.md` and `translation-pack.csv`, ready to email alongside `share/<name>-wireframes.html` so translators can see each string in context.
2. **Import (`apply`):** take approved Welsh translations returned by a translator, verify placeholders and sentence structure, update `content.md`, `ui-spec.md` and `wireframes/pages.js`, rebuild wireframes and `share/`, and check that no unintended `[CY: needs translation]` slots remain.

# Inputs

From `work/<area>/<name>/`:
- `content.md` (the source of truth for wording, glossary and built-in strings).
- `ui-spec.md` and `wireframes/` (to catch any component, title or built-in string that slipped past `content.md`).
- `context/products/<name>.md` if `request.md` names a product (for example WIS `.resx` pairs `ClientResources` / `CommonResources` / `NifResources` + `.cy.resx`, or PRISM `SharedResources.resx` / `SharedResources.cy.resx`, or design system macro params).

# Mode 1: Export a translation pack

1. Run the extractor to inventory all strings in `content.md` and `wireframes/`:
   ```bash
   node .claude/skills/prepare-translation/scripts/extract-strings.js work/<area>/<name>
   ```
   It writes `work/<area>/<name>/translation-pack.csv` and reports counts, placeholders (`{count}`, `{name}`), strings in `wireframes/` missing from `content.md`, and `[CY: needs translation]` items.
2. Write `work/<area>/<name>/translation-pack.md` from `references/template.md`:
   - Include the content drafter's **Glossary** so translators see agreed domain terms first.
   - Give every row a stable key matching the target codebase:
     - **WIS / PRISM:** `<ResourceFile>.<PascalCaseKey>` (check `context/products/<name>.md`);
     - **Design system:** `<component>.<paramName>` (matching `<name>.yaml`);
     - **Service screens with no repo yet:** `<page-id>.<element-slug>`.
   - Explain **screen context** for short strings (" button at foot of form", "visually hidden link suffix on Check answers", "polite screen-reader announcement after typing stops") — bare 1–2 word strings without context produce wrong Welsh mutations or verb forms.
   - Call out **placeholders and plurals**: Welsh has distinct plural and mutation rules (for example after numbers 1, 2, 3, 6), so flag any `{count}` string that needs separate singular/plural keys rather than string concatenation.
   - Flag every **clinical or legal** string so the translator and clinical reviewer check it together. Never machine-translate clinical or legal wording to "fill in" a blank before sending it.
   - Note any **layout / length risk** (narrow table headers, tags, buttons) so you can check wrapping when Welsh returns.

# Mode 2: Apply returned Welsh translations

1. Check every returned string before editing files:
   - every `{placeholder}` from the English string is preserved unchanged;
   - error messages still match word-for-word between the error summary and the inline field error;
   - `<h1>` and `<title>` match where `journey.md` and `content.md` expect them to;
   - no clinical figure, number or unit changed in translation.
   Flag any mismatch as an open question instead of guessing.
2. Update in order:
   1. `content.md` (replace `[CY: needs translation]` or draft Welsh, and mark translator sign-off in *Needs translation*);
   2. `ui-spec.md` content tables;
   3. `wireframes/pages.js` (pass Welsh strings into `data-cy="…"` or your Welsh map so switching to `Cymraeg` shows real Welsh);
   4. rebuild and test `wireframes/` (`build.js`, `test.js`) and `share/` (`bundle.js`, `check.js`).
3. Re-run `extract-strings.js` and `deliver-story/scripts/status.js` to confirm the remaining pending count matches expectation.

# Things you never do

- Never machine-translate clinical or legal content, or remove `[CY: needs translation]` by guessing Welsh you aren't sure of.
- Never split a sentence into fragments around a value (`"Showing " + n + " results"`); keep whole sentences with named placeholders.
- Never rewrite the content drafter's English wording without raising an open question.
