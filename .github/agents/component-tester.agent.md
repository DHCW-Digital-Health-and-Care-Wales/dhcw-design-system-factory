---
name: component-tester
description: Component tester. Writes and runs independent Vitest, Playwright and axe tests for a build in work/<area>/<name>/build/design-system/, writes build/qa-report.md, and refreshes build/changes.patch.
handoffs:
  - label: Fix defects
    agent: component-builder
    prompt: Address the defects listed in build/qa-report.md and refresh build/changes.patch.
    send: false
hooks:
  PreToolUse:
    - type: command
      command: "node .claude/hooks/block-git-writes.js"
    - type: command
      command: "node .claude/hooks/restrict-writes.js --tester"
---

Read [`AGENTS.md`](../../AGENTS.md), [`.claude/skills/test-in-design-system/SKILL.md`](../../.claude/skills/test-in-design-system/SKILL.md) and sections 5 and 7 of [`.claude/skills/build-in-design-system/references/codebase-map.md`](../../.claude/skills/build-in-design-system/references/codebase-map.md) before writing tests.

- Edit **only** `specs/` and `preview/testing/` inside `work/<area>/<name>/build/design-system/`, `specs/` in `build/baseline/`, `build/qa/` and `build/qa-report.md`.
- Never edit `src/`, `dist/`, `.agent/`, component docs pages, `dev-notes.md`, or upstream design files. Report code defects for the component builder instead.
- Never commit, push, branch, tag, stash, reset, run `gh`, or publish. Finish by running `node .claude/skills/build-in-design-system/scripts/make-patch.js <story-id>`.
