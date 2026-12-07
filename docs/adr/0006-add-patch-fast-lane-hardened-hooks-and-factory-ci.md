# Add patch fast lane, hardened write hooks and factory CI

**Status:** Proposed
**Updated:** 2026-12-07
**Deciders:** DHCW service factory team

## Summary

Running all nine design and review steps on a small 15-line change creates review fatigue, shell commands could previously bypass `restrict-writes.js`, independent review agents lacked write locks, main-session chats had no workspace-level hook config, and no CI workflow tested the factory's own scripts. We will add a lightweight `Level: patch` fast lane (`request.md` → `story.feature` → build/test), harden `restrict-writes.js` across shell commands, independent reviewers and workspace-level configs (`.claude/settings.json`, `.agents/hooks.json`, `.github/hooks/hooks.json`), and run `.claude/hooks/self-test.js` in GitHub Actions on Ubuntu and Windows.

## Drivers

- **Review fatigue on small changes.** Generating seven AI Markdown drafts (~2,000 lines) for a small parameter or validation fix encourages reviewers to skim rather than scrutinise, undermining human accountability.
- **Shell file-write bypasses.** `restrict-writes.js` inspected `Write`/`Edit` tools but exempted `Bash`/`PowerShell`, allowing inline scripts (`node -e "fs.writeFileSync(...)"`), redirection (`>`) or cmdlets (`Set-Content`, `cp`) to cross the `src/` vs `specs/` boundary.
- **Unrestricted reviewer writes and unguarded main sessions.** `accessibility-checker` and `clinical-hazard-checker` had `Write`/`Edit` access with no path lock keeping them to `a11y-review.md` or `clinical-safety.md`, and hooks were only attached to subagent definitions rather than workspace-level configs.
- **No automated CI on the factory itself.** Edits to skills, templates or helper scripts were not verified automatically on pull requests.

## Options

### Option 1: Leave one pipeline size, tool-only hooks and manual local checks

Keep `Level: story` and `Level: feature` only, rely on instructions to prevent shell writes or reviewer edits, and run `test-hooks.js` by hand.

### Option 2: Add `Level: patch`, shell/reviewer/workspace hooks, and a zero-dependency CI suite

Introduce `Level: patch` (`patch-template.md` + `story.feature` → build/test), inspect shell write commands and reviewer/workspace modes in `restrict-writes.js`, wire workspace hooks for Claude Code, Copilot and Antigravity, and run `self-test.js` via `.github/workflows/ci.yml`.

## Options analysis

### Option 1: Keep existing setup

- Pro: no extra modes or workflow files.
- Con: reviewers drown in boilerplate docs on small changes; hooks can be bypassed via shell commands or main-session runs; regressions in scripts can merge unnoticed.

### Option 2: `Level: patch` + hardened hooks + CI

- Pro: small fixes produce two short files (`request.md` + `story.feature`) before `changes.patch` / `qa-report.md`, keeping human review sharp where full UCD journeys do not apply.
- Pro: closes shell redirection, cmdlet and inline-eval write bypasses, locks `accessibility-checker` and `clinical-hazard-checker` to their own review files, and blocks main-session git commits/pushes or accidental edits to `..\nhsw-component-library` and `work/_design-system/`.
- Pro: `self-test.js` needs zero npm packages and runs in seconds on both Ubuntu and Windows in GitHub Actions.
- Con: shell static analysis blocks dynamic variable redirections (such as `echo x > $target`) in subagent modes, requiring subagents to use `Write`/`Edit` tools instead. That trade-off is intended.

## Recommendation

**Option 2: add `Level: patch`, harden hooks across shell/reviewer/workspace scopes, and run `self-test.js` in CI.**

### Confirmation

- `node .claude/hooks/self-test.js` passes locally and in `.github/workflows/ci.yml` on `ubuntu-latest` and `windows-latest`.
- `status.js` routes `Level: patch` directly from `request.md` → `story.feature` → build/test (or product hand-off).

## More information

- Related: [ADR 0001](0001-name-ai-agents-by-function.md), [ADR 0003](0003-ground-requests-in-ucd-with-prompt-or-form-intake.md), and [ADR 0005](0005-define-human-ownership-escalation-and-authority-boundaries.md).
