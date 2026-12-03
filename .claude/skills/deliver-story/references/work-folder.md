# The work folder

Everything for one story sits in one folder:

```
work/<story-id>/
  request.md         grill-request: the clarified request, with the original wording kept in it
  story.feature      write-story: user story and behaviour scenarios
  brief.md           write-story: users, context, data, risk (from its references/brief.md)
  journey.md         map-journey: journey map, page inventory, navigation
  content.md         content-design: wording for every page and state, English and Welsh
  ui-spec.md         design-pages: page-by-page design spec
  wireframes/        wireframes: one HTML file per page and key state, plus index.html
  wis-features.md    WIS only: scenarios rewritten in WIS test style, for test automation (see context/products/wis.md)
  a11y-review.md     accessibility-review: findings and manual checks
  axe-wireframes.json  accessibility-review: the axe output
  share/             share-prototype: <id>-wireframes.html (every page and state, one offline file),
                     <id>-prototype.html and build-share.js for a design system component, shots/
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
work/FT-<nnn>/
  request.md         grill-request, with Level: feature
  feature.feature    write-story: every scenario for the whole screen, grouped by Rule
  brief.md  journey.md  content.md  ui-spec.md  wireframes/  a11y-review.md  share/
                     as for a story, for the whole screen
  feature.md         split-feature: the Azure DevOps Feature, story map and coverage tables
  stories/
    ST-<nnn>/
      story.feature  split-feature: this story's scenarios, moved word for word from feature.feature
      story.md       split-feature: the User Story, ready to paste into Azure DevOps
      wis-features.md  WIS only: this story's scenarios in WIS SpecFlow style
      build/         only for products built in the design system, as for a story
```

A story inside a feature has no design files of its own: the design is in the feature folder, two levels up. Scripts that take a story ID take `FT-001/stories/ST-020` for one of these.

Story IDs look like `ST-123`; feature IDs look like `FT-001`. Story numbers are unique across the whole `work/` folder, including stories inside features. Page IDs, set by `map-journey` and used by every step after it, are short kebab-case names such as `record-vaccination`.
