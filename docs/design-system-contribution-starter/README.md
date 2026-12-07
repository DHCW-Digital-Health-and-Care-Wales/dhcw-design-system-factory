# Starter contribution-route pack for `nhsw-component-library`

> **AI-generated draft** · Agent: Content drafter (`content-design`) · Created: 2026-12-07
>
> **Reviewed by:** not yet reviewed

These starter files sit in `dhcw-service-factory` (because factory agents never write directly into `..\nhsw-component-library`). Once the DHCW design system team and UCD leads agree how the beta Contribution route works, review and copy them into a branch on `nhsw-component-library`:

| Starter file here | Target path in `nhsw-component-library` | Purpose |
|---|---|---|
| [`contribute.html`](contribute.html) | `preview/contribute.html` | Public docs-site page (*Propose or contribute a component or pattern*) explaining when to request something, what evidence informs the beta roadmap, and linking to GitHub Issues and `design.system@wales.nhs.uk`. |
| [`component-or-pattern-request.yml`](component-or-pattern-request.yml) | `.github/ISSUE_TEMPLATE/component-or-pattern-request.yml` | Structured GitHub Issue Form with hint text, pre-populated placeholders, and a mandatory public-repo privacy check. |

## Also recommended in `nhsw-component-library`

1. **Link `contribute.html` from `preview/contact-us.html` and the footer/top nav** once approved.
2. **Add a rule to `.agent/design-system-rules.md` under `## Do not`** so coding agents used *outside* this factory redirect users to the Contribution route too:
   ```markdown
   - Invent new `nhsw-*` components, modifiers, tokens or cobbled workarounds when a service needs something that does not exist in this release. State the gap plainly and direct the user to open a component/pattern request on https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/issues/new (or email design.system@wales.nhs.uk — see https://dhcw-digital-health-and-care-wales.github.io/dhcw-design-system/contribute.html).
   ```
3. **Update `context/dhcw-design-system.md`** in this repository to point at `/contribute.html` once deployed.
