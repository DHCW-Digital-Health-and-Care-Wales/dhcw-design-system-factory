---
description: Grill a new service, screen or component request — from a one-line prompt or a filled intake/MS Form — in short multiple-choice rounds and write work/<area>/<name>/request.md (request clarifier).
---

Follow [`AGENTS.md`](../../AGENTS.md), [`.claude/skills/grill-request/SKILL.md`](../../.claude/skills/grill-request/SKILL.md) and [`.claude/skills/grill-request/references/ucd-questions.md`](../../.claude/skills/grill-request/references/ucd-questions.md) for the user's request. Run `node .claude/skills/deliver-story/scripts/status.js` first to check existing folders and the next free `ST-nnn` / `FT-nnn` IDs, and run `node .claude/skills/grill-request/scripts/check-intake.js` when checking an existing `intake.md` or `request.md`.
