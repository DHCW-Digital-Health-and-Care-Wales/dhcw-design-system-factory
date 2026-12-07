# Microsoft Forms setup guide for request intake

Teams that collect requests through **Microsoft Forms** (or SharePoint / Power Automate) can build their form from the 9-question layout below. Instead of 31 separate boxes, each question uses Microsoft Forms' **Subtitle** feature as **hint text** (`⋯` → **Subtitle** on each question in MS Forms) to prompt respondents on what to consider.

A pasted response, Teams message or exported Excel/CSV row feeds straight into the request clarifier (`grill-request`) with no reformatting.

## Design principles for the MS Form

1. **Turn on Subtitles as hint text on every question.** In Microsoft Forms, click `⋯` on a question and tick **Subtitle**. Paste the *Subtitle (hint text)* below verbatim so respondents see all of Chris's UCD prompts right above the answer box without having to fill 31 separate fields.
2. **Include a concrete example in the hint text.** People write `"Staff"` unless the hint shows what a good answer looks like.
3. **Never treat a submitted form as the final `request.md`.** When a response is pasted into chat or saved as `work/<area>/<name>/intake.md`, `grill-request` runs `scripts/check-intake.js` and its quality rules first: well-answered questions are kept without re-asking, and vague or solution-led answers trigger a short follow-up round.
4. **Warn against patient data at the top of the form.** Remind respondents never to enter real patient names, dates of birth or NHS numbers.

---

## Form header description

> **DHCW service & prototype request**
> Use the hint prompts under each question to help describe the users, problem, context and what you want to learn. Write one natural paragraph per question; if something is unknown yet, write "Don't know yet — ask [role]" rather than guessing. **Never include real patient details or NHS numbers.**

---

## Questions and copy-pasteable hint text (Subtitles)

| # | Question title | Type | Subtitle (paste into MS Forms Subtitle as hint text) |
|---|---|---|---|
| 1 | Working title and DHCW product | Text (short) | Name the DHCW product or area and a short working title — for example `WIS: deactivate expired vaccine batches` or `Design system: sortable table`. Include an Azure DevOps / GitHub ID if one exists. |
| 2 | Your role or team, and type of work | Choice + Text | Choices: `Discovery prototype (testing assumptions)` · `Delivery: single story` · `Delivery: whole screen / feature` · `Replacing legacy screen or code`. Add your team or role name (not a personal email). |
| 3 | Who are the users, and how often will they use this? | Text (long) | Consider: Who will use this service overall, and which specific user group is this prototype for first? How frequently will they do this (e.g. 40 times a clinic shift, weekly, once a year)? Example: "School immunisation nurses (primary) and clinic admins; 30–50 times per morning clinic." |
| 4 | What are the users trying to achieve, and what happens before and after? | Text (long) | Consider: What is the main thing the user needs to accomplish (goal, not a UI widget)? What does a good outcome look like? What happens immediately before (trigger) and immediately after? Share any user needs, research, tickets or incidents — or write "None yet: assumption to test". |
| 5 | What do we know about users' current experience and workarounds? | Text (long) | Consider: How do users do this today, and what systems, spreadsheets, paper or phone calls do they use? What goes wrong (give a real example if you can)? What workarounds do they rely on? Write "Brand-new task" if nothing exists today. |
| 6 | What context will users be in, and how serious are errors? | Text (long) | Consider: What devices and physical setting (shared ward PC, school Wi-Fi, clinic room, mobile at home)? Quick burst vs longer period, and likely interruptions? Done **alone or with another person** (e.g. patient looking at the screen, parent with child, two staff checking)? How serious is wrong entry for patient safety or privacy, and has a CSO been consulted? |
| 7 | What accessibility, inclusion and Welsh/English considerations apply? | Text (long) | Consider: Access needs beyond WCAG 2.2 AA (keyboard speed, screen readers, voice control, 400% zoom, glare/noise)? Inclusion needs (digital confidence, health literacy, stress, carer/proxy use)? Welsh and English requirement, and any differences in terminology, plural forms, name/address patterns or layout between languages? |
| 8 | What level of fidelity is needed? | Choice (single) | `Low fidelity — greyscale wireframe structure (best for early discovery, journey flow and testing risky assumptions)` · `High fidelity — full DHCW design system styling (best for detailed interactions, content and pre-build validation)` |
| 9 | What are you trying to learn from the prototype, and what is in scope? | Text (long) | Consider: What assumptions are you testing? Which slice of the journey needs prototyping now, and what is out of scope? Who will you test or review it with (users, sample, CSO)? Note any known business rules, data, deadlines or UI preferences. |

---

## Feeding MS Forms responses into the factory

1. **Copy and paste from MS Forms / Teams / email:** paste the questions and answers straight into chat and say `"Grill this intake form"`.
2. **Save in a work folder:** paste the response into `work/<area>/<name>/intake.md` and run `grill-request` on `<area>/<name>`.
3. **Excel / CSV export from MS Forms:** copy the header row and the response row into chat or `intake.md`. `grill-request` maps each column to `request.md`, preserves the raw response under *Original request, as received*, and asks follow-up questions only where answers are thin or ambiguous.
