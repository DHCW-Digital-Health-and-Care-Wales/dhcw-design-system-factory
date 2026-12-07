/*
 * Extracts user-facing English and Welsh strings from a story or feature folder's content.md
 * and wireframes/*.html files, writes work/<area>/<name>/translation-pack.csv, and reports
 * untranslated items, placeholders, and wireframe-vs-content.md gaps.
 *
 * Usage (from the factory root):
 *   node .claude/skills/prepare-translation/scripts/extract-strings.js work/<area>/<name> [--out <csv-path>]
 */
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const outArg = outIdx >= 0 ? args[outIdx + 1] : null;
const dirArg = args.find((a, i) => !a.startsWith("--") && !(outIdx >= 0 && i === outIdx + 1));

if (!dirArg) {
  console.error("Usage: node .claude/skills/prepare-translation/scripts/extract-strings.js work/<area>/<name> [--out <csv-path>]");
  process.exit(2);
}

const dir = path.resolve(dirArg);
if (!fs.existsSync(dir)) {
  console.error(`Folder not found: ${dir}`);
  process.exit(2);
}

const contentFile = path.join(dir, "content.md");
const wfDir = path.join(dir, "wireframes");
const outCsv = path.resolve(outArg || path.join(dir, "translation-pack.csv"));

function stripMd(s) {
  return String(s || "")
    .replace(/^`+|`+$/g, "")
    .replace(/^"(.*)"$/, "$1")
    .trim();
}

function findPlaceholders(s) {
  const tokens = new Set();
  for (const m of String(s || "").matchAll(/\{[A-Za-z0-9_.-]+\}|%[sd]|\$\{[^}]+\}|<[A-Za-z0-9_-]+>/g)) {
    tokens.add(m[0]);
  }
  return [...tokens];
}

const rows = [];
const seenEn = new Set();

/* 1. Parse markdown tables in content.md that have English and Welsh columns. */
if (fs.existsSync(contentFile)) {
  const lines = fs.readFileSync(contentFile, "utf8").split(/\r?\n/);
  let currentSection = "general";
  let headers = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const hMatch = line.match(/^#{2,4}\s+(.+?)\s*$/);
    if (hMatch) {
      currentSection = hMatch[1].replace(/`/g, "").trim();
      headers = null;
      continue;
    }
    if (!line.trim().startsWith("|")) {
      headers = null;
      continue;
    }
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    if (!cells.length) continue;
    if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;

    if (!headers) {
      headers = cells.map((h) => h.toLowerCase());
      continue;
    }

    const enIdx = headers.findIndex((h) => h === "english" || h.startsWith("english ") || h === "our word");
    const cyIdx = headers.findIndex((h) => h === "welsh" || h.startsWith("welsh "));
    if (enIdx < 0 || cyIdx < 0 || cells.length <= Math.max(enIdx, cyIdx)) continue;
    if (/glossary/i.test(currentSection)) continue;

    const en = stripMd(cells[enIdx]);
    const cy = stripMd(cells[cyIdx]);
    if (!en || en === "…") continue;

    const labelIdx = headers.findIndex((h) => /element|field|string|scenario/.test(h));
    const notesIdx = headers.findIndex((h) => /notes|trigger|state/.test(h));
    const element = labelIdx >= 0 ? stripMd(cells[labelIdx]) : "";
    const notes = notesIdx >= 0 ? stripMd(cells[notesIdx]) : "";
    const needsTranslation = !cy || /\[CY:\s*needs translation\]/i.test(cy);
    const placeholders = findPlaceholders(en);

    seenEn.add(en);
    rows.push({
      source: "content.md",
      section: currentSection,
      element,
      english: en,
      draftWelsh: cy || "[CY: needs translation]",
      status: needsTranslation ? "Needs translation" : "Drafted",
      placeholders: placeholders.join(" "),
      notes,
    });
  }
}

/* 2. Scan wireframes/*.html for [data-cy] elements not already listed in content.md. */
const wfOnly = [];
if (fs.existsSync(wfDir)) {
  const htmlFiles = fs.readdirSync(wfDir).filter((f) => f.endsWith(".html") && f !== "index.html").sort();
  const seenWf = new Set();
  for (const file of htmlFiles) {
    const html = fs.readFileSync(path.join(wfDir, file), "utf8");
    for (const m of html.matchAll(/<([a-z0-9-]+)\b[^>]*\bdata-cy="([^"]*)"[^>]*>([^<]*)<\/\1>/gi)) {
      const cy = m[2].trim();
      const en = m[3].replace(/\s+/g, " ").trim();
      if (!en || seenEn.has(en) || seenWf.has(en)) continue;
      seenWf.add(en);
      const needsTranslation = !cy || /\[CY:\s*needs translation\]/i.test(cy);
      const entry = {
        source: `wireframes/${file}`,
        section: file.replace(/\.html$/, ""),
        element: `<${m[1].toLowerCase()}>`,
        english: en,
        draftWelsh: cy || "[CY: needs translation]",
        status: needsTranslation ? "Needs translation" : "Drafted",
        placeholders: findPlaceholders(en).join(" "),
        notes: "In wireframe markup; check whether content.md covers this chrome/built-in string",
      };
      wfOnly.push(entry);
      rows.push(entry);
    }
  }
}

function csvCell(v) {
  const s = String(v == null ? "" : v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const csvHeader = ["Source", "Page / section", "Element / field", "Status", "Placeholders", "Notes", "English", "Draft Welsh", "Approved Welsh"];
const csvLines = [
  csvHeader.join(","),
  ...rows.map((r) => [r.source, r.section, r.element, r.status, r.placeholders, r.notes, r.english, r.draftWelsh, ""].map(csvCell).join(",")),
];

/* UTF-8 BOM so Excel on Windows opens Welsh diacritics (ŵ, ŷ, â, ê, î, ô, û) cleanly. */
fs.writeFileSync(outCsv, "\uFEFF" + csvLines.join("\n") + "\n", "utf8");

const pending = rows.filter((r) => r.status === "Needs translation").length;
const withTokens = rows.filter((r) => r.placeholders).length;
console.log(`Wrote ${rows.length} strings to ${outCsv}`);
console.log(`  From content.md: ${rows.length - wfOnly.length} · Wireframe-only: ${wfOnly.length}`);
console.log(`  Needs translation: ${pending} · Drafted Welsh: ${rows.length - pending} · With placeholders: ${withTokens}`);
