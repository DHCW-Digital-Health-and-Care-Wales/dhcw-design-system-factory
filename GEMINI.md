# Antigravity configuration

`AGENTS.md` is loaded automatically alongside this file and holds the shared rules every skill and agent follows.

- All 19 factory skills live in `.claude/skills/` and are registered for Antigravity via `.agents/skills.json` (single source of truth shared with Claude Code and GitHub Copilot). People can ask for a skill or agent by its label or skill name, for example "Ask the page spec writer to design the pages for `design-system/auto-complete`".
- For brand-new requests without a complete `request.md`, run `grill-request` (request clarifier) in the main conversation using `ask_question` before `write-story`. When replacing legacy code, run `modernise-legacy` (`characterise-legacy` → `triage-legacy` using `ask_question` → `parity.js`).
- Run `node .claude/skills/deliver-story/scripts/status.js` to check existing work folders, next free `ST-nnn` / `FT-nnn` IDs, blocking questions, and what step is next without reading every file.
- When running `accessibility-checker` (`accessibility-review`), `clinical-hazard-checker` (`clinical-safety-review`), `component-builder` (`build-in-design-system`) or `component-tester` (`test-in-design-system`) as part of an end-to-end `deliver-story` run, use `invoke_subagent` (`self`, `Model: "inherit"`) so reviews and tests stay independent. When asked to run a single step directly, run it in this conversation unless independence is required, to conserve usage quota.
- The component builder and the component tester work only inside `work/<area>/<name>/build/`, never edit design files or `specs/` across each other's boundaries, and never commit, push or publish. Run `node .claude/hooks/test-hooks.js` to verify the hook rules.
