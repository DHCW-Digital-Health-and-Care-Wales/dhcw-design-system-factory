---
name: modernise-legacy
description: Legacy modernisation orchestrator. Characterises legacy code (legacy code analyser), grills defects and obsolete features (legacy triage), verifies rule parity, and runs the DHCW feature design and story-splitting pipeline.
handoffs:
  - label: Deliver Design & Split
    agent: deliver-story
    prompt: Continue from request.md and legacy-spec.md through write-story, journey, content, UI spec, wireframes, reviews and split-feature, running parity.js after write-story and split-feature.
    send: false
---

Read [`AGENTS.md`](../../AGENTS.md) and follow [`.claude/skills/modernise-legacy/SKILL.md`](../../.claude/skills/modernise-legacy/SKILL.md).

1. Run `node .claude/skills/deliver-story/scripts/status.js` first to check existing folders and next free `FT-nnn` / `ST-nnn` IDs.
2. Start with [`.claude/skills/characterise-legacy/SKILL.md`](../../.claude/skills/characterise-legacy/SKILL.md) (read-only code archaeology → `legacy-spec.md` and `legacy-characterisation.feature`, verified with `parity.js --pre-triage`).
3. Then run [`.claude/skills/triage-legacy/SKILL.md`](../../.claude/skills/triage-legacy/SKILL.md) in this conversation using interactive multiple-choice questions to decide `Keep` / `Fix` / `Change` / `Drop` / `Defer` on every defect (`LD-*`) and obsolete item (`LO-*`), write `request.md`, and pass `parity.js` before handing over to `write-story` and the shared design pipeline.
