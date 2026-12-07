# Legacy characterisation: <area>/<name>

> **AI-generated draft** · Agent: Legacy code analyser (`characterise-legacy`) · Created: <YYYY-MM-DD>
>
> **Reviewed by:** not yet reviewed

**Product:** <product file in context/products/, or none>
**Legacy source:** `<repo path>`, branch `<branch>`, commit `<short sha>` (inspected <date>)
**Entry points inspected:** `<files, forms, controllers, stored procedures>`
**Modern target compared (if any):** `<repo path, branch, commit — or "none">`

## 1. Purpose of the legacy screen or module
Two to four sentences in plain English: who uses this part of the legacy system today, what job it does for them, and how they reach it.

## 2. Capabilities (stripped of legacy layout)
- …

## 3. Data and validation map
| Field / concept | Legacy control & type | Source / persistence (API, table, proc) | Constraints & max length | Where enforced today (`UI-only` / `Server` / `DB`) | Notes |
|---|---|---|---|---|---|
| | | | | | |

## 4. Extracted business rules (`LR-*`)
Every rule observed in code. `Disposition` starts as `Pending triage` and is set by `triage-legacy` to **`Keep`**, **`Change: …`**, **`Drop`**, or **`Defer`**.

| ID | Provenance | Source (`file:line` or proc) | Rule in legacy code today | Disposition | Target scenario(s) or note |
|---|---|---|---|---|---|
| LR-1 | (code) | | | Pending triage | |

## 5. Suspected defects, quirks and safety gaps to query (`LD-*`)
Behaviour in the legacy code that looks broken, unsafe, inconsistent, UI-only, or potentially a load-bearing workaround. **Never carry forward or fix silently** — `triage-legacy` asks a person and sets `Disposition` to **`Fix: …`**, **`Keep (intentional): …`**, or **`Drop (feature retired)`**.

| ID | Provenance | Source (`file:line`) | Kind (`bug` / `quirk` / `silent-failure` / `ui-only-check` / `clinical-safety` / `a11y` / `known-bug`) | What the code does today | Why it is suspect & question to ask | Disposition | Target scenario(s) or note |
|---|---|---|---|---|---|---|---|
| LD-1 | (code) | | | | | Pending triage | |

## 6. Dead, duplicate or obsolete candidates (`LO-*`)
Controls, tabs, legacy auth paths or branches that appear unused or superseded. `Disposition` becomes **`Drop`**, **`Keep`**, or **`Defer`**.

| ID | Provenance | Source (`file:line`) | Feature / path | Evidence it may be obsolete | Disposition |
|---|---|---|---|---|---|
| LO-1 | (code) | | | | Pending triage |

## 7. Backend, API and data-migration gaps
What the modern target application/API already supports versus what only exists in legacy UI code-behind or direct SQL/stored procedures today.

| Capability / rule | Legacy mechanism | Modern API / repo status | Gap / enabling work needed |
|---|---|---|---|
| | | | |

## 8. Coexistence and cutover risks
- Shared database tables, differing status codes/date formats, audit trail differences, or risks if staff use the legacy and modern screens side by side during rollout.

## Open questions
1. **Blocking** …

## Assumptions
- …
