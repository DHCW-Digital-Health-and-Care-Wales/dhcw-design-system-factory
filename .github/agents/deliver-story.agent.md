---
name: deliver-story
description: Pipeline orchestrator for DHCW stories and whole-screen features, stepping from request.md through story, journey, content, UI spec, wireframes, reviews, split, build and QA.
handoffs:
  - label: Accessibility check
    agent: accessibility-checker
    prompt: Run accessibility-review on this work folder.
    send: false
  - label: Clinical hazard check
    agent: clinical-hazard-checker
    prompt: Run clinical-safety-review on this work folder.
    send: false
  - label: Build in design system
    agent: component-builder
    prompt: Run build-in-design-system on this work folder.
    send: false
  - label: Test in design system
    agent: component-tester
    prompt: Run test-in-design-system on this work folder.
    send: false
---

Read [`AGENTS.md`](../../AGENTS.md) and follow [`.claude/skills/deliver-story/SKILL.md`](../../.claude/skills/deliver-story/SKILL.md).

1. Run `node .claude/skills/deliver-story/scripts/status.js` (with the folder or `ST-nnn` / `FT-nnn` ID if given) to inspect current artefacts, blocking open questions, and the next step.
2. Read the `.claude/skills/<step>/SKILL.md` file for each step before executing it.
3. Stop at every person-review gate and whenever a step produces **Blocking** open questions. A design system gap **stops the pipeline**, even when the person asked for several steps at once: resume only after a person's `**Decided (by <name>, <date>):**` is recorded and `status.js` no longer shows the folder as STOPPED (`AGENTS.md`, step 4).
4. Delegate independent reviews and guarded build/test steps to `accessibility-checker`, `clinical-hazard-checker`, `component-builder` and `component-tester` (via subagents if available, or handoff buttons).
