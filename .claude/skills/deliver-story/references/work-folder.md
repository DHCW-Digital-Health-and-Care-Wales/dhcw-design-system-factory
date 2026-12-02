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

Story IDs look like `ST-123`. Page IDs, set by `map-journey` and used by every step after it, are short kebab-case names such as `record-vaccination`.
