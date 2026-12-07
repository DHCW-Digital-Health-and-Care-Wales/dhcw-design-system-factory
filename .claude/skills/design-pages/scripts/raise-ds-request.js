/*
 * Triggers the DHCW design system request process when a service story or feature hits a gap
 * in the design system (component, pattern or style). Scaffolds work/design-system/<gap-name>/request.md
 * from references/ds-gap-request.md using the next free ST-nnn ID and context from the source folder.
 *
 * Usage (from the factory root):
 *   node .claude/skills/design-pages/scripts/raise-ds-request.js <source-work-folder> <gap-kebab-name> [--type component|pattern|style] [--title "Short title"] [--need "User need summary"] [--closest "Closest existing item"] [--candidate "NHS.UK / GOV.UK pattern"] [--dry-run] [--force]
 */
const fs = require("fs");
const path = require("path");
const { FACTORY_ROOT, readDsTag } = require("../../../lib/design-system");

const WORK_ROOT = path.join(FACTORY_ROOT, "work");
const TEMPLATE_PATH = path.join(__dirname, "..", "references", "ds-gap-request.md");

function parseArgs(argv) {
  const positional = [];
  const flags = { type: "component", title: "", need: "", closest: "", candidate: "", dryRun: false, force: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") flags.dryRun = true;
    else if (a === "--force") flags.force = true;
    else if (a === "--type" && argv[i + 1]) flags.type = argv[++i].toLowerCase();
    else if (a === "--title" && argv[i + 1]) flags.title = argv[++i];
    else if (a === "--need" && argv[i + 1]) flags.need = argv[++i];
    else if (a === "--closest" && argv[i + 1]) flags.closest = argv[++i];
    else if (a === "--candidate" && argv[i + 1]) flags.candidate = argv[++i];
    else if (!a.startsWith("--")) positional.push(a);
  }
  return { positional, flags };
}

function readText(p) {
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
}

function nextFreeStoryId() {
  const used = new Set();
  function walk(dir, depth) {
    if (!fs.existsSync(dir) || depth > 4) return;
    for (const entry of fs.readdirSync(dir)) {
      if (entry.startsWith("_") || entry.startsWith(".") || entry === "build" || entry === "node_modules") continue;
      const full = path.join(dir, entry);
      let st;
      try { st = fs.statSync(full); } catch { continue; }
      if (st.isDirectory()) {
        walk(full, depth + 1);
      } else if (entry === "request.md" || entry === "story.md") {
        const t = readText(full);
        for (const m of t.matchAll(/^#\s*ST-(\d+)\b/gm)) used.add(parseInt(m[1], 10));
      }
    }
  }
  walk(WORK_ROOT, 0);
  const next = used.size ? Math.max(...used) + 1 : 1;
  return `ST-${String(next).padStart(3, "0")}`;
}

function resolveWorkFolder(raw) {
  const candidates = [
    path.resolve(FACTORY_ROOT, "work", raw.replace(/^work[\\/]/, "")),
    path.resolve(process.cwd(), raw),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isDirectory()) return c;
  }
  return null;
}

const { positional, flags } = parseArgs(process.argv.slice(2));
if (positional.length < 2) {
  console.error('Usage: node .claude/skills/design-pages/scripts/raise-ds-request.js <source-work-folder> <gap-kebab-name> [--type component|pattern|style] [--title "..."] [--need "..."] [--dry-run]');
  process.exit(2);
}

if (!["component", "pattern", "style"].includes(flags.type)) {
  console.error(`Invalid --type "${flags.type}". Choose component, pattern, or style.`);
  process.exit(2);
}

const gapName = positional[1].toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
if (!gapName) {
  console.error("Invalid gap name: provide a kebab-case name such as sortable-table or unsaved-changes-dialog.");
  process.exit(2);
}

const sourceDir = resolveWorkFolder(positional[0]);
if (!sourceDir) {
  console.error(`Source work folder not found: "${positional[0]}"`);
  process.exit(2);
}

const sourceRel = path.relative(WORK_ROOT, sourceDir).split(path.sep).join("/");
const sourceReq = readText(path.join(sourceDir, "request.md"));
const sourceSpec = readText(path.join(sourceDir, "ui-spec.md"));

const sourceIdMatch = sourceReq.match(/^#\s*((?:ST|FT)-\d+)\b/m);
const sourceId = sourceIdMatch ? sourceIdMatch[1] : sourceRel;
const requesterMatch = sourceReq.match(/\*\*Requester:\*\*\s*(.+)/i);
const requester = requesterMatch ? requesterMatch[1].trim() : `Service team (${sourceRel})`;
const productMatch = sourceReq.match(/\*\*Product:\*\*\s*`?([A-Za-z0-9_-]+)/i);
const product = productMatch ? productMatch[1] : sourceRel.split("/")[0];

/* Try to pull matching row from source ui-spec.md ## Gaps table if flags weren't supplied. */
let tableNeed = flags.need;
let tableClosest = flags.closest;
let tableCandidate = flags.candidate;
const gapsSec = sourceSpec.split(/^##+\s+Gaps\b/im)[1];
if (gapsSec) {
  const gapsBody = gapsSec.split(/^##+\s+/m)[0];
  const hasTypeCol = /\|\s*Need\s*\|\s*Gap type/i.test(gapsBody);
  const words = gapName.split("-").filter((w) => w.length > 2);
  for (const line of gapsBody.split(/\r?\n/)) {
    if (!line.trim().startsWith("|") || /---/.test(line) || /\|\s*Need\s*\|/i.test(line)) continue;
    if (words.some((w) => line.toLowerCase().includes(w))) {
      const cols = line.split("|").map((c) => c.trim()).filter(Boolean);
      const closestIdx = hasTypeCol ? 2 : 1;
      const candIdx = hasTypeCol ? 3 : 2;
      if (!tableNeed && cols[0]) tableNeed = cols[0];
      if (!tableClosest && cols[closestIdx]) tableClosest = cols[closestIdx];
      if (!tableCandidate && cols[candIdx]) tableCandidate = cols[candIdx];
      break;
    }
  }
}

const outDir = path.join(WORK_ROOT, "design-system", gapName);
const outPath = path.join(outDir, "request.md");
const existingOutId = extractExistingId(outPath);

function extractExistingId(p) {
  const m = readText(p).match(/^#\s*(ST-\d+)\b/m);
  return m ? m[1] : null;
}

const storyId = existingOutId || nextFreeStoryId();
const dsTag = typeof readDsTag === "function" ? readDsTag() : "v1.4.0";
const today = new Date().toISOString().slice(0, 10);
const shortTitle = flags.title || gapName.split("-").map((w, i) => (i === 0 ? w[0].toUpperCase() + w.slice(1) : w)).join(" ");
const needSummary = tableNeed || `Users on ${sourceRel} hit a ${flags.type} need not covered by the DHCW design system (${dsTag}). Fill in the user need with grill-request.`;
const closestText = tableClosest || "Checked component registry and tokens; none meet this need without inventing markup or classes.";
const candidateText = tableCandidate || "To be reviewed by the DHCW design system team against NHS.UK, GOV.UK and W3C ARIA patterns.";
const serviceLabel = product !== "none" ? product.toUpperCase() : sourceRel;

const strictEncode = (s) => encodeURIComponent(String(s || "")).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());

const ghIssueTitle = `Proposal (${flags.type}): ${shortTitle}`;
/* Join with CRLF (%0D%0A) and use bold section headings rather than leading ## hashes:
 * pasting a URL into Chrome/Edge's address bar (or an SSO redirect) can strip encoded newlines,
 * which would otherwise turn everything after a leading ## into one giant heading. */
const ghIssueBody = [
  "**Summary of user need**",
  needSummary,
  "",
  `- **Gap type:** ${flags.type}`,
  `- **Proposed name:** \`${gapName}\` (factory ref \`${storyId}\`)`,
  `- **Design system version checked:** \`${dsTag}\``,
  `- **DHCW service or team:** ${serviceLabel}`,
  "",
  "**Why existing DHCW design system items cannot meet this need**",
  `- **Existing items checked:** ${closestText}`,
  "- **What goes wrong for users if forced into existing items:** [Fill in: concrete usability, accessibility, clinical safety or Welsh impact]",
  `- **Candidate public-sector reference:** ${candidateText}`,
  "",
  "**Users, context and evidence**",
  "- **Who needs this and how often:** [Fill in: user group, setting, frequency]",
  "- **Evidence or other DHCW services sharing this need:** [Fill in: research findings, support tickets, incidents, or 'Discovery assumption']",
  "",
  "**Accessibility, inclusion and Welsh/English**",
  "- **Access and inclusion considerations:** [Fill in: keyboard, screen readers, voice control, 400% zoom, shared screen]",
  "- **Welsh and English considerations:** [Fill in: parameterised strings, plural forms, longer Welsh labels]",
  "",
  "_Public repository reminder: never include real patient details, NHS numbers, internal URLs or personal staff emails._",
].join("\r\n");
const ghIssueUrl = `https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/issues/new?title=${strictEncode(ghIssueTitle)}&body=${strictEncode(ghIssueBody)}`;

let content = readText(TEMPLATE_PATH);
content = content
  .replace(/<story-id>/g, storyId)
  .replace(/<gap-name>/g, gapName)
  .replace(/<short title>/g, shortTitle)
  .replace(/<YYYY-MM-DD>/g, today)
  .replace(/<team or role that hit the gap>/g, requester)
  .replace(/<product-or-work-folder>/g, product !== "none" ? `${product} — work/${sourceRel}` : `work/${sourceRel}`)
  .replace(/\*\*Gap type:\*\*\s*component \| pattern \| style/g, `**Gap type:** ${flags.type}`)
  .replace(/work\/<area>\/<name>/g, `work/${sourceRel}`)
  .replace(/<triggering-id>/g, sourceId)
  .replace(/<DS_TAG>/g, dsTag)
  .replace(/<github-issue-url>/g, ghIssueUrl)
  .replace(/<closest-items>/g, closestText)
  .replace(/<gap summary from ui-spec\.md or journey\.md>/g, needSummary)
  .replace(/<for example `nhswTable`, `nhswSelect`, `nhswTimeout`, spacing\/colour tokens>/g, closestText)
  .replace(/<what breaks for users, accessibility, clinical safety or bilingual support if forced into existing components>/g, needSummary)
  .replace(/<using `\.wf-gap` placeholder \/ redesigned around existing components \/ descoped pending this request>/g, "Rendered as an explicit `.wf-gap` placeholder in wireframes pending a design system decision.")
  .replace(/One paragraph in user terms:[^\n]+/, needSummary)
  .replace(/<component \| pattern \| style>/g, flags.type)
  .replace(/<1–2 sentences>/g, needSummary)
  .replace(/<NHS\.UK \/ GOV\.UK \/ ARIA or none>/g, candidateText)
  .replace(/- \*\*NHS\.UK \/ GOV\.UK \/ MOJ \/ W3C ARIA candidate:\*\* …/, `- **NHS.UK / GOV\.UK / MOJ / W3C ARIA candidate:** ${candidateText}`);

if (flags.dryRun) {
  console.log(`[dry-run] Would write ${path.relative(FACTORY_ROOT, outPath).split(path.sep).join("/")} (${storyId}, ${flags.type})\n`);
  console.log(content);
  process.exit(0);
}

if (fs.existsSync(outPath) && !flags.force) {
  console.error(`Refusing to overwrite existing ${path.relative(FACTORY_ROOT, outPath)}. Pass --force to overwrite, or reference that existing request in ${sourceRel}/ui-spec.md.`);
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outPath, content, "utf8");
console.log(`Created design system ${flags.type} request: work/design-system/${gapName}/request.md (${storyId})`);
console.log("Next steps:");
console.log(`  1. Ctrl+click "Open pre-populated issue" inside work/design-system/${gapName}/request.md (or click the link inside the wireframe .wf-gap box) — do not copy-paste the encoded URL into a browser address bar, as browsers strip line breaks pasted into the address bar.`);
console.log(`     Alternatively, open https://github.com/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system/issues/new and paste the Markdown block from work/design-system/${gapName}/request.md (or email design.system@wales.nhs.uk if attaching internal screenshots).`);
console.log(`  2. Keep a visible .wf-gap placeholder in work/${sourceRel}/wireframes/ (never invent components or styles).`);
console.log(`  3. If building the ${flags.type} in this factory, run grill-request on design-system/${gapName} first.`);
