# Request intake form

Use this form when you want to prepare a request before talking to the request clarifier (`grill-request`) — for example in a workshop, with clinicians, or asynchronously with a product team.

**You do not have to use this form.** You can start in three ways:

1. **Simple prompt:** tell the request clarifier your idea in a sentence or two and answer short multiple-choice rounds.
2. **This Markdown form:** save a copy at `work/<area>/<name>/intake.md` (or paste it into chat) and ask the request clarifier to check it.
3. **Microsoft Forms:** paste a response or CSV row from the team's MS Form (see `ms-forms-guide.md`).

Each section below uses **hint text** (*Consider…*) so you can cover the important user-centred design angles in **one natural paragraph per section** instead of filling out 30 separate boxes. You don't need to answer every bullet if one doesn't apply — if something is genuinely unknown, write `"Don't know yet — ask <role>"`. Never include real patient details or real NHS numbers.

---

## About this request

- **Working title:**
- **Requester (role or team, not a personal email):**
- **DHCW product or service** (`wis`, `prism`, `cypris`, another product name, or `none` if for the design system):
- **Work item ID** (if one already exists in Azure DevOps or GitHub):
- **What kind of work is this?**
  - [ ] **Discovery prototype** — testing early assumptions or a journey slice with users (stops at `share-prototype`)
  - [ ] **Delivery: single story** — one focused change or user goal
  - [ ] **Delivery: whole screen / feature** — designed once as a whole, then split into stories
  - [ ] **Legacy replacement** — migrating an existing legacy screen or codebase (link the code so `modernise-legacy` can run)

---

## 1. Who are the users, and how often will they use this?

<!-- hint-start -->
*Hint — things to consider:*
- *Who will use this service or product overall?*
- *Which specific user group are we designing this prototype or change for first?*
- *How frequently are they likely to use it (for example 40 times a clinic shift, once a week, or once a year as a member of the public)?*
- *Example: "School immunisation nurses (primary group for this prototype) and health board admin staff; nurses record 30–50 vaccinations per morning clinic." Avoid one-word answers like "Nurses" or "Staff".*
<!-- hint-end -->

**Your answer:**
>

---

## 2. What are the users trying to achieve, and what happens before and after?

<!-- hint-start -->
*Hint — things to consider:*
- *What is the main thing the user needs to accomplish (describe the goal, not a button or modal)?*
- *What would a successful outcome look like for the user, and how would we know it worked?*
- *What happens immediately before this task (what triggers it) and immediately after?*
- *Can you share any user needs statements or evidence (research, support tickets, incidents, policy — or write "None yet: assumption to test")?*
<!-- hint-end -->

**Your answer:**
>

---

## 3. What do we know about users' current experience and workarounds?

<!-- hint-start -->
*Hint — things to consider:*
- *How do users do this today, and what systems, services or tools do they use (including legacy screens, spreadsheets, paper or phone calls)?*
- *What problems do they experience today (share a concrete example of when it went wrong or slowed someone down)?*
- *Are there workarounds users currently rely on (for example keeping a separate spreadsheet or opening two systems side by side)?*
<!-- hint-end -->

**Your answer:**
>

---

## 4. What context will users be in, and how serious are errors?

<!-- hint-start -->
*Hint — things to consider:*
- *What devices will users use, and where will they typically be (shared ward PC, school hall with patchy Wi-Fi, clinic room, office, mobile phone at home)?*
- *Is the task usually completed quickly in one sitting or over a longer period, and are users likely to be interrupted mid-task?*
- *Are users completing the task individually or with another person (for example a clinician with a patient looking at the screen, a parent holding a child, or two staff checking a dose)?*
- *How serious are the consequences if information is entered or read incorrectly (wrong patient, wrong dose/date, privacy breach), and has a Clinical Safety Officer been consulted?*
<!-- hint-end -->

**Your answer:**
>

---

## 5. What accessibility, inclusion and Welsh/English considerations apply?

<!-- hint-start -->
*Hint — things to consider:*
- *Beyond baseline WCAG 2.2 AA, what access needs should the prototype account for (keyboard-only speed, screen readers, voice control, 400% zoom, glare or noisy environments)?*
- *What needs to be incorporated so the design is inclusive (low digital confidence, plain health literacy, stress or distress, someone acting for a child or relative, poor connectivity)?*
- *Does the service or product need to work in Welsh and English (if "not yet", explain why)?*
- *Are there differences in how content, terminology or the interface needs to work between Welsh and English (clinical/legal terms with no 1:1 equivalent, Welsh address/name patterns, plural forms, longer labels)?*
<!-- hint-end -->

**Your answer:**
>

---

## 6. What are you trying to learn from the prototype, and what is in scope?

<!-- hint-start -->
*Hint — things to consider:*
- *What are you trying to learn from the prototype, and what risky assumptions are you testing?*
- *Which specific part of the journey needs prototyping now, and what is deliberately out of scope?*
- *Who will the prototype be tested or reviewed with (user group, sample size, Clinical Safety Officer, operational leads)?*
- *Are there known business rules, data sources, deadlines, or stated UI ideas (UI ideas are recorded as preferences for the page spec writer to weigh, not hard requirements)?*
<!-- hint-end -->

**What level of fidelity is needed?**
- [ ] **Low fidelity** *(greyscale wireframe mode — recommended when testing early concepts, journey order or risky assumptions so participants react to flow rather than visual styling)*
- [ ] **High fidelity** *(full DHCW design system styling — recommended when validating detailed interactions, content, error recovery and accessibility ahead of build)*

**Your answer (learning goals, journey slice in/out of scope, test participants, and known rules):**
>
