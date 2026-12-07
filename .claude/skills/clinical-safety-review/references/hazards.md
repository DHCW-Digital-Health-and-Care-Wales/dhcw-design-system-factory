# UI clinical hazard classes for DHCW services

Reference for the clinical hazard checker (`clinical-safety-review`). Aligned with NHS clinical risk management principles (DCB0129 / DCB0160) and NHS digital service design guidance for health and care interfaces.

## 1. Wrong patient, person or location
- **Patient banner:** every page that views or changes a patient's record keeps the patient header visible (`FAMILY NAME, Given name`, DOB + age, formatted NHS number `123 456 7890`, gender, known adverse reactions).
- **Same-name disambiguation:** lists of patients, staff, schools, clinics or GP practices show a second identifying attribute (address/postcode, DOB + NHS number, Nadex ID + health board) and include punctuation in the accessible name so screen readers pause between them.
- **Switching context:** changing patient, session or health board clears draft inputs from the previous record; confirmation pages name who or what was updated.

## 2. Ambiguous dates, times, numbers, units or doses
- **Dates:** displayed with a short month name (`14 Mar 2012`), never slash-separated numbers (`03/04/2012`). Date inputs label Day, Month and Year separately with real examples.
- **Doses and measurements:** leading zero before decimals (`0.5 ml`, never `.5 ml`), no trailing zero (`5 mg`, never `5.0 mg` where `50 mg` could be misread), units written out or spaced clearly (`micrograms` in full, never `mcg` or `μg` where misread as `mg`).
- **Times:** consistent format across the screen; timezones or UTC conversions never shift a clinical date across midnight unexpectedly.

## 3. Duplicate or unintended submission
- Every form that records clinical data, changes access or triggers messages has `data-prevent-double-click="true"` on the submit button **and** a server-side idempotency or duplicate check covered by a `@clinical-safety` scenario.
- Hard-to-undo actions use a check-answers step or explicit confirmation naming the target record.
- Pressing Enter to pick an item in an autocomplete or modal never submits the underlying form in the same keypress.

## 4. Silent failure, partial save, or stale data
- **Lookup failure vs empty record:** "No adverse reactions recorded" / "No results found" is shown **only** when the query succeeded and returned zero items. A failed, timed-out or unreachable service must show a distinct failure state so staff never mistake an outage for a clear clinical record.
- **Partial saves:** if an operation updates more than one thing, failure states say clearly what was saved and what was not.
- **Freshness:** dashboards, cached lists and snapshots show when figures were captured or refreshed if stale data could mislead a decision.
- **Session timeout:** warns before expiry (`nhswTimeout`) and states clearly whether draft entries are kept or discarded.

## 5. Dangerous defaults or premature selection
- Clinical choices (vaccine, site, consent status, adverse reaction, active/inactive) start unselected unless pre-population comes from a verified record the user explicitly reviews.
- Search and combobox components do not auto-select the top suggestion when focus leaves the field without an explicit choice.

## 6. Obscured, truncated or colour-only warnings
- Allergies, adverse reactions, safeguarding flags, deactivated vaccine batches and contraindications are visible on load — never tucked inside a closed `details`/expander, tooltip or horizontal scroll.
- Statuses and warnings use text (and shape/border) alongside colour (WCAG 1.4.1); fixed widths never truncate Welsh or long clinical names with `text-overflow: ellipsis` where the end of the string differentiates two items (for example vaccine strengths or clinic wings).

## 7. Bilingual and health-literacy misreading
- Clinical instructions, warnings and eligibility text are marked **needs clinical review** until checked by a named clinician.
- Clinical or legal Welsh is **never** machine-translated. Strings still marked `[CY: needs translation]` must be listed as a pre-live blocker for Welsh release so mixed-language or unverified text cannot mislead patients or staff.
- Negative contractions (`don't`, `can't`, `shouldn't`) are avoided in patient instructions (`do not`), because missing `n't` flips the meaning completely.

## 8. Role, permission and health-board boundaries
- Multi-organisation tools (such as WIS health board sectors) show the active health board prominently and keep read-only cross-board records visually separate from editable local records (`design-pages`, *One subject per box*).
- Destructive or access-revoking actions check permissions server-side and handle race conditions (stale record changed by another administrator).

## Severity in `clinical-safety.md`
- **Blocker:** a plausible user slip, assistive-technology gap or system fault could lead to wrong-patient action, wrong dose/record, silent loss of clinical data, or mistaking a failed lookup for "none", with no effective control in the design. Must be resolved before CSO sign-off / build release.
- **Should fix:** defence-in-depth control missing (for example client double-click guard present, server duplicate rule not yet stated in `story.feature`, or secondary identifier hard to scan).
- **CSO decision needed:** trade-off between clinical speed and friction (for example whether high-volume session recording uses inline confirmation vs a separate check-answers page) that requires clinical governance sign-off.
