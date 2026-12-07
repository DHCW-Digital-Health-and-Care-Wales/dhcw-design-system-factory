# Skill and agent ownership register

Every skill and standalone agent in this repository has an owning DHCW discipline or team responsible for its **source material, testing, feedback and currency**. AI agents support professional judgement; they never replace it, and they are only as current as the guidance and references their human owners maintain.

## What owning a skill means

1. **Keep source material up to date.** Review the skill's `SKILL.md`, its `references/`, and any upstream guidance it points to whenever the trigger in the table below fires, or at least within its **Max review age**. Update **Last reviewed** only after a person has checked the material.
2. **Test changes on real work.** When a skill's instructions, scripts or references change, run it against a representative story in `work/` and check the output before merging.
3. **Act as the escalation point.** When an agent hits an exception, conflicting guidance, a design system gap or a high-risk trade-off, it marks the question `**Blocking — escalate to <Owning discipline>**` and stops. Only a person in the relevant discipline (or the product owner / Clinical Safety Officer for their domain) resolves it.
4. **Fold review feedback back into the skill.** When human reviewers repeatedly correct the same mistake in `feedback-YYYY-MM-DD.md`, `a11y-review.md`, `clinical-safety.md` or `qa-report.md`, the skill owner updates the skill's rules so future runs don't repeat it.

Run `node .claude/skills/deliver-story/scripts/check-ownership.js` to check that every skill in `.claude/skills/` has an entry here, that no review date has gone stale, and which skills still need a named person assigned alongside their owning team.

---

## Ownership and source-material register

| Skill | Functional label / standalone agent | Owning DHCW discipline / team | Named lead / contact | Authoritative source material | Last reviewed | Max age (days) | Review triggers |
|---|---|---|---|---|---|---|---|
| `deliver-story` | Pipeline orchestrator | Service design & delivery leads | `<assign named lead>` | `AGENTS.md`, `deliver-story/references/work-folder.md`, `docs/adr/` | 2026-12-07 | 180 | Pipeline stage, gate or governance change |
| `modernise-legacy` | Legacy pipeline orchestrator | Software architecture & service design leads | `<assign named lead>` | `modernise-legacy/SKILL.md`, `characterise-legacy/scripts/parity.js` | 2026-12-07 | 180 | Legacy migration process or parity gate change |
| `onboard-product` | Product profiler | Technical architecture & product engineering | `<assign named lead>` | `context/products/_template.md`, `onboard-product/references/checklist.md`, product repos | 2026-12-07 | 180 | Product UI stack, auth or test-framework change |
| `characterise-legacy` | Legacy code analyser | Software engineering & technical architecture | `<assign named lead>` | `characterise-legacy/references/`, legacy source repositories | 2026-12-07 | 180 | New legacy stack or characterisation rule change |
| `triage-legacy` | Legacy triage | Product management, clinical leads & architecture | `<assign named lead>` | `triage-legacy/SKILL.md`, `grill-request/references/template.md` | 2026-12-07 | 180 | Triage disposition or safety floor change |
| `grill-request` | Request clarifier | User research & UCD practice | `<assign named lead>` | `grill-request/references/ucd-questions.md`, `intake-form.md`, `ms-forms-guide.md`, `template.md` | 2026-12-07 | 180 | DHCW UCD research framework or intake change |
| `write-story` | Story writer | Business analysis & product management | `<assign named lead>` | `write-story/references/brief.md`, `story-template.feature`, `context/products/*.md` | 2026-12-07 | 180 | BDD / Gherkin standard or backlog template change |
| `map-journey` | Journey mapper | Interaction design & user research | `<assign named lead>` | `context/dhcw-design-system.md` (`DS_TAG` templates & navigation guidance), `map-journey/references/template.md` | 2026-12-07 | 180 | Every `DS_TAG` navigation/template change |
| `content-design` | Content drafter | Content design & Welsh Language Services | `<assign named lead>` | `content-design/references/content-design.md`, `.agent/design-system-rules.md`, NHS service manual, GOV.UK style guide | 2026-12-07 | 180 | NHS/GOV.UK/DHCW style guide or Welsh standard update |
| `design-pages` | Page spec writer | Interaction design & DHCW design system team | `design.system@wales.nhs.uk` | `context/dhcw-design-system.md` (`DS_TAG`), `.agent/design-system-rules.md`, `.agent/component-registry.md`, `ds-gap-request.md` | 2026-12-07 | 90 | Every `DS_TAG` release in `context/dhcw-design-system.md` |
| `wireframes` | Wireframe builder | Interaction design & DHCW design system team | `design.system@wales.nhs.uk` | `wireframes/scripts/`, `context/dhcw-design-system.md` (`DS_TAG`) | 2026-12-07 | 90 | Every `DS_TAG` release or wireframe kit change |
| `accessibility-review` | Accessibility checker (`accessibility-checker`) | Accessibility practice | `<assign named lead>` | `accessibility-review/references/wcag-axe.md`, `.agent/design-system-rules.md`, W3C WCAG 2.2 | 2026-12-07 | 180 | WCAG / axe-core version or DHCW token contrast change |
| `clinical-safety-review` | Clinical hazard checker (`clinical-hazard-checker`) | Clinical safety team (Clinical Safety Officer, DCB0129/DCB0160) | `<assign named CSO lead>` | `clinical-safety-review/references/hazards.md`, DCB0129 / DCB0160 standards | 2026-12-07 | 180 | CSO guidance, DCB0129/0160 or clinical incident learning |
| `share-prototype` | Prototype bundler | Interaction design & user research | `design.system@wales.nhs.uk` | `share-prototype/scripts/`, `share-prototype/references/test-plan-template.md` | 2026-12-07 | 180 | Every `DS_TAG` release or research test-plan update |
| `apply-feedback` | Feedback applier | Service design & delivery leads | `<assign named lead>` | `apply-feedback/references/template.md`, `AGENTS.md` | 2026-12-07 | 180 | Review governance or decision-recording change |
| `prepare-translation` | Translation packager | Welsh Language Services & content design | `<assign named lead>` | `prepare-translation/references/template.md`, Welsh Language Standards, `context/products/*.md` | 2026-12-07 | 180 | Translation hand-off format or `.resx` convention change |
| `split-feature` | Feature splitter | Business analysis, product management & tech leads | `<assign named lead>` | `split-feature/references/`, `split-feature/scripts/coverage.js`, `context/products/*.md` | 2026-12-07 | 180 | Azure DevOps / backlog slicing convention change |
| `build-in-design-system` | Component builder (`component-builder`) | DHCW design system engineering | `design.system@wales.nhs.uk` | `build-in-design-system/references/codebase-map.md`, `nhsw-component-library/CONTRIBUTING.md`, `.claude/hooks/` | 2026-12-07 | 90 | Every `DS_TAG` release or design system build/token change |
| `test-in-design-system` | Component tester (`component-tester`) | DHCW design system QA & engineering | `design.system@wales.nhs.uk` | `test-in-design-system/references/qa-report-template.md`, `nhsw-component-library/specs/`, `.claude/hooks/` | 2026-12-07 | 90 | Every `DS_TAG` release or Vitest/Playwright runner change |

---

## Escalation directory (who resolves Blocking questions)

When an agent stops on a **Blocking** issue, route it to the human authority below — an agent never resolves these itself:

| Situation | Escalate to |
|---|---|
| Missing DHCW component, pattern or token, or request to deviate from design system guidance | DHCW design system team (`design.system@wales.nhs.uk`) & interaction designer |
| Conflicting rules (for example product convention vs WCAG 2.2 AA, Welsh parity, or design system rule) | Owning discipline lead (above) + product owner |
| Clinical safety hazard (`CS-*`), wrong-patient risk, hidden clinical results, or clinical fact/threshold | Clinical Safety Officer (DCB0129/DCB0160) / named clinical reviewer |
| Personal data, cross-health-board access boundaries, or audit/privacy risk | Information Governance (IG) / Data Protection lead + product owner |
| Clinical, legal or public-facing Welsh wording and non-1:1 terminology | Welsh Language Services + content designer |
| Accepting a residual usability risk (even where automated WCAG checks pass) | Named product owner + accessibility specialist (recorded with name, role and date) |
