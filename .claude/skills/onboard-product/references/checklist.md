# Product discovery checklist

Read-only checks for the product profiler (`onboard-product`) when mapping a DHCW repository into `context/products/<name>.md`.

## 1. Snapshot and architecture
- Current branch and short commit (`git branch --show-current`, `git log -1 --format="%h %ad" --date=short`).
- Top-level solution or workspace files (`*.sln`, `Directory.Build.props`, `global.json`, `package.json`).
- Runtime version (`.NET 8` / `.NET 10`, `Node 22`, etc.) and hosting model (Blazor Interactive Server, Blazor WASM, Razor Pages, MVC, Express/Nunjucks, SPA).
- Main project folders (pages/routes, shared UI components, API clients, contracts/DTOs, localisation resources).

## 2. UI stack and screen shell
- Count occurrences of `nhsw-`, `nhsuk-`, `govuk-`, and component libraries (`FieldKit`, `MudBlazor`, `Radzen`, custom Razor components).
- Inspect `MainLayout.razor` / `_Layout.cshtml` / base Nunjucks layout:
  - header, service name, navigation bar or left-hand menu, health-board or context selector;
  - `<main id="maincontent">` and container width classes;
  - language switcher markup, position and mechanism (cookie endpoint vs `/cy/` URL prefix);
  - footer links.
- State explicitly whether `build-in-design-system` and `test-in-design-system` apply (usually **no** for product repos — factory output ends at reviewed design, shared prototype, split stories and test hand-off).

## 3. Welsh localisation
- Resource files (`*.resx` and `*.cy.resx`, JSON/YAML locale files) and which project holds them.
- Convention used in code for untranslated strings (`[CY] …`, `[CY: needs translation]`, empty value).
- Areas where strings are currently hard-coded in English in markup or C#/JS rather than resource keys.

## 4. Work items, branches and CI/CD
- Pipelines (`azure-pipelines*.yml`, `.github/workflows/*.yml`), PR templates, `CONTRIBUTING.md`.
- Recent commit messages and branch names (`git log -n 25 --oneline`) for Conventional Commits, `Refs AB#<id>`, `feature/us/<id>`, `release/<n>`.
- Never guess work item IDs; record how a person links `request.md`, `feature.md` and `story.md` to the tracker.

## 5. Automated tests and Gherkin hand-off
- UI and integration test projects: SpecFlow / Reqnroll (`*.feature`, `StepDefinitions/`), Playwright, Selenium, bUnit, Vitest/xUnit/NUnit.
- Tag conventions on `.feature` files (`@US_<id>`, `@BUG_<id>`, `@tc:<id>`, area tags).
- Step phrasing style (imperative UI clicks vs declarative domain steps) and common `Background` setup (such as selecting a health board sector or seeded role).
- Whether `split-feature` should emit a product-specific test hand-off file (like `wis-features.md`) alongside `story.feature` and `story.md`.
