/*
 * Checks context/skill-ownership.md and context/dhcw-design-system.md so every skill has a clear
 * human/team owner, no skill is orphaned, review dates haven't gone stale, and DS_TAG hasn't drifted
 * behind a newer local work/_design-system/ cache.
 *
 * Usage (from the factory root):
 *   node .claude/skills/deliver-story/scripts/check-ownership.js [--json] [--strict]
 */
const fs = require("fs");
const path = require("path");
const { FACTORY_ROOT, readDsTag } = require("../../../lib/design-system");

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const strict = args.includes("--strict");

function checkOwnership(root = FACTORY_ROOT, now = new Date()) {
  const skillsDir = path.join(root, ".claude", "skills");
  const registerPath = path.join(root, "context", "skill-ownership.md");
  const cacheDir = path.join(root, "work", "_design-system");

  const errors = [];
  const warnings = [];
  const unassigned = [];

  if (!fs.existsSync(registerPath)) {
    errors.push("Missing context/skill-ownership.md.");
    return { errors, warnings, unassigned, skillsChecked: 0 };
  }

  const diskSkills = fs.existsSync(skillsDir)
    ? fs.readdirSync(skillsDir).filter((d) => fs.statSync(path.join(skillsDir, d)).isDirectory()).sort()
    : [];

  const text = fs.readFileSync(registerPath, "utf8");
  const rows = new Map();

  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|") || /---/.test(trimmed) || /^\|\s*Skill\b/i.test(trimmed)) continue;
    const cols = trimmed.split("|").map((c) => c.trim()).filter(Boolean);
    if (cols.length < 7) continue;
    const skillMatch = cols[0].match(/^`([a-z0-9-]+)`$/);
    if (!skillMatch) continue;
    rows.set(skillMatch[1], {
      skill: skillMatch[1],
      label: cols[1],
      team: cols[2],
      lead: cols[3],
      sources: cols[4],
      lastReviewed: cols[5],
      maxAgeDays: parseInt(cols[6], 10) || 180,
    });
  }

  for (const s of diskSkills) {
    if (!rows.has(s)) {
      errors.push(`Skill "${s}" in .claude/skills/ has no owner entry in context/skill-ownership.md.`);
    }
  }
  for (const s of rows.keys()) {
    if (!diskSkills.includes(s)) {
      warnings.push(`Skill "${s}" listed in context/skill-ownership.md does not exist in .claude/skills/.`);
    }
  }

  for (const r of rows.values()) {
    if (!r.team) errors.push(`Skill "${r.skill}" has an empty Owning DHCW discipline / team.`);
    if (/^`?<assign/i.test(r.lead) || /^(tbd|unassigned|-)$/i.test(r.lead)) {
      unassigned.push(r.skill);
    }
    const parsed = Date.parse(r.lastReviewed + "T00:00:00Z");
    if (Number.isNaN(parsed)) {
      errors.push(`Skill "${r.skill}" has an invalid Last reviewed date "${r.lastReviewed}" (use YYYY-MM-DD).`);
    } else {
      const ageDays = Math.floor((now.getTime() - parsed) / 86400000);
      if (ageDays > r.maxAgeDays) {
        warnings.push(`Skill "${r.skill}" source material review is stale (${ageDays}d > ${r.maxAgeDays}d, last reviewed ${r.lastReviewed}) — ask ${r.team} to review.`);
      }
    }
  }

  /* Check whether DS_TAG lags behind a newer cached tag in work/_design-system/. */
  const dsTag = typeof readDsTag === "function" ? readDsTag(root) : null;
  if (dsTag && fs.existsSync(cacheDir)) {
    const parseSemver = (v) => {
      const m = String(v).match(/^v?(\d+)\.(\d+)\.(\d+)$/);
      return m ? [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10)] : null;
    };
    const cur = parseSemver(dsTag);
    if (cur) {
      for (const entry of fs.readdirSync(cacheDir)) {
        const cand = parseSemver(entry);
        if (!cand) continue;
        if (cand[0] > cur[0] || (cand[0] === cur[0] && cand[1] > cur[1]) || (cand[0] === cur[0] && cand[1] === cur[1] && cand[2] > cur[2])) {
          warnings.push(`context/dhcw-design-system.md points at ${dsTag}, but newer ${entry} exists in work/_design-system/ — check if DS_TAG needs updating.`);
        }
      }
    }
  }

  return { errors, warnings, unassigned, skillsChecked: diskSkills.length };
}

if (require.main === module) {
  const res = checkOwnership();
  if (asJson) {
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.errors.length || (strict && res.warnings.length) ? 1 : 0);
  }
  console.log(`Skill ownership check: ${res.skillsChecked} skill(s) verified against context/skill-ownership.md`);
  if (res.unassigned.length) {
    console.log(`Named individual lead still to fill in (${res.unassigned.length}): ${res.unassigned.join(", ")} (team/discipline owners are set)`);
  }
  if (res.warnings.length) {
    console.log(`\nWarnings (${res.warnings.length}):`);
    for (const w of res.warnings) console.log(`  - ${w}`);
  }
  if (res.errors.length) {
    console.error(`\nErrors (${res.errors.length}):`);
    for (const e of res.errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  if (!res.warnings.length) console.log("All skills have owning disciplines and up-to-date source material review dates.");
  process.exit(strict && res.warnings.length ? 1 : 0);
}

module.exports = { checkOwnership };
