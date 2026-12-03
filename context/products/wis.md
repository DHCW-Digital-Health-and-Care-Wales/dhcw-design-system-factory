# WIS: what exists today and how we work on it

For stories that change WIS screens or behaviour. Read from the repository at `C:\Users\jo126787\source\repos\WIS` (Azure DevOps project `CommunityApplications`, repo `WIS`, default branch `develop`). Everything marked **(code)** was read from source. Everything marked **(memory)** comes from earlier confirmed work. Everything marked **(confirm)** is a reading a person should check before relying on it.

## What it is

- **(code)** A Blazor application on .NET 8 (`Microsoft.AspNetCore.Components` 8.0). The solution is `WIS.sln`; projects are named `NhsWales.Wis.*` and `NhsWales.Nif.*`.
- **(code)** `NhsWales.Nif.Client.*` projects hold feature areas (Bookings, Consultation, Locations, ManualBookings, MassBookings, Sessions, Patient, AdvancedPatientSearch) and `NhsWales.Nif.Client.Components.*` hold shared components (Calendar, DateInput, Picker, Stepper, Tabs).
- **(code)** Users pick a health board sector first. Features start with a step such as `User selects on 'Swansea Bay University Health Board' from Health board Sector`, so almost every journey is scoped to one health board.
- **(confirm)** The audience is staff (immunisation and vaccination work: bookings, sessions, consultations, locations, patient records), so use the staff journey rules, not the public ones.

## UI stack: this is not the DHCW design system shell

- **(code)** Markup uses the NHS.UK frontend classes (`nhsuk-*` appears in 75 Razor files) and the Nif components above. There are no `nhsw-*` classes in `src/`.
- **(code)** Styles are in `NhsWales.Wis.Client/wwwroot/css`.
- **How the factory applies this:**
  - `design-pages` and `wireframes` still use the DHCW design system for anything it covers, and record every component the WIS UI already has that the design system lacks as a **Gap**, naming the existing Nif or `nhsuk-*` component. They never invent one.
  - The dashboard shell and `nhsw-*` classes in the factory's rules describe the design system, not WIS. Don't present a wireframe as WIS's current look. Say it shows the design system's proposal.
  - `build-in-design-system` and `test-in-design-system` change the design system, not WIS. A WIS story ends at the reviewed design and the hand-off below. Developers build it in the WIS repository.

## Welsh

- **(code)** English and Welsh strings are `.resx` pairs in `src/NhsWales.Wis.Client.Resources`: `ClientResources`, `CommonResources` and `NifResources`, each with a `.cy.resx`. Put new strings in the matching pair, and give each a key.
- The factory rules still apply: mark missing Welsh `[CY: needs translation]`, and never machine-translate clinical or legal content.

## Work items and branches

- **(memory)** Azure DevOps organisation `NHS-Wales-Digital`, project `CommunityApplications`. Work item types: User Story, Bug, Task, Feature, Incident, Spike, Test Case.
- **(code)** Branches are `feature/us/<id>` and `fix/bug/<id>` (target `develop`) and `release/<n>` (target `main`). The `<id>` is the Azure DevOps work item number.
- **(code)** Commits follow Conventional Commits, with the footer `Refs AB#<id>` for those branches. Our agents never commit.
- **Factory story ID:** keep `ST-nnn` for the folder. Record the Azure DevOps work item ID in `request.md` and `brief.md` once there is one, and never guess it.

## Test conventions (for `story.feature` and the hand-off)

WIS UI tests are SpecFlow with NUnit and Selenium. Feature files sit in `specs/test/IntegrationTests/.../Features/<Area>/<Name>.feature` and in `NhsWales.Wis.Ui.Integration.Tests/Features/`.

| | WIS convention **(code)** | What the factory does |
|---|---|---|
| Story tag | `@US_<work item id>` on each scenario | Tag every feature `@ST-nnn`, and add `@US_<id>` to each scenario once the work item ID is known |
| Bugs | `@BUG_<id>` | Same. A failure under a `@BUG_<id>` tag is reported under that bug, not investigated further |
| Test case | `@tc:<test case id>` | Leave it off. The test team adds it when the Test Case exists |
| Area | A short tag such as `@LOCATIONS`, `@CreateSession` | Add the area tag the nearest existing feature uses |
| Structure | `Feature`, `Background`, `Rule:`, `Scenario`, data tables | Same: use `Rule:` to group, tables for several fields |
| Step style | Imperative and UI-worded: `When I click on the Add location button` | `story.feature` stays declarative (see `write-story`). The hand-off below gives the WIS wording |
| Test data | Quoted values such as `'9196855037'` | Only test NHS numbers, as the factory rule says |

**Hand-off to WIS test automation.** When a story is ready for WIS, add `work/<area>/<name>/wis-features.md` (for a story split from a feature, `work/<area>/<name>/stories/<story-name>/wis-features.md`, written by `split-feature`): for each `@automated` scenario, the same scenario rewritten in WIS style (UI wording from `ui-spec.md` and `content.md`, page and control names, the health board `Background` step), with the tags from the table. Existing step phrasings are in the feature files; reuse one when it fits and mark new ones **new step**.

## Features and split stories

Most WIS work is a whole screen or a change across one, so it usually runs as a **feature** (`deliver-story`, *Features*): designed once in `work/<area>/<name>/`, then split by `split-feature` into stories in `work/<area>/<name>/stories/<story-name>/`.

- **Azure DevOps.** `feature.md` becomes a **Feature** work item; each `story.md` becomes a **User Story** with that Feature as its parent. A person creates them and records the IDs in `feature.md` and `story.md` (*Work item*, *Parent*). Agents never guess an ID.
- **What to paste where.** `story.md` title → *Title*; *User story* and *Description* → *Description*; *Acceptance criteria* → *Acceptance Criteria*. Attach or link `share/<name>-wireframes.html` on the Feature, so the team can see the screen.
- **Tags.** Each story's `story.feature` is tagged `@ST-nnn @FT-nnn` plus the area tag. Once the User Story ID is known, add `@US_<id>` to every scenario in that story's `wis-features.md`.
- **One `wis-features.md` per story**, holding only that story's `@automated` scenarios, in the WIS style below. Scenario names stay exactly as in `story.feature`.
- **Definition of done** items `story.md` adds for WIS: new strings in the matching `.resx` pair with a key, `[CY: needs translation]` where Welsh is missing; the role and seeded data each scenario needs; scenarios automated in SpecFlow under the area's `Features/` folder.
- **Slicing for WIS.** Most screens start with the health board sector step. The walking skeleton is usually: open the screen for one health board and see the data; later slices add each action (add, change, remove), then filters and the less common data cases.

## Things to know

- **(memory)** Releases come from `release/<n>` branches and the pipeline "WIS App - CD (Release)". Go-live is the release PR into `main`, and the Production deployment time is the fallback.
- **(confirm)** Many scenarios depend on seeded patient and booking data and on user roles (for example "with BV018 role"). Name the role and the data a scenario needs in `brief.md`.
- **(confirm)** Date of birth validation has a known bug (`@BUG_547959`). Don't design around it, and note it if a story touches that field.
