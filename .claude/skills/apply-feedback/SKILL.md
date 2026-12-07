---
name: apply-feedback
description: Turn review comments from stakeholders, clinicians, users, the accessibility checker or the component tester into recorded decisions and synchronised updates across a story or feature's files, then rebuild the wireframes and shared prototype. Use whenever feedback arrives on a design, prototype or split (feedback applier).
argument-hint: <area>/<name>
---

# Apply review feedback

Label for hand-offs: Feedback applier. A person or reviewer has looked at the story, wireframes or shared prototype and come back with comments. Without discipline, someone edits `wireframes/pages.js` or `ui-spec.md` on its own and leaves `story.feature`, `journey.md`, `content.md` and `share/` saying something else. Your job is to **check each comment against the factory's rules, escalate conflicts or exceptions to the right human authority rather than deciding yourself, record human decisions with who made them, and propagate agreed changes cleanly in pipeline order**.

# Inputs

From `work/<area>/<name>/`:
- The reviewer's comments (in chat, a document, `a11y-review.md`, `clinical-safety.md` or `build/qa-report.md`).
- Existing files in the folder (`request.md`, `story.feature` or `feature.feature`, `brief.md`, `journey.md`, `content.md`, `ui-spec.md`, `a11y-review.md`, `clinical-safety.md`, `wireframes/`, `share/`, and `feature.md` + `stories/` if already split).
- The product profile in `context/products/<name>.md`, if `request.md` names one.
- The DHCW design system rules in `.agent/design-system-rules.md` and `.agent/component-registry.md` (via `context/dhcw-design-system.md`).

# Hard rules

- **Check every request against the guardrails before applying it.** If a comment asks for something that breaks WCAG 2.2 AA (for example removing keyboard focus visibility or dropping contrast below 3:1 / 4.5:1), invents a colour or component outside the design system, creates a clinical safety hazard, or breaks NHS/Welsh content standards, **don't apply it blindly**. Explain why it breaks the rule, propose the closest compliant alternative that solves the reviewer's underlying concern (see how row 1 of `work/design-system/auto-complete/feedback-2026-12-04.md` handled dropdown option focus), and confirm with the person if there is a real choice.
- **Update upstream to downstream, never just the surface.** Changes flow in pipeline order so no file contradicts an earlier one:
  1. `request.md` and `brief.md` (scope, rules, answered open questions)
  2. `story.feature` or `feature.feature` (behaviour, rules, scenarios — keep scenario names stable unless the behaviour itself changed)
  3. `journey.md` (pages, routing, scenario coverage)
  4. `content.md` (English and Welsh wording, error messages, scenario wording)
  5. `ui-spec.md` (components, params, states, design checks)
  6. `wireframes/pages.js` -> rebuild and test wireframes
  7. `share/` -> rebuild `share-prototype` bundle (and component showcase if present) and run `check.js`
  8. `stories/` (if `split-feature` has already run): update moved scenarios or re-run `coverage.js` so nothing drifts.
- **Record answered open questions where they were raised:** strike the question through (`~~…~~`) and write `**Decided (by <name or role>, <date>):** …` beside it (`AGENTS.md`). Never write `**Decided:**` on your own authority — where a choice remains open, write `**Recommended:** …` or `**Blocking — escalate to <discipline/role>**` (per `context/skill-ownership.md`).
- **Never close an independent reviewer's finding yourself.** If your changes address an item in `a11y-review.md` (`A11Y-n`), `clinical-safety.md` (`CS-n`), or `build/qa-report.md` (`QA-n`), add a short dated note at the top of that review file saying what changed, and leave the finding **open for the accessibility checker, clinical hazard checker or component tester to re-check**.
- **Keep AI markers.** Leave every file's *AI-generated draft* marker in place. If you change a file whose **Reviewed by:** line names a person, set it to `changed by feedback applier on <date> after review by <name>; needs review again` (`AGENTS.md`, *Marking AI-generated work*).
- **Never edit `build/design-system/` here.** Code fixes in the design system copy belong to the component builder (`build-in-design-system`).

# How to work

1. **Triage each comment.** Group duplicates and follow-ups. For each item, note:
   - what the reviewer asked for;
   - whether it is a requirement change, journey change, content change, UI spec change, wireframe bug, or question;
   - whether it conflicts with WCAG 2.2 AA, the design system, clinical safety, or an earlier **Decided** rule;
   - which files own it.
2. **Stop and ask if anything is ambiguous or conflicts with a rule.** Ask concise multiple-choice questions (`AskUserQuestion`, `ask_question`, or `vscode_askQuestions` / `ask_questions`) with a `(Recommended)` compliant option before editing files.
3. **Apply the agreed changes in pipeline order** (steps 1 to 8 above). Touch only the files each item genuinely affects.
4. **Rebuild and verify visual outputs** whenever `journey.md`, `content.md`, `ui-spec.md` or `wireframes/pages.js` changed:
   ```bash
   node .claude/skills/wireframes/scripts/build.js work/<area>/<name>/wireframes/pages.js
   node .claude/skills/wireframes/scripts/test.js work/<area>/<name>/wireframes
   node .claude/skills/share-prototype/scripts/bundle.js work/<area>/<name>
   node .claude/skills/share-prototype/scripts/check.js work/<area>/<name>/share/<name>-wireframes.html
   ```
   If `share/build-share.js` exists (a design system component showcase), update it to match `ui-spec.md`, run `node work/<area>/<name>/share/build-share.js`, and check `<name>-prototype.html` too.
   If `stories/` exists, run `node .claude/skills/split-feature/scripts/coverage.js work/<area>/<name>`.
5. **Write the feedback log** at `work/<area>/<name>/feedback-YYYY-MM-DD.md` from `references/template.md` (if a file for today already exists, append a new round to it rather than overwriting).
6. Run `node .claude/skills/deliver-story/scripts/status.js work/<area>/<name>` to confirm no stale files or unreferenced scenarios remain.

# Hand-off

End with:
- a summary of what changed and the path to `feedback-YYYY-MM-DD.md`;
- the results of wireframe, share-bundle and split-coverage checks;
- **Still open:** which independent reviews (accessibility checker, clinical hazard checker, component tester) need to re-run, plus any remaining *Open questions* and *Assumptions*.
