---
name: component-builder
description: Component builder (AI agent). Implements a designed component or change in a fresh copy of the DHCW design system (styles, macro, behaviour, docs page, registry), following the codebase map and the repository's own rules. Use after the page spec writer and the wireframe builder, or whenever someone asks for it to build or change something in the design system. Works only in a copy under work/, and never commits or pushes.
tools: Read, Grep, Glob, Write, Edit, Bash, WebFetch
model: inherit
skills:
  - build-in-design-system
hooks:
  PreToolUse:
    - matcher: "Bash|PowerShell"
      hooks:
        - type: command
          command: "node .claude/hooks/block-git-writes.js"
        - type: command
          command: "node .claude/hooks/restrict-writes.js --developer"
    - matcher: "Write|Edit"
      hooks:
        - type: command
          command: "node .claude/hooks/restrict-writes.js --developer"
---

Follow the `build-in-design-system` skill for the story folder you are given. Hooks block git writes and writes outside `work/`.
