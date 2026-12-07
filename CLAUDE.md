@AGENTS.md

## Claude Code

- Skills live in `.claude/skills/`; the four independent/guarded agents (`component-builder`, `component-tester`, `accessibility-checker`, `clinical-hazard-checker`) live in `.claude/agents/` and inherit your chosen session model (`model: inherit`) so they don't burn extra quota unless you choose Opus. People can ask for an agent by its label or skill name, for example "Ask the page spec writer to design the pages for `design-system/auto-complete`", and the matching skill applies.
- For any brand-new request, run the `grill-request` skill in this conversation; when replacing legacy code (WinForms, WebForms, .NET, SQL procs), run `modernise-legacy` (`characterise-legacy` → `triage-legacy` → `parity.js` → `write-story` and design). Don't jump straight to `write-story`.
- To check progress, next free IDs or blocking questions across `work/`, run `node .claude/skills/deliver-story/scripts/status.js`. To run or resume the pipeline end to end, use `deliver-story`.
- For a whole screen (for example "implement the session screen in WIS"), grill it as a feature (`FT-nnn`). It's designed once, then `split-feature` splits it into stories.
- When reviewers send comments back on a design or prototype, use `apply-feedback` (feedback applier) so upstream specs, wireframes and `share/` stay in sync.
- To send a design to someone, use `share-prototype` (one offline HTML file); to package `[CY: needs translation]` strings for Welsh Language Services or import translations back, use `prepare-translation`; to add or refresh a product profile in `context/products/`, use `onboard-product`.
