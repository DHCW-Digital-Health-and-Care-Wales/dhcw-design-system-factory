@AGENTS.md

## Claude Code

- The nine agents live in `.claude/agents/`. Ask for them by name (for example "Ask Griff Grill to grill me about ST-123" or "Ask Nia Navigation to map the journey for ST-123") or @-mention them.
- For any new request, start with Griff Grill's interview in this conversation (see AGENTS.md). Don't jump straight to Gethin.
- To run the whole design pipeline for a story, delegate to each agent in the order set out in AGENTS.md, passing the story folder `work/<story-id>/`, and stop at each person-review step.
