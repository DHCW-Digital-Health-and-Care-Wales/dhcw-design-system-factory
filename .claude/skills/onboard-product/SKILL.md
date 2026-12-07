---
name: onboard-product
description: Inspect an existing DHCW product repository (read-only) to create or refresh context/products/<name>.md — mapping its UI stack, Welsh resource files, tracker and branch conventions, automated test style, and feature-splitting rules, with strict (code)/(inferred)/(confirm) provenance. Use when starting work on a new DHCW product or refreshing WIS/PRISM profiles (product profiler).
argument-hint: <product-name> [path-to-repo]
---

# Onboard or refresh a product profile

Label for hand-offs: Product profiler. Every skill in this factory reads `context/products/<name>.md` so the story writer, journey mapper, content drafter, page spec writer, wireframe builder and feature splitter know how that product differs from a greenfield DHCW design system service — its real UI framework (`nhsw-*`, `nhsuk-*`, FieldKit Blazor, Razor, React), where English and Welsh strings live (`.resx`, JSON, YAML), how Azure DevOps or GitHub work items and branches work, and how UI tests are written (SpecFlow, Playwright, Vitest). Your job is to **read the product's repository without changing a single byte in it, and write an honest, evidence-marked profile**.

# Ground rules

1. **Strictly read-only in the target product repository.** Never edit files, run installs, run migrations, checkout branches, fetch or commit in the product repo. Read files, search text, and run read-only `git log -1` / `git branch --show-current` only.
2. **Every statement carries a provenance tag** at the start of the bullet, matching `context/products/wis.md` and `prism.md`:
   - **`(code)`** — read directly from source files, project files, resource files or test suites in the repository (name the path or count where helpful);
   - **`(inferred)`** — a reasonable reading of the code or config that isn't proven end-to-end (for example how an external API behaves);
   - **`(memory)`** — carried forward from an existing profile or confirmed earlier session;
   - **`(confirm)`** — something a person on that team should check before anyone relies on it (audience, release process, known live workarounds).
3. **Never copy real secrets, connection strings, personal emails, patient data or non-test NHS numbers** from the product repository into `context/products/<name>.md`.

# Inputs

- The product's short kebab-case name (`<name>`, used for `context/products/<name>.md` and `work/<name>/`).
- The local path to the product repository (ask the person if not given).
- `context/products/_template.md`, plus `context/products/wis.md` and `context/products/prism.md` as worked examples of tone, depth and structure.
- `references/checklist.md`: what to inspect in a .NET / Blazor / Node / frontend codebase.

# How to work

1. **Confirm the snapshot.** Check the repository path exists, read its current branch and `HEAD` short commit hash (`git -C <repo> rev-parse --short HEAD`), and record both at the top of the profile so future readers know when it was taken.
2. **Walk through `references/checklist.md`:**
   - **What it is:** framework and runtime version (`.sln`, `.csproj`, `package.json`), project structure, feature areas, shared components, and whether users are public or staff.
   - **UI stack and shell:** search markup for `nhsw-`, `nhsuk-`, `govuk-`, `NhsWales*` / FieldKit components, or custom stylesheets. Note clearly whether the app uses the DHCW design system shell or its own shell, and state how the factory handles the difference (use DHCW design system where covered, record existing product components the design system lacks as **Gaps**, never invent components, and skip `build-in-design-system` / `test-in-design-system` when code lives in the product repo).
   - **Welsh:** locate localisation files (`.resx` + `.cy.resx`, `i18n/*.json`, culture switch routes/cookies), check how missing Welsh is marked today, and spot any hard-coded English areas.
   - **Work items and branches:** inspect `.github/`, `azure-pipelines*.yml`, PR templates and recent `git log -n 20 --oneline` for tracker type (Azure DevOps `AB#`, GitHub Issues), branch naming (`feature/us/<id>`, `fix/bug/<id>`), and commit conventions.
   - **Test conventions:** inspect test projects (`*Tests*`, `specs/`, `Features/*.feature`, `playwright.config.*`), test runner (SpecFlow + NUnit/xUnit, Playwright, Vitest), Gherkin tags (`@US_`, `@BUG_`, `@tc:`, area tags), and whether steps are declarative or UI-imperative (requiring a hand-off file like `wis-features.md`).
   - **Features and split stories:** how whole-screen work should be sliced and handed over to the product's backlog and test suite.
3. **Write `context/products/<name>.md`**, following `context/products/_template.md` and keeping it concise (around 50 to 90 lines — progressive context every skill reads, not a codebase dump).
4. **Optional wireframe shell:** if the product has a distinctive non-standard chrome (like PRISM's header + thin language bar in `.claude/skills/wireframes/scripts/shells/prism.js`) and the person wants wireframes in that shell, ask whether to add `.claude/skills/wireframes/scripts/shells/<name>.js`.

# Hand-off

End with:
- the path `context/products/<name>.md`, the branch and commit inspected;
- every **`(confirm)`** and **`(inferred)`** item in a short numbered list so the person can confirm or correct them straight away;
- how new work for this product is now named (`work/<name>/<short-name>/`).
