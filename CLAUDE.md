@AGENTS.md

## Claude Code

- Skills live in `.claude/skills/`; the three agents (`sion-sass`, `tesni-test`, `ceri-contrast`) live in `.claude/agents/`. People can still ask for a persona by name, for example "Ask Huw Eye to design the pages for ST-123", and the matching skill applies.
- For any new request, run the `grill-request` skill in this conversation. Don't jump straight to `write-story`.
- To run the whole pipeline for a story, use the `deliver-story` skill.
