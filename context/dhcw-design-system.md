# DHCW design system — factory notes

Agents take the design system's rules from the DHCW repository itself, not from a copy kept here. This file records which version and location we use, and what's specific to this factory. The team and pipeline are described in `AGENTS.md`.

## Which version and where to read the rules

- **Release tag (`DS_TAG`):** `v1.4.0`, the latest release when this was set (2 December 2026). Releases moved from `v0.1.x` to `v1.x` in November 2026.
- **Repository:** `DHCW-Digital-Health-and-Care-Wales/dhcw-design-system` (https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system). It is public. The local folder next to this repository is called `nhsw-component-library`, an older name for the same repository.

**Read the rules in this order, and stop at the first that works:**

1. **The local clone** `..\nhsw-component-library`, next to this repository, when it is on `main` at the `DS_TAG` release or later. Fastest, and works offline. Claude Code may ask you to approve reading outside this folder, or start it with `--add-dir ..\nhsw-component-library`.
2. **Raw files from GitHub**, at the tag. Fetch these exact addresses:
   - `https://raw.githubusercontent.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/v1.4.0/.agent/design-system-rules.md` (tokens, type, spacing, templates, component guidance, accessibility, Welsh)
   - `https://raw.githubusercontent.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/v1.4.0/.agent/component-registry.md` (classes and modifiers)
   - `https://raw.githubusercontent.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/v1.4.0/src/components/<name>/<name>.yaml` (a component's macro params)
3. **Never fetch** `github.com/.../tree/...` or `github.com/.../blob/...` pages. They return page chrome, not the file. If a raw address returns 404, check the tag still exists at https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/tags, and use `main` in place of the tag only as a last resort, saying so.

- **Guidance site:** https://dhcw-digital-health-and-care-wales.github.io/dhcw-design-system/ decides *when to use* a component. The code decides *what exists*. The published site can lag the code.

When you upgrade the design system, change `DS_TAG` here and the tag in the three addresses above in the same change.

**For the development and test agents:** they don't use the sibling clone. Sion Sass (Component Developer) and Tesni Test (Quality Assurer) work in their own fresh copy under `work/<area>/<name>/build/`, made by `.claude/skills/build-in-design-system/scripts/setup-workspace.js` from the same repository, and start from `.claude/skills/build-in-design-system/references/codebase-map.md`.

## Compiled files

`dist/nhsw.css` and `dist/nhsw.min.css` are current builds from `v0.1.70` onwards; earlier releases ship an old, incomplete one. Wendy's wireframes load their styles from `preview/dist/`, which has always been current.

## Factory defaults where the design system is silent

- **Welsh:** every service is bilingual from the first story. Welsh text comes from professional translation, never machine translation, for clinical or legal content.
- **Patterns not yet published** (check answers, confirmation, question pages, session timed out): use the NHS.UK service manual patterns and log the gap.
- **Language switch:** not in the published guidance or the code when this was written. ST-002 proposes one (a single link in the header's top row, or the dashboard's top bar, with Welsh pages under `/cy`), and wireframes show that proposal until the design system team decides.
- **Accessibility testing:** run axe with the WCAG 2.2 tags in `.claude/skills/accessibility-review/references/wcag-axe.md`, which include the `target-size` check the design system's own tests currently leave out.
- **Contact for gaps and contributions:** design.system@wales.nhs.uk
