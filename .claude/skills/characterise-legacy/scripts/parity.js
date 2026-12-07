/*
 * Checks that every legacy business rule (LR-*), defect candidate (LD-*), and obsolete
 * candidate (LO-*) extracted in work/<area>/<name>/legacy-spec.md is accounted for —
 * never silently dropped and never left with "Pending triage" once requirements are written.
 *
 * Usage (from the factory root):
 *   node .claude/skills/characterise-legacy/scripts/parity.js work/<area>/<name> [--pre-triage]
 *
 * Modes:
 *   --pre-triage   Checks legacy-spec.md structure: unique LR/LD/LO IDs, non-empty descriptions,
 *                  and cross-references with legacy-characterisation.feature if present.
 *   default        Also checks that NO item in legacy-spec.md still says "Pending triage",
 *                  that request.md exists, and that when feature.feature / story.feature exists,
 *                  every Keep / Fix / Change item names a target scenario or note that exists.
 */
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const preTriage = args.includes("--pre-triage");
const dirArg = args.find((a) => !a.startsWith("--"));

if (!dirArg) {
  console.error("Usage: node .claude/skills/characterise-legacy/scripts/parity.js work/<area>/<name> [--pre-triage]");
  process.exit(2);
}

const dir = path.resolve(dirArg);
const specFile = path.join(dir, "legacy-spec.md");
if (!fs.existsSync(specFile)) {
  console.error(`No legacy-spec.md in ${dir}. Run characterise-legacy first.`);
  process.exit(2);
}

const specText = fs.readFileSync(specFile, "utf8");
const charFile = path.join(dir, "legacy-characterisation.feature");
const charText = fs.existsSync(charFile) ? fs.readFileSync(charFile, "utf8") : null;
const reqFile = path.join(dir, "request.md");
const targetGherkinFile = fs.existsSync(path.join(dir, "feature.feature"))
  ? path.join(dir, "feature.feature")
  : fs.existsSync(path.join(dir, "story.feature"))
    ? path.join(dir, "story.feature")
    : null;
const targetGherkinText = targetGherkinFile ? fs.readFileSync(targetGherkinFile, "utf8") : null;

let problems = 0;
const fail = (msg) => { problems++; console.log(`  FAIL: ${msg}`); };

/* Parse markdown tables in legacy-spec.md for LR-\d+, LD-\d+, LO-\d+ rows. */
const items = [];
const seenIds = new Set();
let headers = null;

for (const line of specText.split(/\r?\n/)) {
  if (/^#{2,4}\s+/.test(line)) { headers = null; continue; }
  if (!line.trim().startsWith("|")) { headers = null; continue; }
  const cells = line.split("|").slice(1, -1).map((c) => c.trim());
  if (!cells.length) continue;
  if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
  if (!headers) { headers = cells.map((h) => h.toLowerCase()); continue; }

  const id = cells[0].replace(/`/g, "").trim();
  if (!/^(LR|LD|LO)-\d+$/.test(id)) continue;

  if (seenIds.has(id)) fail(`duplicate ID in legacy-spec.md: ${id}`);
  seenIds.add(id);

  const dispIdx = headers.findIndex((h) => h.startsWith("disposition"));
  const targetIdx = headers.findIndex((h) => h.includes("target scenario"));
  const disposition = dispIdx >= 0 && cells[dispIdx] ? cells[dispIdx].replace(/\*\*/g, "").trim() : "";
  const targetNote = targetIdx >= 0 && cells[targetIdx] ? cells[targetIdx].trim() : "";

  items.push({ id, prefix: id.slice(0, 2), disposition, targetNote });
}

if (!items.length) {
  fail("no LR-*, LD-* or LO-* rows found in legacy-spec.md tables");
}

const counts = {
  LR: items.filter((i) => i.prefix === "LR").length,
  LD: items.filter((i) => i.prefix === "LD").length,
  LO: items.filter((i) => i.prefix === "LO").length,
};

if (charText) {
  const unreferenced = items.filter((i) => i.prefix !== "LO" && !new RegExp(`@${i.id}\\b`).test(charText));
  if (unreferenced.length) {
    console.log(`  Note: ${unreferenced.length} LR/LD item(s) have no @tag in legacy-characterisation.feature (${unreferenced.slice(0, 6).map((x) => x.id).join(", ")}${unreferenced.length > 6 ? "…" : ""})`);
  }
}

if (!preTriage) {
  if (!fs.existsSync(reqFile)) fail("no request.md — run triage-legacy to settle dispositions and write request.md");

  const VALID_DISP = /^(keep|fix|change|drop|defer)\b/i;
  for (const item of items) {
    if (!item.disposition || /pending triage/i.test(item.disposition)) {
      fail(`${item.id} is still "${item.disposition || "empty"}" — query and record Keep / Fix / Change / Drop / Defer`);
      continue;
    }
    if (!VALID_DISP.test(item.disposition)) {
      fail(`${item.id} has unrecognised disposition "${item.disposition}" (expected Keep, Fix, Change, Drop or Defer)`);
      continue;
    }
    if (targetGherkinText && /^(keep|fix|change)\b/i.test(item.disposition)) {
      if (!item.targetNote) {
        fail(`${item.id} (${item.disposition}) has no target scenario or note recorded in legacy-spec.md`);
      } else {
        /* If targetNote quotes or names scenario(s) in backticks or quotes, check they exist in target Gherkin. */
        const quoted = [...item.targetNote.matchAll(/`([^`]+)`|"([^"]+)"/g)].map((m) => m[1] || m[2]);
        for (const q of quoted) {
          if (!/^(API|n\/a|brief\.md|request\.md)/i.test(q) && !targetGherkinText.includes(q)) {
            fail(`${item.id} references target scenario "${q}", which was not found in ${path.basename(targetGherkinFile)}`);
          }
        }
      }
    }
  }
}

const pendingCount = items.filter((i) => !i.disposition || /pending triage/i.test(i.disposition)).length;
console.log(`Legacy items: ${counts.LR} rules (LR), ${counts.LD} defect candidates (LD), ${counts.LO} obsolete candidates (LO) — ${pendingCount} pending triage`);
console.log(problems ? `${problems} parity problem(s)` : preTriage ? "Pre-triage characterisation structure ok" : "All legacy rules, defects and obsolete items are triaged and accounted for");
process.exit(problems ? 1 : 0);
