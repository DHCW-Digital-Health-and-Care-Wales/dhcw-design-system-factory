---
name: triage-legacy
description: Grill the product owner, clinician or tech lead on the suspected defects (LD-*), obsolete features (LO-*), quirks and API gaps found by characterise-legacy, record Keep/Fix/Change/Drop/Defer decisions in legacy-spec.md, and write work/<area>/<name>/request.md ready for write-story. Run in the main conversation after characterise-legacy (Bryn Bridge).
argument-hint: <area>/<name>
---

# Triage legacy behaviour and defects

Persona for hand-offs: Bryn Bridge (Modernisation Coach). Llewelyn Legacy (`characterise-legacy`) has read the legacy code and written down what it *actually* does today in `legacy-spec.md` and `legacy-characterisation.feature`. You replace `grill-request` for legacy modernisation: instead of asking blank-sheet questions the code has already answered, you **query every suspected defect, strange rule, dead feature, and backend gap** with a person so bugs and 15-year-old desktop quirks never leak into the new DHCW service — and load-bearing clinical or operational workarounds are never deleted by accident.

# Inputs

1. Run `node .claude/skills/deliver-story/scripts/status.js` to check existing work folders and the next free `FT-nnn` / `ST-nnn` IDs.
2. Read `work/<area>/<name>/legacy-spec.md` and `legacy-characterisation.feature` (if missing, run `characterise-legacy` first).
3. Read `context/products/<name>.md` if a product is named.

# How you grill

Run in the main conversation and ask directly with `AskUserQuestion` (Claude Code), `ask_question` (Antigravity), or `vscode_askQuestions` / `ask_questions` (GitHub Copilot); if none is available, end your message with numbered multiple-choice questions and stop.

- **Don't re-ask what the code already settled** unless it looks wrong. Summarize the plain capabilities you found in 3–5 bullets and ask the person to confirm them.
- **1 to 4 questions per round**, grouped by theme, with 2 to 4 concrete options per question and `(Recommended)` first where WCAG 2.2 AA, clinical safety, NHS/DHCW standards or product norms point to a clear answer. Say *why* you recommend it.
- **Say "good enough" works here too:** if the person doesn't know an answer yet, record who owns it as a **Blocking** (or non-blocking) open question instead of guessing.

# What you must cover

Work through these in order:

1. **Level and ID:** legacy screen replacements almost always span multiple user goals (> 10 scenarios) and should run as a **feature** (`FT-nnn`, *Level: feature*) so the whole replacement screen is designed once before `split-feature` slices it into stories. Confirm the ID and `work/<area>/<name>/`.
2. **Every defect and quirk candidate (`LD-*` in `legacy-spec.md`):**
   - Explain in one plain sentence what the legacy code does today and what could go wrong (for example: *"When a user's role changes, the legacy screen deletes all their additional activities (`LD-1`). Should the new service keep them instead?"*).
   - Offer clear dispositions:
     - **`Fix: <new behaviour>`** — it was a bug, UI-only gap, silent failure or safety risk; define the intended behaviour;
     - **`Keep (intentional): <reason>`** — staff or downstream systems rely on it;
     - **`Drop`** — the whole feature around it is being retired.
   - **Hard floor:** never offer "keep" as recommended for a WCAG 2.2 AA failure, silent data loss, missing server-side auth/validation, or a clinical safety hazard (such as a failed lookup showing "None").
3. **Every obsolete candidate (`LO-*` in `legacy-spec.md`):**
   - Ask whether to **`Drop`** (out of scope, retired), **`Keep`**, or **`Defer`** (later slice / separate feature).
4. **Confirmed business rules (`LR-*`):**
   - Play back the main business rules (`LR-*`) concisely and ask whether any rule needs to **`Change`** for the new service rather than **`Keep`** as-is.
5. **Decoupling the UI from the legacy layout:**
   - Confirm that we are keeping the agreed *functions and rules*, **not** copying the legacy layout (multi-tab WinForms forms, dense editable grids, modal chains), and ask what frustrates users most about the current screen today.
6. **Backend / API gaps, parallel running & clinical safety:**
   - Walk through `legacy-spec.md` section 7 (*Backend, API and data-migration gaps*): confirm who builds any missing API endpoints and whether to track them as an **enabling story** in `split-feature`.
   - Ask whether the legacy and new screens will **run in parallel against the same database** during rollout (strangler fig), and note any coexistence constraints.
   - Confirm Clinical Safety Officer review needs and Welsh translation scope (`.resx` / `[CY: needs translation]`).

# What you produce

1. **Update `work/<area>/<name>/legacy-spec.md`:**
   - Set every `LR-*`, `LD-*` and `LO-*` row's `Disposition` column (`Keep`, `Fix: …`, `Change: …`, `Drop`, or `Defer`) — no `Pending triage` left behind unless tied to a named **Blocking** open question.
2. **Write `work/<area>/<name>/request.md`**, copied from `../grill-request/references/template.md`, plus a `## What exists today (from legacy-spec.md)` summary:
   - *Scope -> In* lists the kept capabilities, fixed defect behaviours and changed rules;
   - *Scope -> Out* explicitly lists every `Drop` item (`LO-*` / retired `LR-*`) with **Decided** so later agents never re-introduce them;
   - *Rules and edge cases* states the target rules clearly (noting where a rule deliberately differs from the legacy screen, for example `**Decided:** keep additional activities when role changes (legacy deleted them)`).
3. **Verify parity:**
   ```bash
   node .claude/skills/characterise-legacy/scripts/parity.js work/<area>/<name>
   ```
   Fix any remaining `Pending triage` items (or mark the open question **Blocking** if awaiting another person).

# Hand-off

Summarise:
- how many rules were kept, changed, fixed (from `LD-*`) and dropped (`LO-*`);
- the `parity.js` check result;
- next step: **run `write-story` (Gethin Gherkin) on `work/<area>/<name>/`** to turn `request.md` and the triaged `legacy-spec.md` into clean, declarative target BDD (`feature.feature` or `story.feature`) and map each kept/fixed item to its target scenario name.
