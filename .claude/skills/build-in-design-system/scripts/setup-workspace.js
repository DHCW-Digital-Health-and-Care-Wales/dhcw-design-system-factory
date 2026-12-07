/*
 * Makes a fresh working copy of the DHCW design system for one story.
 *
 * Usage:
 *   node .claude/skills/build-in-design-system/scripts/setup-workspace.js <story-id> [--ref <tag-or-branch>] [--from <local-checkout>] [--baseline] [--no-install] [--install-browsers]
 *
 *   <story-id> is a work folder under work/, <area>/<name>: design-system/auto-complete, or
 *   wis/user-management/stories/look-up-users for a story split from a feature.
 * Creates work/<area>/<name>/build/design-system (a shallow clone of the public repository,
 * falling back to a local checkout if GitHub is blocked by a proxy or offline), installs its
 * dependencies, and rebuilds its generated files once so you can see which of them were already
 * out of date on the branch. Nothing here is ever committed or pushed to a remote.
 *
 *   --ref <name>          clone this tag or branch instead of the default branch (main)
 *   --from <folder>       seed from a local design system checkout instead of GitHub
 *   --baseline            also make work/<area>/<name>/build/baseline, an untouched second copy,
 *                         so new tests can be shown to fail before the change (red) and
 *                         pass after it (green)
 *   --no-install          skip "npm ci" (and the rebuild)
 *   --install-browsers    also run "npx playwright install chromium" (about 150 MB)
 *
 * It never deletes an existing copy: if one exists it reports it and stops.
 */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { FACTORY_ROOT, candidateCheckouts } = require("../../../lib/design-system");

const REPO = "https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system.git";

const args = process.argv.slice(2);
const option = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const ref = option("--ref");
const fromArg = option("--from");
const valuedFlags = new Set(["--ref", "--from"]);
const storyId = args.find((a, i) => !a.startsWith("--") && !(i > 0 && valuedFlags.has(args[i - 1])));
const flag = (name) => args.includes(name);

if (!storyId || (!/^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)?(\/stories\/[A-Za-z0-9._-]+)?$/.test(storyId) || storyId.split("/").some((s) => /^\.+$/.test(s)))) {
  console.error("Usage: node .claude/skills/build-in-design-system/scripts/setup-workspace.js <story-id> [--ref <tag-or-branch>] [--from <folder>] [--baseline] [--no-install] [--install-browsers]");
  process.exit(2);
}

const buildDir = path.join(FACTORY_ROOT, "work", ...storyId.split("/"), "build");
const workCopy = path.join(buildDir, "design-system");
const baselineCopy = path.join(buildDir, "baseline");

const needsShell = (cmd) => process.platform === "win32" && /^(npm|npx)$/.test(cmd);

function tryRun(cmd, cmdArgs, cwd) {
  return spawnSync(cmd, cmdArgs, {
    cwd,
    stdio: "inherit",
    shell: needsShell(cmd),
    env: Object.assign({}, process.env, { GIT_TERMINAL_PROMPT: "0" }),
  });
}

function run(cmd, cmdArgs, cwd) {
  const result = tryRun(cmd, cmdArgs, cwd);
  if (result.status !== 0) {
    console.error(`\nFailed: ${cmd} ${cmdArgs.join(" ")} (exit ${result.status})`);
    process.exit(result.status || 1);
  }
}

function capture(cmd, cmdArgs, cwd) {
  const r = spawnSync(cmd, cmdArgs, { cwd, encoding: "utf8", shell: needsShell(cmd), maxBuffer: 64 * 1024 * 1024 });
  return (r.stdout || "").trim();
}

function findLocalFallback() {
  if (fromArg) {
    const explicit = path.resolve(fromArg);
    if (!fs.existsSync(path.join(explicit, "package.json"))) {
      console.error(`--from ${explicit} does not look like a design system checkout (no package.json).`);
      process.exit(2);
    }
    return explicit;
  }
  return candidateCheckouts(FACTORY_ROOT, ref).find((d) => fs.existsSync(path.join(d, "package.json"))) || null;
}

const SKIP_COPY = new Set([".git", "node_modules", "_site", "njk-preview", "test-results", "test-reports", "playwright-report"]);

function seedFromSnapshot(srcDir, target) {
  fs.cpSync(srcDir, target, {
    recursive: true,
    filter: (src) => !SKIP_COPY.has(path.basename(src)),
  });
  run("git", ["init", "-q"], target);
  run("git", ["config", "user.email", "factory-baseline@local"], target);
  run("git", ["config", "user.name", "DHCW Service Factory Baseline"], target);
  run("git", ["add", "."], target);
  run("git", ["commit", "-q", "-m", `Baseline snapshot from ${path.basename(srcDir)}`], target);
}

function cloneFromLocal(localDir, target) {
  console.log(`\nSeeding working copy from local checkout: ${localDir}`);
  if (fs.existsSync(path.join(localDir, ".git"))) {
    const cloneArgs = ["clone", "--no-hardlinks"];
    if (ref) cloneArgs.push("--branch", ref);
    cloneArgs.push(localDir, target);
    const res = tryRun("git", cloneArgs, FACTORY_ROOT);
    if (res.status === 0) return localDir;
    if (fs.existsSync(target)) fs.rmSync(target, { recursive: true, force: true });
  }
  seedFromSnapshot(localDir, target);
  return localDir;
}

let usedSource = REPO;

function cloneInto(target, label) {
  if (fs.existsSync(target)) {
    console.log(`${label} already exists, so it was left as it is:\n  ${target}`);
    console.log("To start again, delete that folder yourself and re-run this script.");
    return false;
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });

  if (fromArg) {
    usedSource = cloneFromLocal(findLocalFallback(), target);
    return true;
  }

  const cloneArgs = ["clone", "--depth", "1"];
  if (ref) cloneArgs.push("--branch", ref);
  cloneArgs.push(REPO, target);
  console.log(`\nCloning the design system into ${target} ...`);
  const res = tryRun("git", cloneArgs, FACTORY_ROOT);
  if (res.status === 0) return true;

  if (fs.existsSync(target)) fs.rmSync(target, { recursive: true, force: true });
  const fallback = findLocalFallback();
  if (!fallback) {
    console.error(`\nFailed to clone from GitHub (exit ${res.status}), and no local checkout was found in ../nhsw-component-library or work/_design-system/.`);
    process.exit(res.status || 1);
  }
  console.warn(`\nGitHub clone failed (exit ${res.status}); falling back to local checkout at ${fallback}.`);
  usedSource = cloneFromLocal(fallback, target);
  return true;
}

function install(target) {
  if (flag("--no-install")) return;
  console.log(`\nInstalling dependencies in ${target} (this takes a minute or two) ...`);
  const res = tryRun("npm", ["ci", "--no-audit", "--no-fund"], target);
  if (res.status === 0) return;

  const donor = candidateCheckouts(FACTORY_ROOT, ref).find((d) => fs.existsSync(path.join(d, "node_modules")));
  if (donor && !fs.existsSync(path.join(target, "node_modules"))) {
    console.warn(`\nnpm ci failed (offline or blocked proxy); copying node_modules from ${donor} ...`);
    fs.cpSync(path.join(donor, "node_modules"), path.join(target, "node_modules"), { recursive: true });
    return;
  }
  console.error(`\nFailed: npm ci (exit ${res.status})`);
  process.exit(res.status || 1);
}

function rebuildAndFindDrift(target) {
  if (flag("--no-install")) return null;
  console.log("\nRebuilding the generated files once, to see which were already out of date ...");
  run("npm", ["run", "build:css"], target);
  run("npm", ["run", "build:js"], target);
  return capture("git", ["diff", "--name-only"], target).split(/\r?\n/).filter(Boolean);
}

const madeWork = cloneInto(workCopy, "The working copy");
let drift = null;
if (madeWork) {
  install(workCopy);
  drift = rebuildAndFindDrift(workCopy);
}

if (flag("--baseline")) {
  const madeBaseline = cloneInto(baselineCopy, "The baseline copy");
  if (madeBaseline) install(baselineCopy);
}

if (flag("--install-browsers")) {
  console.log("\nInstalling the Chromium browser for Playwright ...");
  run("npx", ["playwright", "install", "chromium"], workCopy);
}

if (!fs.existsSync(path.join(workCopy, "package.json"))) {
  console.error("The working copy doesn't look like the design system (no package.json).");
  process.exit(1);
}

const baselineFile = path.join(buildDir, "BASELINE.txt");
if (madeWork || !fs.existsSync(baselineFile)) {
  const pkg = JSON.parse(fs.readFileSync(path.join(workCopy, "package.json"), "utf8"));
  const commit = capture("git", ["log", "-1", "--format=%h %ad %s", "--date=short"], workCopy);
  const lines = [
    `Design system working copy for ${storyId}`,
    `Made: ${new Date().toISOString()}`,
    `Source: ${usedSource}`,
    `Version: ${pkg.version}`,
    `Commit: ${commit}`,
    `Ref: ${ref || "default branch"}`,
    `Node: ${process.version}`,
    `npm: ${capture("npm", ["--version"], workCopy)}`,
    "",
    "Compare the commit with the one in .claude/skills/build-in-design-system/references/codebase-map.md. If it is newer, trust this copy over that map.",
    "",
    "Generated files already out of date on this branch (rebuilding changes them; not caused by any change of yours):",
    ...(drift === null ? ["  (not checked: --no-install)"] : drift.length ? drift.map((f) => `  - ${f}`) : ["  (none)"]),
  ];
  fs.writeFileSync(baselineFile, lines.join("\n") + "\n");
}

console.log("\n" + fs.readFileSync(baselineFile, "utf8"));
console.log(`Ready. Work only inside:\n  ${workCopy}`);
console.log("Do not commit or push. When you finish, run:\n  node .claude/skills/build-in-design-system/scripts/make-patch.js " + storyId);
