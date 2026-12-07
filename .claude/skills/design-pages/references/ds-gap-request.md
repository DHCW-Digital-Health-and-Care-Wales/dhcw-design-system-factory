# <story-id>: <gap-name>: <short title>

> **AI-generated draft** · Agent: Page spec writer (`design-pages`) · Created: <YYYY-MM-DD>
>
> **Reviewed by:** not yet reviewed

**Requester:** <team or role that hit the gap>
**Product:** none (DHCW design system request; first needed by `<product-or-work-folder>`)
**Level:** story
**Intent:** delivery
**Fidelity:** high
**Gap type:** component | pattern | style
**Triggered by:** `work/<area>/<name>` (<triggering-id>)
**Design system version checked:** `<DS_TAG>`
**Work item:** none yet (open a GitHub issue on `dhcw-design-system` or email `design.system@wales.nhs.uk`)
**Status:** Design system request — awaiting triage by the DHCW design system team and `grill-request`

## The need
One paragraph in user terms: who needs to do what, and why existing DHCW design system components, styles or patterns cannot meet it safely or accessibly.

## Original request, as received
> Triggered from a design system gap found while designing `work/<area>/<name>`: <gap summary from ui-spec.md or journey.md>.

## Why existing DHCW design system items cannot meet this need
- **Items checked in `<DS_TAG>`:** <for example `nhswTable`, `nhswSelect`, `nhswTimeout`, spacing/colour tokens>
- **Why they fall short:** <what breaks for users, accessibility, clinical safety or bilingual support if forced into existing components>
- **What the triggering service is doing meanwhile:** <using `.wf-gap` placeholder / redesigned around existing components / descoped pending this request>

## Users and context
- **Target user group (and other services likely to share this need):** …
- **Frequency of use:** …
- **Devices and physical setting:** …
- **Pace, interruptions and solo vs with another person:** …

## Evidence and user needs
- …

## Closest established patterns in other public-sector systems
For the DHCW design system team to weigh — never copied directly into a service before the design system adopts or approves them:
- **NHS.UK / GOV.UK / MOJ / W3C ARIA candidate:** …
- **Known strengths and limitations:** …

## Outcome and measure
- Meets WCAG 2.2 AA and passes the design system's unit, axe and Playwright checks in every state.
- Reusable across DHCW services with all visible and announced strings parameterised for Welsh and English.

## Scope
**In:** …
**Out:** …
**Builds on:** …

## Rules and edge cases
- …

## Data
| Field or parameter | Source | Required? | Sensitive? |
|---|---|---|---|

## Clinical safety, error consequences and privacy
- **Consequences if misread or mis-entered:** …
- **Clinical safety and privacy controls:** …

## Language, accessibility and inclusion
- **Access needs (keyboard, screen readers, voice control, 400% zoom, target size 2.5.8):** …
- **Inclusion considerations:** …
- **Welsh and English (parameterised strings, plural forms, layout room for longer Welsh text):** …

## Constraints and dependencies
- Must use existing tokens in `src/tokens/` unless this request is specifically for a new token/style.

## Submission pack (GitHub issue or `design.system@wales.nhs.uk`)

- **Pre-filled GitHub issue link:** [Open pre-populated issue on `dhcw-design-system`](<github-issue-url>) *(click the link directly rather than pasting the raw URL into a browser address bar, which strips line breaks; or open [New issue](https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/issues/new) and paste the Markdown block below. Never include real patient data, internal URLs or personal emails on a public repo.)*
- **Alternative (if sharing internal-only screenshots):** email `design.system@wales.nhs.uk` with the template below.

```markdown
## Summary of user need
<1–2 sentences>

- **Gap type:** <component | pattern | style>
- **Proposed name:** `<gap-name>` (factory ref `<story-id>`)
- **Design system version checked:** `<DS_TAG>`
- **DHCW service or team:** <product-or-work-folder>

## Why existing DHCW design system items cannot meet this need
- **Existing items checked:** <closest-items>
- **What goes wrong for users if forced into existing items:** [Fill in: concrete usability, accessibility, clinical safety or Welsh impact]
- **Candidate public-sector reference:** <NHS.UK / GOV.UK / ARIA or none>

## Users, context and evidence
- **Who needs this and how often:** [Fill in: user group, setting, frequency]
- **Evidence or other DHCW services sharing this need:** [Fill in: research findings, support tickets, incidents, or "Discovery assumption"]

## Accessibility, inclusion and Welsh/English
- **Access and inclusion considerations:** [Fill in: keyboard, screen readers, voice control, 400% zoom, shared screen]
- **Welsh and English considerations:** [Fill in: parameterised strings, plural forms, longer Welsh labels]
```

## Open questions
1. **Blocking** Does the DHCW design system team accept `<gap-name>` as a new <component | pattern | style>, or recommend an existing pattern instead? Who: DHCW design system team (`design.system@wales.nhs.uk`).
2. **Blocking** Run `grill-request` on `work/design-system/<gap-name>/request.md` with a designer before starting `write-story` or `build-in-design-system`. Who: requester and design system team.

## Assumptions
- Service wireframes in `work/<area>/<name>` keep a visible `.wf-gap` placeholder (or an agreed existing-component fallback) until the design system team decides.
