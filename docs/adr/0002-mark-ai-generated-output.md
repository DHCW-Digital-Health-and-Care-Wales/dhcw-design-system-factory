# Mark everything AI agents produce as AI-generated

**Status:** Proposed
**Updated:** 2026-12-07
**Deciders:** DHCW service factory team, from review feedback by Chae

## Summary

Factory outputs (requests, stories, specs, hazard logs, wireframes, test reports, patches) didn't say they were made by AI, and many of them leave the repository: prototypes get emailed, stories get pasted into Azure DevOps, patches get committed to the design system. We'll put a clear AI marker on every output, with which agent made it, when, and whether a person has reviewed it yet. The marker stays with the work wherever it goes.

## Drivers

- **Feedback.** Chae recommended a clear AI marker on any AI-generated output, to stay transparent, avoid confusion between human and AI-authored content, and let people apply the right level of trust and scrutiny.
- **Outputs travel.** `share/<name>-wireframes.html` is designed to be emailed to clinicians and users, `story.md` is pasted into Azure DevOps, and `changes.patch` ends up in the design system's history. Out of context, nothing showed they were AI-drafted.
- **Clinical safety.** `clinical-safety.md` is a draft hazard log for a Clinical Safety Officer. The CSO needs to know it was drafted by an AI agent, and whether anyone has checked it.
- **Review status was invisible.** The pipeline has person-review gates, but the files didn't record whether a person had actually looked at them.
- **[ADR 0001](0001-name-ai-agents-by-function.md)** removes human persona names. Without a marker, an unsigned document could just as easily look like a person's work.

## Options

### Option 1: No marker

Rely on the repository and folder to show the work came from the factory.

### Option 2: A one-line banner

Put "AI-generated draft" at the top of every output, and nothing else.

### Option 3: Banner, provenance and review status

At the top of every output: "AI-generated draft", the agent and skill that made it, the date, and a **Reviewed by** line that only a person fills in. The marker is adapted to each format: Gherkin, wireframes, shared prototypes and patches.

### Option 4: A separate provenance file

Keep one `provenance.json` per work folder listing which agent wrote each file, and leave the files themselves unmarked.

### Option 5: Git commit trailers only

Mark AI involvement in commit messages and nowhere else.

## Options analysis

### Option 1: No marker

- Pro: no change.
- Con: doesn't answer the feedback, and fails as soon as a file leaves the repository.

### Option 2: A one-line banner

- Pro: simple and visible.
- Con: doesn't say which agent made it, so people can't trace a problem back to a skill.
- Con: doesn't show whether anyone has checked it, which is what decides how much to trust it.

### Option 3: Banner, provenance and review status

- Pro: anyone reading the file, wherever it ends up, can see it's an AI draft, where it came from, and whether a person has signed it off.
- Pro: one format for Markdown, adapted for each other file type, so the rule is easy to follow.
- Pro: `status.js` can list drafts nobody has reviewed yet.
- Con: three extra lines in every file, and people need to remember to fill in **Reviewed by**.
- Con: files already in `work/` don't have it.

### Option 4: A separate provenance file

- Pro: keeps the documents themselves clean.
- Con: the marker is lost the moment a file is emailed, pasted or committed on its own, which is exactly when it's needed.

### Option 5: Git commit trailers only

- Pro: standard, and invisible to readers who don't need it.
- Con: `work/` isn't tracked by git, so most outputs are never committed here. And people reading an emailed prototype or a story in Azure DevOps never see git history.

## Recommendation

**Option 3: banner, provenance and review status**, because it's the only option where the marker travels with the work, and it tells the reader how much checking has been done.

| Output | Marker |
|---|---|
| Markdown (`request.md`, `brief.md`, `journey.md`, `content.md`, `ui-spec.md`, reviews, reports, `story.md` and others) | A block straight after the title with **AI-generated draft**, the agent's label and skill, the date it was created, and **Reviewed by:** *not yet reviewed*. The exact format is in `AGENTS.md`. |
| Gherkin (`story.feature`, `feature.feature`, `legacy-characterisation.feature`) | An `@ai-generated` tag, plus the same two lines as `#` comments under `Feature:`. The tag stays when scenarios move into stories or product test suites. |
| Wireframes | A visible *AI-generated wireframe* note on the index page and in every page's notes panel, outside the service's own content, added by the wireframe kit |
| Shared prototype | An *AI-generated draft* badge in the bundle's top bar, added by `bundle.js` |
| `build/changes.patch` | A header before the diff (which `git apply` ignores) asking the person who commits it to keep an `AI-assisted:` trailer in the commit message. No AI comments inside the design system's source. |
| CSV and JSON | No marker in the file; the companion Markdown file (for example `translation-pack.md`) carries it |

Rules:

- Only a person replaces *not yet reviewed*, with their name, role and date. An agent never marks anything as reviewed.
- If an agent changes a file a person has reviewed, it sets **Reviewed by** to `changed by <label> on <date> after review by <name>; needs review again`.
- Nobody removes the marker, even after review. A reviewed file is still an AI draft that a person has checked, not a person's own work.

### Consequences

- Pro: readers can always tell AI-drafted work from human work, and how far to trust it.
- Pro: the review gates in `deliver-story` now leave a record in the files themselves.
- Con: a little more text in every output, including stories pasted into Azure DevOps. That's intended.
- Con: `status.js` warns about files in older work folders with no marker until someone adds one or the work is archived.
- Other: the marker is about honesty, not quality. It doesn't replace the review gates, the accessibility checker, the clinical hazard checker or CSO sign-off.

### Confirmation

- The output templates in each skill's `references/` include the marker, and `AGENTS.md` (*Marking AI-generated work*) makes it a rule for every skill and agent.
- `node .claude/skills/deliver-story/scripts/status.js` flags *AI draft(s) unreviewed* for each work item, and warns about outputs with no marker.
- The wireframe kit, `share-prototype` and `make-patch.js` add their markers automatically, so they can't be forgotten.
- Possible next step: have `wireframes/scripts/test.js` and `share-prototype/scripts/check.js` fail if the marker is missing.

## More information

- Feedback: "AI carbon", from Chae.
- Related: [ADR 0001](0001-name-ai-agents-by-function.md), naming agents by function, from the same round of feedback.
- Look at this again if DHCW or NHS Wales publishes organisation-wide guidance on labelling AI-generated content, so we can match its wording and format.
