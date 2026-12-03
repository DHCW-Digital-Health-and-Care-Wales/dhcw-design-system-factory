@AGENTS.md

## Claude Code

- Skills live in `.claude/skills/`; the three agents (`sion-sass`, `tesni-test`, `ceri-contrast`) live in `.claude/agents/`. People can still ask for a persona by name, for example "Ask Huw Eye to design the pages for ST-123", and the matching skill applies.
- For any new request, run the `grill-request` skill in this conversation. Don't jump straight to `write-story`.
- To run the whole pipeline for a story or a feature, use the `deliver-story` skill.
- For a whole screen (for example "implement the session screen in WIS"), grill it as a feature (`FT-nnn`). It's designed once, then `split-feature` splits it into stories.
- To send a design to someone, use the `share-prototype` skill: one HTML file that opens offline.
