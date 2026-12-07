/*
 * Checks an upfront intake form (intake.md, MS Forms paste) or draft request.md for missing
 * UCD themes, unfilled placeholders, thin one-word answers, solution-only goals, and accidental
 * NHS-number patterns so grill-request knows what is solid and what still needs grilling.
 *
 * Usage (from the factory root):
 *   node .claude/skills/grill-request/scripts/check-intake.js <path-to-intake-or-work-folder> [--json]
 */
const fs = require("fs");
const path = require("path");
const { FACTORY_ROOT } = require("../../../lib/design-system");

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const targetArg = args.find((a) => !a.startsWith("--"));

if (!targetArg) {
  console.error("Usage: node .claude/skills/grill-request/scripts/check-intake.js <file-or-work-folder> [--json]");
  process.exit(2);
}

function resolveTarget(raw) {
  const candidates = [
    path.resolve(process.cwd(), raw),
    path.resolve(FACTORY_ROOT, raw),
    path.resolve(FACTORY_ROOT, "work", raw),
  ];
  for (const c of candidates) {
    if (!fs.existsSync(c)) continue;
    if (fs.statSync(c).isFile()) return c;
    for (const f of ["intake.md", "request.md"]) {
      const p = path.join(c, f);
      if (fs.existsSync(p)) return p;
    }
  }
  return null;
}

const filePath = resolveTarget(targetArg);
if (!filePath) {
  console.error(`Could not find intake.md, request.md, or file at "${targetArg}".`);
  process.exit(2);
}

const text = fs.readFileSync(filePath, "utf8");
const isClarifiedRequest = /Agent:\s*Request clarifier\s*\(`grill-request`\)/i.test(text) || /^##\s+Original request/im.test(text);
const isPatchLevel = /\*\*Level:\*\*\s*patch\b/i.test(text);

function wordCount(s) {
  return (s.replace(/[`>*_#\-|\[\]()]/g, " ").trim().match(/\S+/g) || []).length;
}

/* Split markdown into heading sections, stripping hint blocks and template hint italics. */
const strippedDoc = text
  .replace(/<!--\s*hint-start\s*-->[\s\S]*?<!--\s*hint-end\s*-->/gi, "")
  .replace(/\*\([^)\n]+\)\*/g, "");

function parseSections(md) {
  const lines = md.split(/\r?\n/);
  const sections = [];
  let current = { heading: "(top)", body: [] };
  for (const line of lines) {
    const h = line.match(/^#{1,3}\s+(.+?)\s*$/);
    if (h) {
      sections.push({ heading: current.heading, text: current.body.join("\n").trim() });
      current = { heading: h[1], body: [] };
    } else {
      current.body.push(line);
    }
  }
  sections.push({ heading: current.heading, text: current.body.join("\n").trim() });
  return sections;
}

const sections = parseSections(strippedDoc);
const issues = [];
const solid = [];

/* 1. Unfilled template placeholders or hedged TBD markers outside Open questions. */
const nonOpenText = text.split(/^##+\s+Open questions\b/im)[0];
const anglePlaceholders = [...nonOpenText.matchAll(/<(story-id|short name|role or team[^>]*|tracker ID[^>]*|YYYY-MM-DD)>/gi)].map((m) => m[0]);
if (anglePlaceholders.length) {
  issues.push({ area: "Template placeholders", reason: `Unfilled placeholders left in document: ${[...new Set(anglePlaceholders)].join(", ")}` });
}
const hedged = [...nonOpenText.matchAll(/\b(TBD|TBC|TODO)\b/g)];
if (hedged.length) {
  issues.push({ area: "Unresolved TBD/TBC", reason: `${hedged.length} TBD/TBC/TODO marker(s) outside Open questions — turn these into named Open questions or grill them.` });
}

/* 2. Privacy guard: flag 10-digit sequences that look like NHS numbers unless fictional 123 456 7890 / 999 *. */
for (const m of text.matchAll(/\b(\d{3})[\s-]?(\d{3})[\s-]?(\d{4})\b/g)) {
  const digits = m[1] + m[2] + m[3];
  if (digits === "1234567890" || digits.startsWith("999")) continue;
  issues.push({ area: "Privacy check", reason: `Possible 10-digit identifier "${m[0]}" — verify it is fictional (never record real NHS numbers).` });
}

/* 3. For Level: patch (fast lane), check the 3 compact patch sections instead of all 6 discovery themes. */
const PATCH_THEMES = [
  { name: "The need and change", headingRe: /the need|change/i, fallbackRe: /\b(existing|change|affected)\b/i, minWords: 10 },
  { name: "Scope and rules", headingRe: /scope|rules/i, fallbackRe: /\b(target component|in:|out:)\b/i, minWords: 10 },
  { name: "Safety, accessibility and Welsh impact", headingRe: /clinical safety|accessibility|welsh/i, fallbackRe: /\b(wcag|welsh|safety|no text change)\b/i, minWords: 8 },
];

/* 4. Check the 6 core DHCW UCD themes against thin-answer smells (full story/feature). */
const THEMES = [
  {
    name: "Users and frequency",
    headingRe: /users|who\b/i,
    fallbackRe: /\b(who will use|target user|user group|frequen)/i,
    minWords: 10,
    smell: (body) => {
      if (!/\b(daily|shift|session|week|month|year|often|day|hour|clinic|occasional|one-off|time|every)\b/i.test(body)) {
        return "Does not say how frequently users perform this task.";
      }
      if (/^\s*[-*>]*\s*(users?|staff|clinicians?|nurses?|doctors?|admins?|public|patients?)\s*\.?\s*$/im.test(body)) {
        return "Names only a generic user label without specific role or setting.";
      }
      return null;
    },
  },
  {
    name: "User goals, before and after",
    headingRe: /goals?|trying to achieve|the need|outcome/i,
    fallbackRe: /\b(accomplish|trying to achieve|before and .*after|successful outcome)/i,
    minWords: 14,
    smell: (body) => {
      if (/\b(modal|dropdown|popup|carousel|accordion|sidebar)\b/i.test(body) && wordCount(body) < 25) {
        return "Reads like a UI component request rather than the user's goal and problem.";
      }
      return null;
    },
  },
  {
    name: "Current experience and workarounds",
    headingRe: /current experience|workarounds|what exists today/i,
    fallbackRe: /\b(do this today|workarounds?|currently use|problems? do they experience)/i,
    minWords: 10,
    smell: (body) => {
      if (/^\s*[-*>]*\s*(n\/a|none|bad|clunky|slow|old)\s*\.?\s*$/im.test(body) && wordCount(body) < 12) {
        return "Current experience or workarounds answered with a single word or 'N/A' — confirm whether truly brand-new or probe current tools/workarounds.";
      }
      return null;
    },
  },
  {
    name: "Context of use and error consequences",
    headingRe: /context|clinical safety|error consequences/i,
    fallbackRe: /\b(devices?|interrupted|with another person|alone or with|consequences|wrongly|incorrectly)/i,
    minWords: 12,
    smell: (body) => {
      if (!/\b(device|desktop|laptop|mobile|phone|tablet|ward|clinic|home|school|office|shared)\b/i.test(body)) {
        return "Missing device or physical setting where the service is used.";
      }
      return null;
    },
  },
  {
    name: "Accessibility, inclusion and Welsh/English",
    headingRe: /language|access|inclusion|welsh/i,
    fallbackRe: /\b(welsh|bilingual|access needs|inclusion|assistive|wcag)/i,
    minWords: 10,
    smell: (body) => {
      const stripped = body.replace(/^[-*>\s]*(Access needs|Inclusion|Welsh)[^:\n]*:\s*/gim, "").trim();
      if (/^(yes|standard|wcag(\s*2\.2)?(\s*aa)?|normal|bilingual|none|n\/a)\s*\.?$/i.test(stripped) || wordCount(stripped) < 8) {
        return "Boilerplate compliance answer — probe specific access/inclusion needs and whether Welsh and English differ in terminology or layout.";
      }
      return null;
    },
  },
  {
    name: "Prototyping, learning goals and fidelity",
    headingRe: /prototyping|learning goals|scope/i,
    fallbackRe: /\b(trying to learn|assumptions?|fidelity|tested or reviewed with|in scope)/i,
    minWords: 10,
    smell: (body) => {
      if (/\[ \]\s*\*\*Low fidelity\*\*[\s\S]*\[ \]\s*\*\*High fidelity\*\*/i.test(body)) {
        return "Neither Low fidelity nor High fidelity is selected on the intake form.";
      }
      return null;
    },
  },
];

const activeThemes = isPatchLevel ? PATCH_THEMES : THEMES;
for (const theme of activeThemes) {
  const matched = sections.filter((s) => theme.headingRe.test(s.heading));
  const combined = matched.length
    ? matched.map((s) => s.text).join("\n")
    : (theme.fallbackRe.test(strippedDoc) ? strippedDoc : "");

  /* Strip prompt labels from intake-form.md so empty prompts don't count as words. */
  const answerOnly = combined
    .replace(/^\*\*Your answer[^*]*\*\*\s*$/gm, "")
    .replace(/^\*\*What level of fidelity is needed\?\*\*\s*$/gm, "")
    .replace(/^-\s+\*\*[^*]+\*\*\s*$/gm, "")
    .replace(/^\s*>\s*$/gm, "")
    .replace(/^-\s*\[\s\]\s+.+$/gm, "")
    .trim();

  const words = wordCount(answerOnly);
  if (!combined || words === 0) {
    issues.push({ area: theme.name, reason: "Missing or left blank." });
    continue;
  }
  if (words < theme.minWords) {
    issues.push({ area: theme.name, reason: `Too thin (${words} words) — ask for concrete detail or an example.` });
    continue;
  }
  const smell = theme.smell ? theme.smell(combined) : null;
  if (smell) {
    issues.push({ area: theme.name, reason: smell });
  } else {
    solid.push(theme.name);
  }
}

const result = {
  file: path.relative(FACTORY_ROOT, filePath).split(path.sep).join("/"),
  isClarifiedRequest,
  readyWithoutFurtherGrilling: isClarifiedRequest && issues.length === 0,
  solidThemes: solid,
  needsGrilling: issues,
};

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
  process.exit(issues.length ? 1 : 0);
}

console.log(`Intake quality check: ${result.file} (${isPatchLevel ? "Level: patch" : isClarifiedRequest ? "clarified request.md" : "raw intake — needs grill-request -> request.md"})`);
if (solid.length) console.log(`Solid (${solid.length}/${activeThemes.length}): ${solid.join(", ")}`);
if (!issues.length) {
  console.log(`All ${activeThemes.length} required ${isPatchLevel ? "patch" : "UCD"} themes have substantive answers.`);
  process.exit(0);
}
console.log(`\nFollow-up needed (${issues.length}):`);
for (const it of issues) {
  console.log(`  - [${it.area}] ${it.reason}`);
}
process.exit(1);
