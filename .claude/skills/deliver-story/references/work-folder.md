# The work folder

Everything for one story sits in one folder, grouped by area and given a short name (see *Naming the folder*, below):

```
work/<area>/<name>/
  intake.md          optional human-filled intake form or pasted MS Forms response (.claude/skills/grill-request/references/intake-form.md)
  legacy-spec.md     characterise-legacy & triage-legacy: legacy rules (LR-*), queried defects (LD-*), obsolete items (LO-*) and dispositions (legacy modernisation only)
  legacy-characterisation.feature  characterise-legacy: as-is characterisation BDD of legacy code before triage (legacy modernisation only)
  request.md         grill-request (or triage-legacy): the UCD & problem mini-PRD (users, frequency, workarounds, context, risk, language, prototyping goals, scope, rules, data sources) — single source of truth for UCD context
  story.feature      write-story: user story and behaviour scenarios
  brief.md           write-story: lean story-to-design hand-off (pipeline track, journey start/end, shell & patient header, stack constraints, scenario field formats — never duplicates request.md)
  journey.md         map-journey: journey map, page inventory, navigation
  content.md         content-design: wording for every page and state, English and Welsh
  ui-spec.md         design-pages: page-by-page design spec
  wireframes/        wireframes: one HTML file per page and key state, plus index.html
  wis-features.md    WIS only: scenarios rewritten in WIS test style, for test automation (see context/products/wis.md)
  a11y-review.md     accessibility-review: findings and manual checks
  axe-wireframes.json  accessibility-review: the axe output
  clinical-safety.md clinical-safety-review: DCB0129-style clinical hazard review for Clinical Safety Officer sign-off (when clinical)
  feedback-YYYY-MM-DD.md  apply-feedback: stakeholder or reviewer comments, decisions and files updated
  translation-pack.md / .csv  prepare-translation: bilingual string table for translators, with screen context
  share/             share-prototype: <id>-wireframes.html (every page and state, one offline file),
                     <id>-prototype.html and build-share.js for a design system component,
                     test-plan.md when Intent: discovery-prototype, shots/
  build/
    BASELINE.txt       which design system commit the copy came from, and known stale files
    design-system/     build-in-design-system and test-in-design-system: a fresh copy of the design system (not tracked by git)
    baseline/          test-in-design-system: an untouched second copy, for red and green runs (not tracked)
    screenshots/       build-in-design-system: before and after pairs for a changed existing component (baseline vs working copy)
    dev-notes.md       build-in-design-system: what was built, and how it meets the spec
    qa-report.md       test-in-design-system: traceability, results, defects
    qa/screenshots/    test-in-design-system: its own before and after pairs
    changes.patch      everything that changed in the copy, for a person to review and apply
    changed-files.txt  the same, as a list
```

## A feature: a whole screen

A feature is designed once, then split into stories (see `deliver-story`, *Features*):

```
work/<area>/<name>/            for example work/wis/user-management/
  request.md         grill-request, with Level: feature
  feature.feature    write-story: every scenario for the whole screen, grouped by Rule
  brief.md  journey.md  content.md  ui-spec.md  wireframes/  a11y-review.md  share/
                     as for a story, for the whole screen
  feature.md         split-feature: the Azure DevOps Feature, story map and coverage tables
  stories/
    <story-name>/              for example stories/look-up-users/
      story.feature  split-feature: this story's scenarios, moved word for word from feature.feature
      story.md       split-feature: the User Story, ready to paste into Azure DevOps
      wis-features.md  WIS only: this story's scenarios in WIS SpecFlow style
      build/         only for products built in the design system, as for a story
```

A story inside a feature has no design files of its own: the design is in the feature folder, two levels up. Scripts that take a story ID take its folder under `work/`, such as `wis/user-management/stories/look-up-users`, for one of these.

## Naming the folder

Work is grouped by where it lands, then given a short name: `work/<area>/<name>/`.

- **`<area>`** is where the change lands:
  - `design-system` for a component, pattern or style in the DHCW design system that no one product owns (Product: none), for example `work/design-system/auto-complete/`;
  - otherwise the product, named as its profile in `context/products/` without `.md`, for example `wis` or `prism`: `work/wis/user-management/`.
  A product request that also needs a new design system component stays in the product's area; the component gets its own `design-system` folder when it's grilled as its own piece of work.
- **`<name>`** is a shorthand for the work: lower-case kebab-case, two to four words, naming the screen, component or capability rather than the change (`user-management`, `auto-complete`, `vaccine-batch-numbers`, not `add-user-management-screen-to-wis`). Leave out the area (`wis/user-management`, not `wis/wis-user-management`) and the ID.
- **Stories split from a feature** go in `stories/<story-name>/` inside the feature folder, named the same way after what the slice delivers, for example `work/wis/user-management/stories/look-up-users/`.
- Names are unique within their area. If one is taken, ask whether the new work builds on it; if not, pick a more specific name.
- The **story or feature ID** (`ST-nnn`, `FT-nnn`) still exists: it's in the first line of `request.md` (and `story.md`), and in the `@ST-nnn` / `@FT-nnn` tags. Only the folder uses the shorthand. When a person or skill refers to work by ID, find its folder by searching `request.md` and `story.md` files under `work/`.
- Folders made before this convention (directly under `work/`, such as `work/auto-complete/`) still work; move them into their area when convenient.

## IDs

Story IDs look like `ST-123`; feature IDs look like `FT-001`. Story numbers are unique across the whole `work/` folder, including stories inside features: find the next free number from the first lines of every `request.md` and `story.md` under `work/`. Page IDs, set by `map-journey` and used by every step after it, are short kebab-case names such as `record-vaccination`.
