/*
 * Checks a feature's split into stories lost nothing.
 *
 * Usage (from the factory root):
 *   node .claude/skills/split-feature/scripts/coverage.js work/<area>/<name>
 *
 * Reads the scenario names in work/<area>/<name>/feature.feature and in every
 * work/<area>/<name>/stories/<story-name>/story.feature, and fails if a feature scenario is in no story or in
 * more than one, or if a story has a scenario the feature doesn't (usually a renamed one). Also
 * checks each story folder has story.feature and story.md, and wis-features.md when the product is
 * WIS. Names are compared exactly, apart from surrounding spaces.
 */
const fs = require("fs");
const path = require("path");

const dirArg = process.argv[2];
if (!dirArg) { console.error("Usage: node .claude/skills/split-feature/scripts/coverage.js work/<area>/<name>"); process.exit(2); }
const dir = path.resolve(dirArg);
const featureFile = path.join(dir, "feature.feature");
if (!fs.existsSync(featureFile)) { console.error(`No feature.feature in ${dir}.`); process.exit(2); }

const names = (file) => fs.readFileSync(file, "utf8").split(/\r?\n/)
  .map((l) => l.match(/^\s*(?:Scenario Outline|Scenario Template|Scenario|Example):\s*(.+?)\s*$/))
  .filter(Boolean).map((m) => m[1]);

const feature = names(featureFile);
let problems = 0;
const problem = (m) => { problems++; console.log("  FAIL:", m); };

const dupes = feature.filter((n, i) => feature.indexOf(n) !== i);
if (dupes.length) problem(`feature.feature has duplicate scenario names: ${[...new Set(dupes)].join("; ")}`);

const product = (() => {
  for (const f of ["request.md", "brief.md", "feature.md"]) {
    const p = path.join(dir, f);
    if (!fs.existsSync(p)) continue;
    const m = fs.readFileSync(p, "utf8").match(/\*\*Product:\*\*\s*`?([A-Za-z0-9_-]+)/);
    if (m) return m[1].toLowerCase();
  }
  return null;
})();

const storiesDir = path.join(dir, "stories");
const stories = fs.existsSync(storiesDir) ? fs.readdirSync(storiesDir).filter((d) => fs.statSync(path.join(storiesDir, d)).isDirectory()).sort() : [];
if (!stories.length) problem("no story folders in stories/");
if (!fs.existsSync(path.join(dir, "feature.md"))) problem("no feature.md");

/* IDs come from the first line of feature.md / request.md ("# FT-001: ...") and story.md ("# ST-001: ..."),
   because folders are short names (work/<area>/<name>/stories/<story-name>/). Older folders named after
   their ID still work: the folder name is the fallback. */
const idFrom = (file, re) => {
  if (!fs.existsSync(file)) return null;
  const m = fs.readFileSync(file, "utf8").match(re);
  return m ? m[1] : null;
};
const featureId = idFrom(path.join(dir, "feature.md"), /^#\s*(FT-\d+)/m) || idFrom(path.join(dir, "request.md"), /^#\s*(FT-\d+)/m) || path.basename(dir);

const where = new Map(feature.map((n) => [n, []]));
for (const s of stories) {
  const storyMd = path.join(storiesDir, s, "story.md");
  if (!fs.existsSync(storyMd)) problem(`${s}: no story.md`);
  const storyId = idFrom(storyMd, /^#\s*(ST-\d+)/m) || s;
  /* An enabling story (for example API work the requester asked to track on its own) has no screen
     scenarios of its own; it says so in story.md and is skipped here. */
  if (fs.existsSync(storyMd) && /\*\*Enabling story:\*\*\s*yes/i.test(fs.readFileSync(storyMd, "utf8"))) {
    console.log(`${s} (${storyId}): enabling story, no feature scenarios`);
    continue;
  }
  const sf = path.join(storiesDir, s, "story.feature");
  if (!fs.existsSync(sf)) { problem(`${s}: no story.feature`); continue; }
  if (product === "wis" && !fs.existsSync(path.join(storiesDir, s, "wis-features.md"))) problem(`${s}: no wis-features.md (product is WIS)`);
  const text = fs.readFileSync(sf, "utf8");
  if (!new RegExp(`@${storyId}\\b`).test(text)) problem(`${s}: story.feature isn't tagged @${storyId}`);
  if (!new RegExp(`@${featureId}\\b`).test(text)) problem(`${s}: story.feature isn't tagged @${featureId}`);
  const own = names(sf);
  if (!own.length) problem(`${s}: no scenarios`);
  for (const n of own) {
    if (where.has(n)) where.get(n).push(s);
    else problem(`${s} has "${n}", which isn't in feature.feature (renamed or new?)`);
  }
  console.log(`${s} (${storyId}): ${own.length} scenarios`);
}
for (const [n, in_] of where) {
  if (!in_.length) problem(`not in any story: "${n}"`);
  if (in_.length > 1) problem(`in ${in_.length} stories (${in_.join(", ")}): "${n}"`);
}
console.log(`\n${feature.length} feature scenarios, ${stories.length} stories${product ? `, product ${product}` : ""}`);
console.log(problems ? `${problems} problems` : "Every feature scenario is in exactly one story");
process.exit(problems ? 1 : 0);
