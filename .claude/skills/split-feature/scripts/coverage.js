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

const where = new Map(feature.map((n) => [n, []]));
for (const s of stories) {
  const sf = path.join(storiesDir, s, "story.feature");
  if (!fs.existsSync(sf)) { problem(`${s}: no story.feature`); continue; }
  if (!fs.existsSync(path.join(storiesDir, s, "story.md"))) problem(`${s}: no story.md`);
  if (product === "wis" && !fs.existsSync(path.join(storiesDir, s, "wis-features.md"))) problem(`${s}: no wis-features.md (product is WIS)`);
  const text = fs.readFileSync(sf, "utf8");
  if (!new RegExp(`@${s}\\b`).test(text)) problem(`${s}: story.feature isn't tagged @${s}`);
  if (!new RegExp(`@${path.basename(dir)}\\b`).test(text)) problem(`${s}: story.feature isn't tagged @${path.basename(dir)}`);
  const own = names(sf);
  if (!own.length) problem(`${s}: no scenarios`);
  for (const n of own) {
    if (where.has(n)) where.get(n).push(s);
    else problem(`${s} has "${n}", which isn't in feature.feature (renamed or new?)`);
  }
  console.log(`${s}: ${own.length} scenarios`);
}
for (const [n, in_] of where) {
  if (!in_.length) problem(`not in any story: "${n}"`);
  if (in_.length > 1) problem(`in ${in_.length} stories (${in_.join(", ")}): "${n}"`);
}
console.log(`\n${feature.length} feature scenarios, ${stories.length} stories${product ? `, product ${product}` : ""}`);
console.log(problems ? `${problems} problems` : "Every feature scenario is in exactly one story");
process.exit(problems ? 1 : 0);
