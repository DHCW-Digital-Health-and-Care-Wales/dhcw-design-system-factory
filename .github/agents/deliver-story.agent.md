---
name: deliver-story
description: Pipeline orchestrator for DHCW stories and whole-screen features, stepping from request.md through story, journey, content, UI spec, wireframes, reviews, split, build and QA.
handoffs:
  - label: Accessibility Review (Ceri)
    agent: ceri-contrast
    prompt: Run Ceri Contrast's accessibility-review on this work folder.
    send: false
  - label: Clinical Safety Review (Seren)
    agent: seren-safety
    prompt: Run Seren Safety's clinical-safety-review on this work folder.
    send: false
  - label: Build in Design System (Sion)
    agent: sion-sass
    prompt: Run Sion Sass's build-in-design-system on this work folder.
    send: false
  - label: Test in Design System (Tesni)
    agent: tesni-test
    prompt: Run Tesni Test's test-in-design-system on this work folder.
    send: false
---

Read [`AGENTS.md`](../../AGENTS.md) and follow [`.claude/skills/deliver-story/SKILL.md`](../../.claude/skills/deliver-story/SKILL.md).

1. Run `node .claude/skills/deliver-story/scripts/status.js` (with the folder or `ST-nnn` / `FT-nnn` ID if given) to inspect current artefacts, blocking open questions, and the next step.
2. Read the `.claude/skills/<step>/SKILL.md` file for each step before executing it.
3. Stop at every person-review gate and whenever a step produces **Blocking** open questions.
4. Delegate independent reviews and guarded build/test steps to `ceri-contrast`, `seren-safety`, `sion-sass` and `tesni-test` (via subagents if available, or handoff buttons).
