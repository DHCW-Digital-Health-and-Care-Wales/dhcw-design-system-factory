# Antigravity configuration

`AGENTS.md` is loaded automatically alongside this file and holds the shared rules every skill and persona follows.

- All 19 factory skills live in `.claude/skills/` and are registered for Antigravity via `.agents/skills.json` (single source of truth shared with Claude Code and GitHub Copilot). People can ask for a skill or persona by name, for example "Ask Huw Eye to design the pages for `design-system/auto-complete`".
- For brand-new requests without a complete `request.md`, run `grill-request` (Griff Grill) in the main conversation using `ask_question` before `write-story`. When replacing legacy code, run `modernise-legacy` (`characterise-legacy` → `triage-legacy` using `ask_question` → `parity.js`).
- Run `node .claude/skills/deliver-story/scripts/status.js` to check existing work folders, next free `ST-nnn` / `FT-nnn` IDs, blocking questions, and what step is next without reading every file.
- When running `ceri-contrast` (`accessibility-review`), `seren-safety` (`clinical-safety-review`), `sion-sass` (`build-in-design-system`) or `tesni-test` (`test-in-design-system`) as part of an end-to-end `deliver-story` run, use `invoke_subagent` (`self`, `Model: "inherit"`) so reviews and tests stay independent. When asked to run a single step directly, run it in this conversation unless independence is required, to conserve usage quota.
- Sion Sass and Tesni Test work only inside `work/<area>/<name>/build/`, never edit design files or `specs/` across each other's boundaries, and never commit, push or publish. Run `node .claude/hooks/test-hooks.js` to verify the hook rules.
