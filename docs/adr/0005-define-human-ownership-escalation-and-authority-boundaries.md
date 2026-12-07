# Define human ownership, escalation and authority boundaries

**Status:** Proposed
**Updated:** 2026-12-07
**Deciders:** DHCW service factory team, from review feedback by Emma

## Summary

Skills had no named human discipline owner or source-material review schedule, escalation depended on ad-hoc `**Blocking**` notes, and two review outputs (`a11y-review.md` and `qa-report.md`) used verdict wording (`Result: ready`, `Summary and verdict: Ready`) that read like an approval. We will maintain a skill ownership and source-material register in `context/skill-ownership.md` (checked by `check-ownership.js`), define five mandatory stop-and-escalate triggers in `AGENTS.md`, state plainly that AI supports professional judgement without replacing it, and restrict agents to **recommending and flagging** rather than approving designs, content, compliance or decisions.

## Drivers

- **Clear human ownership and current source material.** Emma noted that each agent/skill needs a clear human or team owner so the link to professional input is explicit, owners participate in testing and feedback, and skills do not drift onto out-of-date guidance.
- **Explicit escalation points.** Emma asked for clear stop-points where work escalates to humans — particularly for exceptions, conflicting guidance and high-risk decisions.
- **Supporting, not replacing, professional judgement.** People running the factory or reading its outputs must understand that they remain responsible for reviewing and validating the work.
- **No AI approval authority.** Emma noted that agents must not have authority to approve a design, piece of content or decision — they should recommend or flag instead. Only `clinical-safety-review` previously carried an explicit non-sign-off disclaimer (`Draft for Clinical Safety Officer review`), whereas `accessibility-review` and `test-in-design-system` used `Result: ready` / `Summary and verdict: Ready`.

## Options

### Option 1: Informal ownership and existing review gates

Rely on git history to see who maintains each skill, keep existing `**Blocking**` conventions without enumerating triggers, and leave `ready` / `verdict` wording in templates.

### Option 2: Put owner metadata inside every `SKILL.md` frontmatter only

Add `owner:` and `last-reviewed:` YAML fields to all 19 `SKILL.md` files, with no central register or escalation table.

### Option 3: Central ownership register + automated currency check + explicit escalation and non-approval rules

Keep one human-readable register in `context/skill-ownership.md` mapping all 19 skills to their owning DHCW discipline, named lead/contact, authoritative source material, review cadence and escalation directory; verify it automatically via `check-ownership.js` (and `status.js`); define five mandatory escalation triggers in `AGENTS.md`; and replace verdict/approval wording across skills and templates with recommendations and flags.

## Options analysis

### Option 1: Informal ownership and existing gates

- Pro: no extra files or checks.
- Con: leaves source-material currency invisible, keeps `verdict: Ready` language in accessibility and QA outputs, and leaves agents to guess when a trade-off is risky enough to escalate.

### Option 2: YAML frontmatter across 19 files only

- Pro: metadata sits inside each skill file.
- Con: hard for discipline leads to scan ownership and review dates across the whole factory in one place, and custom frontmatter fields risk clashing with strict skill parsers across Claude Code, Copilot and Antigravity.

### Option 3: Central register + currency script + escalation and non-approval rules

- Pro: anyone can see in one table (`context/skill-ownership.md`) which DHCW profession owns each skill, what source material it depends on, when it was last checked, and whom to escalate to.
- Pro: `check-ownership.js` (called from `status.js`) catches orphaned new skills, stale review dates, and `DS_TAG` lagging behind a newer cached version in `work/_design-system/`.
- Pro: `a11y-review.md` and `qa-report.md` now match `clinical-safety.md` — explicit non-sign-off disclaimers and `Recommendation for human reviewer` instead of `verdict: Ready` — and agents never write `**Decided:**` without a human's answer (`**Decided (by <name/role>, <date>):**`).
- Con: discipline teams still need to fill in individual `<assign named lead>` names alongside the team owners in `context/skill-ownership.md`. `check-ownership.js` lists the remaining slots until they are filled.

## Recommendation

**Option 3: central ownership register, automated currency check, and explicit escalation and non-approval rules.**

### Consequences

- Pro: clear line from every AI skill to a DHCW professional discipline and its source material.
- Pro: consistent human-authority boundary across accessibility, clinical safety, content, page design, feedback and QA outputs.
- Con: skill owners must update `Last reviewed` in `context/skill-ownership.md` when reviewing source material every 90–180 days (or on `DS_TAG` upgrades).

### Confirmation

- `node .claude/skills/deliver-story/scripts/check-ownership.js` verifies all 19 `.claude/skills/` folders have a discipline owner, valid review date within `Max age (days)`, and current `DS_TAG`.
- `AGENTS.md` (*Human ownership, escalation and authority*), `deliver-story`, `modernise-legacy`, `accessibility-review`, `test-in-design-system`, `apply-feedback`, `design-pages` and `content-design` enforce recommendation/flagging language and mandatory escalation stop-points.

## More information

- Feedback: "Relationship between humans and AI", from Emma.
- Related: [ADR 0001](0001-name-ai-agents-by-function.md) (functional agent labels), [ADR 0002](0002-mark-ai-generated-output.md) (`AI-generated draft` and `Reviewed by:` provenance), and [ADR 0004](0004-escalate-design-system-gaps-instead-of-inventing-ui.md) (escalating design system gaps).
