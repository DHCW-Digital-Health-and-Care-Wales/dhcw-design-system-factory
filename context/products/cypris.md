# CYPrIS: what exists today and how we work on it

For stories that change or replace CYPrIS (Children and Young Persons Integrated System), the child health patient record system, screens or behaviour. Read from `C:\Users\jo126787\source\repos\Cypris_git2`, branch `feature/us/latestDemographicRecordView`, commit `2a40464` (6 December 2026). Everything marked **(code)** was read from source, **(inferred)** is a reasonable reading that isn't proven end to end, and **(confirm)** needs a person on the CYPrIS team to check it.

## What it is

- **(code)** A .NET Framework 4.5.1 solution (`Cypris.sln`). The main client is a WinForms desktop application, `CCH.Net2008` (assembly `Cypris`), using Janus Windows controls (`Janus.Windows.*`) and custom `Cch*` controls (`CchDropDown`, `CchDateBox`, `CchGroupBox`).
- **(code)** Layers: `CCH.Net2008` (forms and user controls) → `Cypris.ViewModels` (delegates such as `HcwpExaminationResultDelegate`) → `Cypris.Business` (services, managers) → `Cypris.Data` / `Cypris.EfCore` (Entity Framework). Validation lives in `Cypris.Contracts/.../Validator/BusinessValidator`.
- **(code)** There is also an ASP.NET MVC web client, `Cypris.WebClient` (Razor `.cshtml`, `Views/Client`, `Views/Home`), and WCF services in `Cypris.WebServices`.
- **(confirm)** CYPrIS is a whole child health record, not only HCWP (requester, 6 December 2026).
- **(code)** Feature areas include client (child) search and registration, care providers, relationships, neonatal details, measurements, significant conditions, hospital admissions, special and educational needs, alerts, blood spot screening, audio pathway (AP01), pre-school and school appointments, Healthy Child Wales Programme (HCWP) contacts, immunisations, newborn hearing, duplicate child merging, PDS lookups, reports (Crystal `.rpt`) and HL7 processing.
- **(code)** Recent commits add demographic transfer and an EF view of the latest demographic record, which fits the move to the CDR below.
- **(confirm)** Users are child health office staff and health visitors across Welsh health boards (access is scoped by "sector" and Child Health Office). Use the staff journey rules, not the public ones.
- **(confirm)** Patient demographics are moving to the **CDR (Care Data Repository)**. No CDR client exists in the code at this commit. The factory assumes a FHIR R4 `Patient` API until a spec is shared.

## UI stack: this is not the DHCW design system

- **(code)** The desktop UI is WinForms with Janus grids, tabs and combos, plus modal `ModMessageBox` dialogs for every validation message. Field labels end in colons and use title case ("Date of Birth:").
- **(code)** `Cypris.WebClient` uses its own CSS (`css/`, `Content/`), not `nhsw-*` classes.
- **How the factory applies this:** replacement screens use the DHCW design system staff dashboard shell (`nhswDashboard`) and `nhsw-patient-header`. Never reproduce WinForms layouts (tabs of 40 fields, modal error boxes) one for one. Record anything CYPrIS needs that the design system lacks as a **Gap**.

## Welsh

- **(code)** Strings are in `Cypris.Resources/Resources.resx` with no `.cy.resx` pair, and many strings are hard-coded in designer files. CYPrIS is English only today.
- Every replacement screen is bilingual from the first story: new strings carry English and Welsh, with `[CY: needs translation]` until Welsh Language Services return them.

## Work items and branches

- **(code)** Azure DevOps (PR titles "Merged PR nnnnn"). Branches look like `feature/us/<name>` and `release/<n>` (`Release/4.5.0`).
- **(confirm)** The Azure DevOps project and area path for CYPrIS, and whether branch names carry the work item number.
- **Factory story ID:** keep `ST-nnn` / `FT-nnn` for folders. Record the Azure DevOps ID in `request.md` once there is one; never guess it.

## Test conventions

- **(code)** MSTest unit tests (`[TestMethod]`) in `Cypris.Business.Tests`, `Cypris.ViewModels.Tests`, `Cypris.WebClient.Tests`. No Gherkin or UI automation found.
- **(inferred)** `story.feature` stays declarative and tagged `@ST-nnn @FT-nnn @cypris`; there's no product-style hand-off file yet.

## Features and split stories

- Legacy replacement runs through `modernise-legacy`: characterise, triage, then design a whole screen as a feature and split it with `split-feature`.
- **(confirm)** Where replacement front ends live (a new repo, or alongside `Cypris.WebClient`) and the target stack. The first POC (`work/cypris/patient-search/`) uses React + Vite.

## Things to know

- **Decided (6 Dec 2026):** school reference data comes from WRTS and is read-only in CYPrIS. The legacy school maintenance screens are retired. Users can set a **My school**.
- **Decided (6 Dec 2026):** safeguarding information is break glass. Access is audited and lasts for the session for that child.
- **Decided (6 Dec 2026):** coded alerts, as in legacy (`ChildAlertService`), modernised.
- **Decided (6 Dec 2026):** Immunisations stays out of the new CYPrIS front end (WIS covers it).

- **(code)** Sensitive and "stop noted" PDS records hide the address in search results ("CHILD DETAILS WITHHELD") unless the user has an override (`PdsManager.CheckSensitiveAccessOverrides`). Any replacement must keep this.
- **(code)** NHS numbers are held with spaces (12 characters, "485 777 3456"); the legacy check is length only, with no Modulus 11 check.
- Use fictional children and test NHS numbers only.

## Open questions

1. Is CDR the source of truth for demographics only, or also for HCWP contacts? (Product owner, **Blocking** for real integration, not for the POC)
2. The CDR API spec, authentication and sensitive-record flags. (CDR team)

## Assumptions

- CDR exposes a FHIR R4 `Patient` search (`identifier`, `family`, `given`, `birthdate`, `gender`, `address-postalcode`).
