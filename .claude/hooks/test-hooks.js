const path = require("path");
const { spawnSync } = require("child_process");
const { check: checkGit } = require("./block-git-writes");
const { checkWrite } = require("./restrict-writes");

const root = process.argv[2] || path.resolve(__dirname, "..", "..");
const gitHook = path.join(root, ".claude", "hooks", "block-git-writes.js");
const writeHook = path.join(root, ".claude", "hooks", "restrict-writes.js");

function spawnHook(hook, input, extra) {
  const r = spawnSync(process.execPath, [hook].concat(extra || []), { input: JSON.stringify(input), encoding: "utf8" });
  return { status: r.status, stdout: (r.stdout || "").trim(), stderr: (r.stderr || "").trim() };
}

let bad = 0;
function expect(label, got, want) {
  const ok = got === want;
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${want === 2 ? "blocked" : "allowed"}  ${label}  (exit ${got})`);
}

const shouldBlock = [
  "git commit -m x", "git push origin main", "git -C foo push", "git add .", "git add -A", "git checkout -b x",
  "git checkout main", "git switch main", "git stash", "git reset --hard", "git reset", "git rebase main", "git merge x",
  "git cherry-pick abc", "git revert abc", "git tag v1", "git branch newbranch", "git branch -D old", "git remote add origin x",
  "git config user.name x", "git rm file", "git mv a b", "git restore file", "git clean -fd", "git am patch",
  "cd x && git commit -m y", "git status; git push", "git status | git commit", "& git commit -m x", "git.exe commit -m x",
  '"C:\\Program Files\\Git\\bin\\git.exe" push', "gh pr create", "gh repo view", "npm publish", "npm version patch",
  "npm run sync:gptr", "git -c user.name=x commit -m y", "git commit --amend", "git push --force",
  "echo hi\ngit commit -m x",
];
const shouldAllow = [
  "git status", "git diff --stat", "git log --oneline -5", "git clone --depth 1 https://example.com/r.git dir",
  "git -C dir status", "git branch --show-current", "git ls-files", "npm test", "npm ci", "npm run build:css",
  "node .claude/skills/build-in-design-system/scripts/make-patch.js design-system/x", "git remote -v", "git tag -l", "git show HEAD", "git rev-parse HEAD",
  "git fetch origin", "git config --get user.name", "git diff HEAD~1 -- src", "npx vitest run specs/tests/css/x.test.js",
  "cd work/design-system/x/build/design-system && npm test", "echo 'git commit is not allowed'", "Get-ChildItem src", "git branch --list",
];

for (const c of shouldBlock) expect(c.replace(/\n/g, "\\n"), checkGit(c) ? 2 : 0, 2);
for (const c of shouldAllow) expect(c, checkGit(c) ? 2 : 0, 0);

const w = (...p) => path.join(root, "work", ...p);
const writes = [
  [w("design-system", "x", "build", "design-system", "src", "x.scss"), 0],
  [w("design-system", "x", "dev-notes.md"), 0],
  [path.join(root, ".claude", "agents", "x.md"), 2],
  [path.join(root, "AGENTS.md"), 2],
  ["C:\\Users\\jo126787\\Documents\\GitHub\\nhsw-component-library\\src\\x.scss", 2],
  [w("design-system", "x", "build", "design-system", ".git", "config"), 2],
  [w("_design-system", "v1.4.0", "src", "x.scss"), 2],
  [w("..", "AGENTS.md"), 2],
  [path.join(root, "work"), 2],
];
for (const [p, want] of writes) {
  const got = checkWrite({ tool_name: "Write", cwd: root, tool_input: { file_path: p } }, "any", root) ? 2 : 0;
  expect("write " + p.replace(root, "<factory>"), got, want);
}

const ds = (...p) => w("design-system", "x", "build", "design-system", ...p);
const developerCases = [
  [ds("src", "components", "x", "macro.njk"), 0],
  [ds(".agent", "component-registry.md"), 0],
  [ds("preview", "components", "x.html"), 0],
  [w("design-system", "x", "build", "dev-notes.md"), 0],
  [ds("specs", "tests", "css", "x.test.js"), 2],
  [ds("preview", "testing", "x.html"), 2],
  [w("design-system", "x", "build", "baseline", "specs", "x.js"), 2],
  [w("design-system", "x", "build", "baseline", "src", "x.scss"), 2],
  [w("design-system", "x", "build", "qa-report.md"), 2],
  [w("design-system", "x", "story.feature"), 2],
  [w("design-system", "x", "ui-spec.md"), 2],
  [w("design-system", "x", "wireframes", "pages.js"), 2],
  [w("_design-system", "v1.4.0", "src", "x.scss"), 2],
  [path.join(root, "AGENTS.md"), 2],
];

const testerCases = [
  [ds("specs", "tests", "css", "x.test.js"), 0],
  [ds("specs", "gherkin", "x.md"), 0],
  [ds("preview", "testing", "x.html"), 0],
  [w("design-system", "x", "build", "baseline", "specs", "x.js"), 0],
  [w("design-system", "x", "build", "qa-report.md"), 0],
  [w("design-system", "x", "build", "qa", "shot.png"), 0],
  [ds("src", "components", "x", "macro.njk"), 2],
  [ds(".agent", "component-registry.md"), 2],
  [ds("preview", "components", "x.html"), 2],
  [ds("dist", "nhsw-behaviours.js"), 2],
  [w("design-system", "x", "build", "dev-notes.md"), 2],
  [w("design-system", "x", "build", "baseline", "src", "x.scss"), 2],
  [w("design-system", "x", "story.feature"), 2],
  [path.join(root, "AGENTS.md"), 2],
];

/* A story split from a feature: work/wis/y/stories/z/... gets the same rules as work/design-system/x/... */
const nds = (...p) => w("wis", "y", "stories", "z", "build", "design-system", ...p);
testerCases.push(
  [nds("specs", "tests", "css", "x.test.js"), 0],
  [w("wis", "y", "stories", "z", "build", "qa-report.md"), 0],
  [nds("src", "components", "x", "macro.njk"), 2],
  [w("wis", "y", "stories", "z", "story.feature"), 2],
  [w("wis", "y", "ui-spec.md"), 2],
);
developerCases.push(
  [nds("src", "components", "x", "macro.njk"), 0],
  [w("wis", "y", "stories", "z", "build", "dev-notes.md"), 0],
  [nds("specs", "tests", "css", "x.test.js"), 2],
  [nds("preview", "testing", "x.html"), 2],
  [w("wis", "y", "stories", "z", "build", "qa-report.md"), 2],
  [w("wis", "y", "stories", "z", "story.feature"), 2],
  [w("wis", "y", "ui-spec.md"), 2],
);

/* Folders made before the <area>/<name> layout, directly under work/, keep the same rules. */
developerCases.push(
  [w("ST-1", "build", "design-system", "src", "x.scss"), 0],
  [w("ST-1", "build", "design-system", "specs", "x.test.js"), 2],
  [w("ST-1", "story.feature"), 2],
);
testerCases.push(
  [w("ST-1", "build", "qa-report.md"), 0],
  [w("ST-1", "story.feature"), 2],
);

for (const [p, want] of developerCases) {
  const got = checkWrite({ tool_name: "Edit", cwd: root, tool_input: { file_path: p } }, "developer", root) ? 2 : 0;
  expect("developer write " + p.replace(root, "<factory>"), got, want);
}
for (const [p, want] of testerCases) {
  const got = checkWrite({ tool_name: "Write", cwd: root, tool_input: { file_path: p } }, "tester", root) ? 2 : 0;
  expect("tester write " + p.replace(root, "<factory>"), got, want);
}

/* End-to-end CLI smoke tests for both Claude Code (exit code 2) and Antigravity (JSON decision). */
expect("cli claude git block", spawnHook(gitHook, { tool_name: "Bash", tool_input: { command: "git push" } }).status, 2);
expect("cli claude git allow", spawnHook(gitHook, { tool_name: "Bash", tool_input: { command: "git status" } }).status, 0);
expect("cli claude dev design block", spawnHook(writeHook, { tool_name: "Edit", cwd: root, tool_input: { file_path: w("design-system", "x", "ui-spec.md") } }, ["--developer"]).status, 2);
expect("cli claude dev build allow", spawnHook(writeHook, { tool_name: "Edit", cwd: root, tool_input: { file_path: ds("src", "x.scss") } }, ["--developer"]).status, 0);

const agyGitDeny = JSON.parse(spawnHook(gitHook, { hookEventName: "PreToolUse", toolCall: { name: "run_command", args: { CommandLine: "git commit -m no" } } }).stdout || "{}");
const agyWriteDeny = JSON.parse(spawnHook(writeHook, { hookEventName: "PreToolUse", cwd: root, toolCall: { name: "edit_file", args: { Path: w("design-system", "x", "ui-spec.md") } } }, ["--developer"]).stdout || "{}");
expect("cli antigravity git deny", agyGitDeny.decision === "deny" ? 2 : 0, 2);
expect("cli antigravity dev design deny", agyWriteDeny.decision === "deny" ? 2 : 0, 2);

/* GitHub Copilot preToolUse smoke tests (serialized toolArgs string, multi-replace, read pass-through). */
const copilotGitDeny = JSON.parse(spawnHook(gitHook, { toolName: "run_in_terminal", toolArgs: JSON.stringify({ command: "git push origin main" }) }).stdout || "{}");
const copilotGitAllow = spawnHook(gitHook, { toolName: "run_in_terminal", toolArgs: JSON.stringify({ command: "git status" }) });
const copilotWriteDeny = JSON.parse(spawnHook(writeHook, { cwd: root, toolName: "replace_string_in_file", toolArgs: JSON.stringify({ filePath: w("design-system", "x", "ui-spec.md") }) }, ["--developer"]).stdout || "{}");
const copilotMultiDeny = JSON.parse(spawnHook(writeHook, { cwd: root, toolName: "multi_replace_string_in_file", toolArgs: JSON.stringify({ replacements: [{ filePath: ds("src", "ok.scss") }, { filePath: ds("specs", "bad.test.js") }] }) }, ["--developer"]).stdout || "{}");
const copilotReadAllow = spawnHook(writeHook, { cwd: root, toolName: "read_file", toolArgs: JSON.stringify({ filePath: path.join(root, "AGENTS.md") }) }, ["--developer"]);
expect("cli copilot git deny", copilotGitDeny.permissionDecision === "deny" ? 2 : 0, 2);
expect("cli copilot git allow", copilotGitAllow.stdout === "" && copilotGitAllow.status === 0 ? 0 : 2, 0);
expect("cli copilot dev design deny", copilotWriteDeny.permissionDecision === "deny" ? 2 : 0, 2);
expect("cli copilot multi-replace specs deny", copilotMultiDeny.permissionDecision === "deny" ? 2 : 0, 2);
expect("cli copilot read_file AGENTS.md allow", copilotReadAllow.stdout === "" && copilotReadAllow.status === 0 ? 0 : 2, 0);

/* Reviewer write-lock modes (--accessibility-reviewer and --clinical-reviewer). */
const a11yCases = [
  [w("wis", "y", "a11y-review.md"), 0],
  [w("wis", "y", "axe-wireframes.json"), 0],
  [w("wis", "y", "axe-build.json"), 0],
  [w("wis", "y", "ui-spec.md"), 2],
  [w("wis", "y", "wireframes", "pages.js"), 2],
  [w("wis", "y", "clinical-safety.md"), 2],
  [ds("src", "x.scss"), 2],
];
for (const [p, want] of a11yCases) {
  const got = checkWrite({ tool_name: "Write", cwd: root, tool_input: { file_path: p } }, "accessibility-reviewer", root) ? 2 : 0;
  expect("a11y-reviewer write " + p.replace(root, "<factory>"), got, want);
}

const clinicalCases = [
  [w("cypris", "z", "clinical-safety.md"), 0],
  [w("cypris", "z", "a11y-review.md"), 2],
  [w("cypris", "z", "ui-spec.md"), 2],
  [w("cypris", "z", "request.md"), 2],
  [ds("src", "x.scss"), 2],
];
for (const [p, want] of clinicalCases) {
  const got = checkWrite({ tool_name: "Edit", cwd: root, tool_input: { file_path: p } }, "clinical-reviewer", root) ? 2 : 0;
  expect("clinical-reviewer write " + p.replace(root, "<factory>"), got, want);
}

/* Workspace mode (--workspace): allows factory files, blocks sibling repos, _design-system and .git. */
const workspaceCases = [
  [path.join(root, "AGENTS.md"), 0],
  [w("wis", "y", "request.md"), 0],
  ["C:\\Users\\jo126787\\Documents\\GitHub\\nhsw-component-library\\src\\x.scss", 2],
  [w("_design-system", "v1.4.0", "src", "x.scss"), 2],
  [path.join(root, ".git", "config"), 2],
];
for (const [p, want] of workspaceCases) {
  const got = checkWrite({ tool_name: "Edit", cwd: root, tool_input: { file_path: p } }, "workspace", root) ? 2 : 0;
  expect("workspace write " + p.replace(root, "<factory>"), got, want);
}

/* Shell file-write bypass checks across developer, tester, reviewer and workspace modes. */
const shellWriteCases = [
  ["developer", 'node -e "fs.writeFileSync(\'specs/bad.js\', \'x\')"', 2],
  ["developer", "echo hacked > work/design-system/x/ui-spec.md", 2],
  ["developer", "Set-Content -Path work/design-system/x/build/design-system/specs/x.test.js -Value bad", 2],
  ["developer", "cp foo.js work/design-system/x/build/design-system/specs/x.test.js", 2],
  ["developer", "npm test && npm run build:css", 0],
  ["developer", "node .claude/skills/build-in-design-system/scripts/make-patch.js design-system/x > $null", 0],
  ["tester", "cp work/design-system/x/build/design-system/specs/x.test.js work/design-system/x/build/baseline/specs/x.test.js", 0],
  ["tester", "cp work/design-system/x/build/design-system/specs/x.test.js work/design-system/x/build/design-system/src/x.js", 2],
  ["clinical-reviewer", "echo ok > work/cypris/z/ui-spec.md", 2],
  ["workspace", "Set-Content -Path ../nhsw-component-library/src/x.scss -Value bad", 2],
  ["workspace", "node .claude/skills/deliver-story/scripts/status.js", 0],
];
for (const [mode, cmd, want] of shellWriteCases) {
  const got = checkWrite({ tool_name: "Bash", cwd: root, tool_input: { command: cmd } }, mode, root) ? 2 : 0;
  expect(`shell [${mode}] ${cmd}`, got, want);
}

expect("cli claude dev shell write block", spawnHook(writeHook, { tool_name: "Bash", cwd: root, tool_input: { command: "echo x > work/design-system/x/ui-spec.md" } }, ["--developer"]).status, 2);
expect("cli agy workspace external write deny", JSON.parse(spawnHook(writeHook, { hookEventName: "PreToolUse", cwd: root, toolCall: { name: "edit_file", args: { Path: path.resolve(root, "..", "nhsw-component-library", "src", "x.scss") } } }, ["--workspace"]).stdout || "{}").decision === "deny" ? 2 : 0, 2);

console.log(bad ? `\n${bad} FAILED` : "\nAll hook checks passed");
process.exit(bad ? 1 : 0);
