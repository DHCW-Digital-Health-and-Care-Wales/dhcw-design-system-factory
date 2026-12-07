# Name AI agents by what they do

**Status:** Proposed
**Updated:** 2026-12-07
**Deciders:** DHCW service factory team, from review feedback by Emma and Chae

## Summary

The factory's 17 agents had human persona names, such as Griff Grill, Huw Eye, Seren Safety and Sion Sass. Reviewers said the names hid what each agent does, and made the agents seem like people. We'll name each agent with a functional label that says what it does, such as *content drafter* or *accessibility checker*, and drop the human names everywhere, including the IDs of the four standalone agents.

## Drivers

- **People couldn't tell what an agent does from its name.** Emma suggested naming agents by task or capability, for example "content review" or "content quality checker", so people know straight away what each one will help them do. That also scales better as we add agents: a new label is obvious, a new persona has to be learned.
- **Human names blur the line between people and machines.** Chae suggested functional labels instead of human names, to keep the distinction clear and reduce the risk of people trusting the output too much.
- **Over-trust matters more here than in most places.** The factory drafts clinical safety hazard logs, accessibility reviews and test reports. A line like "Produced by Seren Safety (Clinical Safety Reviewer)" can read as a named person's review, when only a Clinical Safety Officer can sign off clinical safety.
- **The names were common Welsh first names and real job titles.** Huw, Carys, Ceri, Nia and others could easily belong to colleagues. Roles such as *Content Designer*, *UI Designer* and *Clinical Safety Reviewer* are jobs that people at DHCW hold.
- **The personas were spreading into outputs.** Pronouns ("his spec", "what he deviated on"), possessives ("Carys's wording") and hand-off messages written as if between colleagues.

## Options

### Option 1: Keep the persona names

Leave Griff Grill, Huw Eye and the rest as they are.

### Option 2: Keep the personas, but lead with the role

Write "Accessibility Checker (Ceri Contrast)" instead of "Ceri Contrast (Accessibility Checker)", and keep the persona as a secondary name.

### Option 3: Functional labels only

Replace every persona with a short label that says what the agent does (a task plus an agent noun such as *checker*, *builder*, *writer*), and rename the four standalone agent IDs to match. Skill names (`grill-request`, `write-story` and so on) stay the same.

### Option 4: Skill names only

Drop display names altogether and refer to everything by its skill ID, such as `content-design` or `build-in-design-system`.

## Options analysis

### Option 1: Keep the persona names

- Pro: no change; the names are memorable and friendly.
- Con: doesn't address either piece of feedback.
- Con: keeps the over-trust risk in clinical and accessibility outputs.

### Option 2: Keep the personas, but lead with the role

- Pro: small change; the role becomes the first thing people read.
- Con: the human name is still there, so the agents still seem like people.
- Con: several roles are real human job titles, so the role alone still suggests a person.

### Option 3: Functional labels only

- Pro: the name explains the job, which is what Emma asked for.
- Pro: there's no human name or human job title to confuse with a colleague, which is what Chae asked for.
- Pro: new agents follow a simple rule (what it does + agent noun) instead of inventing a persona.
- Con: renaming the agent IDs (`sion-sass`, `tesni-test`, `ceri-contrast`, `seren-safety`) breaks anything that calls them by their old ID.
- Con: some warmth and memorability is lost.

### Option 4: Skill names only

- Pro: one name per thing, nothing to keep in sync.
- Con: skill IDs are verb phrases written for tools (`build-in-design-system`), and read awkwardly in sentences and hand-offs.
- Con: four standalone agents share their skill's job but not its name, so the two would still need explaining.

## Recommendation

**Option 3: functional labels only.** It's the only option that answers both pieces of feedback, and the cost of the rename is a one-off.

| Skill | Label | Was |
|---|---|---|
| `grill-request` | Request clarifier | Griff Grill |
| `onboard-product` | Product profiler | Dewi Discovery |
| `characterise-legacy` | Legacy code analyser | Llewelyn Legacy |
| `triage-legacy` | Legacy triage | Bryn Bridge |
| `write-story` | Story writer | Gethin Gherkin |
| `map-journey` | Journey mapper | Nia Navigation |
| `content-design` | Content drafter | Carys Copy |
| `design-pages` | Page spec writer | Huw Eye |
| `wireframes` | Wireframe builder | Wendy Wireframe |
| `accessibility-review` | Accessibility checker (agent `accessibility-checker`) | Ceri Contrast (`ceri-contrast`) |
| `clinical-safety-review` | Clinical hazard checker (agent `clinical-hazard-checker`) | Seren Safety (`seren-safety`) |
| `share-prototype` | Prototype bundler | Wendy Wireframe |
| `apply-feedback` | Feedback applier | Rhian Review |
| `prepare-translation` | Translation packager | Teleri Translation |
| `split-feature` | Feature splitter | Ffion Feature |
| `build-in-design-system` | Component builder (agent `component-builder`) | Sion Sass (`sion-sass`) |
| `test-in-design-system` | Component tester (agent `component-tester`) | Tesni Test (`tesni-test`) |

Rules for naming agents from now on:

- Say what it does: a task plus an agent noun, in sentence case (*accessibility checker*, *component builder*).
- Don't use a human name, or a human job title that someone at DHCW holds. That's why it's *content drafter*, not *content designer*, *page spec writer*, not *UI designer*, and *clinical hazard checker*, not *clinical safety reviewer*.
- No pronouns, personalities or first-person opinions in skills, logs or outputs. Write "it", or use the label.
- Where a label could be read as a person, add "agent" ("the content drafter agent").
- Each standalone agent's ID is its label in kebab case.

### Consequences

- Pro: people can see from the name what each agent is for, and that it's a machine.
- Pro: outputs and hand-offs no longer read as if a named colleague wrote or reviewed them.
- Con: anyone calling an agent by its old ID (`sion-sass`, `tesni-test`, `ceri-contrast`, `seren-safety`), or asking for a persona by name, needs to use the new label. Copilot hand-off buttons and Antigravity instructions have been updated in the same change.
- Con: people who learned the personas need telling. The table above is the lookup.
- Other: *Legacy triage* is named after its activity rather than as an agent noun, because "legacy triager" reads badly.
- Other: work already in `work/` may still mention the old names. That's history, and doesn't need rewriting.

### Confirmation

- Every skill, agent file, README table and script message uses the labels above. This command should find nothing outside `docs/adr/`:
  `git grep -nE "Griff|Dewi|Llewelyn|Bryn Bridge|Gethin|Nia Navigation|Carys|Huw|Wendy|Ceri|Seren|Rhian|Teleri|Ffion|Sion|Tesni|sion-sass|tesni-test|ceri-contrast|seren-safety" -- . ":!docs/adr" ":!work"`
- Pull requests that add an agent are checked against the naming rules above.
- `deliver-story` tells the orchestrator to use labels, not human names, in hand-offs and progress messages.

## More information

- Feedback: "Naming AI agents", suggestions from Emma (task or capability names) and Chae (functional labels instead of human names).
- Related: [ADR 0002](0002-mark-ai-generated-output.md) adds a visible AI marker to everything the agents produce, from the same round of feedback.
- Look at this again if we add many more agents and the labels start to clash, or if user research shows people still treat the agents' output as a person's.
