# DHCW user-centred design question bank and answer quality rules

This reference holds the core UCD and prototyping questions for DHCW services (from Chris and Chae's UCD framework), plus the **answer quality rules** the request clarifier (`grill-request`) applies whether a request arrives as a one-line prompt, `intake.md`, or a pasted Microsoft Forms response.

## How to use this bank

- **Never dump all questions at once.** Group them into short rounds of 1 to 4 multiple-choice questions, picking the highest-risk unknowns first.
- **Avoid asking the same thing three ways.** Several bullets below are alternate ways to uncover one insight. Once you have a concrete answer, skip the rest of that group.
- **Tailor to the work type:**
  - *Discovery prototype / new service screen:* cover all 6 groups, paying special attention to Group 6 (what we want to learn, assumptions, journey slice, fidelity).
  - *Design system component, style or pattern (`area: design-system`):* ask which services and end-users need it first, why existing components cannot meet the need, assistive technology / keyboard / bilingual parameter needs, and states.
  - *Legacy replacement:* use `modernise-legacy` (`characterise-legacy` → `triage-legacy`) first so code rules and defects are known, then use Groups 1, 3, 4, 5 and 6 to make sure legacy layout problems aren't copied forward blindly.

---

## Core UCD questions by theme

### 1. Who are the users?
- Who will use this service or product?
- Which specific user group are we designing this prototype or change for?
- How frequently are they likely to use it? *(Daily muscle-memory task vs occasional or one-off use — changes layout density, shortcuts and guidance needed.)*

### 2. What are the users trying to achieve?
- What is the main thing the user needs to accomplish?
- What would a successful outcome look like for the user (and how will we measure it)?
- What happens immediately before and immediately after this task? *(Sets `Starts from` and `Ends at` for the journey mapper.)*
- Can you share user needs or evidence for this product or service? *(Research, tickets, incidents, policy — or explicitly "none yet, assumption to test".)*

### 3. What do we know about users' current experience?
- How do users do this today?
- What systems, services or tools do they currently use (including paper, spreadsheets or phone calls)?
- What problems do they experience? *(Ask for a real example: "Tell me about the last time this went wrong.")*
- Are there workarounds users currently rely on? *(Workarounds often hide critical data needs or edge cases.)*

### 4. What context will users use this service or product in?
- What devices will they use?
- Where will users be when they typically use this service or product (ward, clinic room, school hall, office, home, on the move)?
- Is the task usually completed quickly in one sitting, or over a longer period?
- Can users be interrupted when using this (shift handover, phone call, clinical distraction, session timeout)?
- Are users completing the task individually or with another person (for example a clinician with a patient looking on, a parent with a child, or two staff checking a dose)?
- How serious are the consequences if information is entered or read incorrectly? *(Wrong patient, wrong dose/date, privacy breach, operational delay — and whether a Clinical Safety Officer needs to review.)*

### 5. What accessibility, inclusion and language considerations need to be made?
- What access needs should the prototype account for beyond baseline WCAG 2.2 AA (keyboard-only speed, screen readers, voice control, 400% zoom, shared-screen readability)?
- Are there aspects of the design needed to make it inclusive (low digital confidence, plain literacy, stress/bereavement, proxy/carer access, offline or poor connectivity)?
- Does the service or product need to work in Welsh and English?
- Are there differences in how content, terminology or the interface needs to work between Welsh and English (terms without 1:1 equivalents, mutations/plurals, Welsh name or address conventions, longer labels)?

### 6. What are you trying to learn from the prototype?
- What are you trying to learn from the prototype, and what assumptions are you trying to test?
- Which part of the journey needs prototyping now (and what is out of scope)?
- Who will the prototype be tested or reviewed with?
- What level of fidelity is needed?
  - **Low fidelity** (`Fidelity: low`, greyscale wireframe mode): when testing early concepts, journey order, or risky assumptions so test participants react to structure and task flow rather than visual styling.
  - **High fidelity** (`Fidelity: high`, full DHCW design system): when validating detailed interactions, content, error recovery and accessibility ahead of delivery.

---

## Answer quality rules (when checking an intake form or spec)

When someone supplies `intake.md`, a pasted MS Forms response, or an existing `request.md`, **do not wave thin answers through**. Treat any of the "thin-answer smells" below as an unanswered gap and challenge it politely in a multiple-choice follow-up round:

| Smell in the form | Examples of weak answers | How `grill-request` must challenge it |
|---|---|---|
| **Generic user label** | `"Users"`, `"Staff"`, `"Clinicians"`, `"Public"`, `"Admins"` | Ask which specific role or public group uses this first, in what setting, and how often. |
| **UI solution disguised as a goal** | `"Add a modal"`, `"Create a filter dropdown"`, `"Build a dashboard"` | Keep the UI idea under *Stated preferences*, and ask what user task fails today without it. |
| **Missing before/after context** | Blank, or repeats the task itself (`"Log in -> do task -> log out"`) | Ask what real-world event triggers the task and what the user or downstream team does next with the result. |
| **Hand-waved current experience** | `"Current system is bad / clunky"`, or `"N/A"` on an existing product | Ask what tool/workaround they use right now and for one concrete example of what goes wrong. |
| **Compliance-only accessibility or Welsh answer** | `"Standard"`, `"WCAG AA"`, `"Yes"`, `"Normal"` | Confirm WCAG 2.2 AA and bilingual defaults, then ask specifically about environmental/inclusion risks (shared PC, interruptions, patient present, Welsh terminology differences). |
| **Downplayed error risk on clinical/data work** | `"Low"`, `"User just edits it"`, `"N/A"` where patient or access data is touched | Challenge what happens if the wrong person/record is chosen, an entry is duplicated, or a save fails silently. |
| **Unbounded prototype with no learning goal** | `"All of it"`, `"High fidelity"`, `"Build the prototype"` with no assumptions named | Ask whether this is for delivery or testing an assumption, who will review/test it, and whether greyscale low-fidelity or a narrower journey slice would answer the question faster. |
| **Placeholder or hedged text** | `"TBD"`, `"TBC"`, `"?"`, `"Ask team"`, `"Not sure"` | Record as an **Open question** (marked **Blocking** if downstream steps cannot design without it) and ask who owns the decision. |
