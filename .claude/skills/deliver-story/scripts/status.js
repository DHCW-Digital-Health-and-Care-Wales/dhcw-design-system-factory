/*
 * Reports pipeline progress, next free IDs, blocking open questions, stale wireframes/share
 * bundles, untranslated Welsh slots, and scenario coverage for work items under work/.
 *
 * Usage (from the factory root):
 *   node .claude/skills/deliver-story/scripts/status.js
 *   node .claude/skills/deliver-story/scripts/status.js <area>/<name> | work/<area>/<name> | ST-nnn | FT-nnn [--json]
 */
const fs = require("fs");
const path = require("path");
const { FACTORY_ROOT } = require("../../../lib/design-system");
const { checkOwnership } = require("./check-ownership");

const WORK_ROOT = path.join(FACTORY_ROOT, "work");
const args = process.argv.slice(2);
const asJson = args.includes("--json");
const query = args.find((a) => !a.startsWith("--")) || null;

function readText(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
}

function mtime(file) {
  try { return fs.statSync(file).mtimeMs; } catch { return 0; }
}

function parseScenarios(featureText) {
  if (!featureText) return [];
  return featureText
    .split(/\r?\n/)
    .map((l) => l.match(/^\s*(?:Scenario Outline|Scenario Template|Scenario|Example):\s*(.+?)\s*$/))
    .filter(Boolean)
    .map((m) => m[1]);
}

function findBlockingQuestions(dir) {
  const files = ["request.md", "brief.md", "journey.md", "content.md", "ui-spec.md", "a11y-review.md", "clinical-safety.md", "feature.md", "story.md"];
  const hits = [];
  for (const name of files) {
    const text = readText(path.join(dir, name));
    if (!text) continue;
    const sec = text.split(/^##+\s+Open questions\b/im)[1];
    if (!sec) continue;
    const body = sec.split(/^##+\s+/m)[0];
    for (const line of body.split(/\r?\n/)) {
      /* Matches **Blocking**, **Blocking:** and **Blocking — escalate to <role>:** (AGENTS.md). */
      if (!/\*\*Blocking\b/i.test(line)) continue;
      /* Resolved questions are struck through with ~~...~~ and/or marked Decided per AGENTS.md. */
      if (/~~[\s\S]*~~/.test(line) || /\*\*Decided\b/i.test(line)) continue;
      const text = line.trim().replace(/^\d+\.\s*|^-\s*/, "");
      hits.push({ file: name, text, dsGap: /design system/i.test(text) });
    }
  }
  return hits;
}

/* AI markers (docs/adr/0002-mark-ai-generated-output.md): agent outputs carry "AI-generated draft" and a "Reviewed by:" line. */
function checkAiMarkers(dir) {
  const names = ["request.md", "brief.md", "story.feature", "feature.feature", "journey.md", "content.md", "ui-spec.md", "a11y-review.md", "clinical-safety.md", "legacy-spec.md", "feature.md", "story.md", "translation-pack.md", "share/test-plan.md", "build/dev-notes.md", "build/qa-report.md"];
  const unreviewed = [], unmarked = [];
  for (const name of names) {
    const text = readText(path.join(dir, name));
    if (!text) continue;
    if (!/AI-generated/i.test(text)) { unmarked.push(name); continue; }
    if (/Reviewed by:\**\s*not yet reviewed/i.test(text)) unreviewed.push(name);
  }
  return { unreviewed, unmarked };
}

function countUntranslated(dir) {
  let count = 0;
  for (const name of ["content.md", "ui-spec.md"]) {
    const t = readText(path.join(dir, name));
    if (t) count += (t.match(/\[CY:\s*needs translation\]/gi) || []).length;
  }
  const wfDir = path.join(dir, "wireframes");
  let emptySlots = 0;
  if (fs.existsSync(wfDir)) {
    for (const f of fs.readdirSync(wfDir).filter((x) => x.endsWith(".html") && x !== "index.html")) {
      const html = readText(path.join(wfDir, f)) || "";
      emptySlots += (html.match(/\bdata-cy=""/g) || []).length;
    }
  }
  return { markdownMarkers: count, wireframeEmptySlots: emptySlots };
}

function extractHeaderId(text, prefix) {
  if (!text) return null;
  const m = text.match(new RegExp(`^#\\s*(${prefix}-\\d+)\\b`, "m"));
  return m ? m[1] : null;
}

function extractTagId(text, prefix) {
  if (!text) return null;
  const m = text.match(new RegExp(`@(${prefix}-\\d+)\\b`));
  return m ? m[1] : null;
}

function detectProduct(dir) {
  for (const f of ["request.md", "brief.md", "feature.md", "story.md"]) {
    const t = readText(path.join(dir, f));
    if (!t) continue;
    const m = t.match(/\*\*Product:\*\*\s*`?([A-Za-z0-9_-]+)/i);
    if (m) return m[1].toLowerCase();
  }
  const rel = path.relative(WORK_ROOT, dir).split(path.sep);
  if (rel[0] && rel[0] !== "design-system" && fs.existsSync(path.join(FACTORY_ROOT, "context", "products", `${rel[0]}.md`))) {
    return rel[0].toLowerCase();
  }
  return "none";
}

function isBuiltInDesignSystem(product) {
  if (!product || product === "none" || product === "design-system") return true;
  if (product === "wis" || product === "prism") return false;
  const profile = readText(path.join(FACTORY_ROOT, "context", "products", `${product}.md`)) || "";
  if (/not the DHCW design system|ends at the reviewed design|Developers build it in/i.test(profile)) return false;
  return true;
}

function findUnresolvedDsGaps(dir, product) {
  if (product === "none" || product === "design-system") return [];
  const spec = readText(path.join(dir, "ui-spec.md"));
  if (!spec) return [];
  const sec = spec.split(/^##+\s+Gaps\b/im)[1];
  if (!sec) return [];
  const body = sec.split(/^##+\s+/m)[0];
  const unresolved = [];
  const dsRoot = path.join(WORK_ROOT, "design-system");
  const existingDs = fs.existsSync(dsRoot) ? fs.readdirSync(dsRoot).map((d) => d.toLowerCase()) : [];

  for (const line of body.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|") || /---/.test(trimmed) || /^\|\s*Need\b/i.test(trimmed)) continue;
    if (/\bDecided:/i.test(trimmed) || /work\/design-system\/[a-z0-9-]+/i.test(trimmed)) continue;
    const cols = trimmed.split("|").map((c) => c.trim()).filter(Boolean);
    if (!cols.length || /^(none|n\/a|-)$/i.test(cols[0])) continue;
    /* Check if a matching design-system folder already exists. */
    const slug = cols[0].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    if (slug && existingDs.includes(slug)) continue;
    unresolved.push(cols[0]);
  }
  return unresolved;
}

function inspectFolder(dir, isSplitStory = false) {
  const rel = path.relative(WORK_ROOT, dir).split(path.sep).join("/");
  const intakeText = readText(path.join(dir, "intake.md"));
  const reqText = readText(path.join(dir, "request.md"));
  const storyMdText = readText(path.join(dir, "story.md"));
  const featMdText = readText(path.join(dir, "feature.md"));
  const hasFeatureGherkin = fs.existsSync(path.join(dir, "feature.feature"));
  const levelMatch = reqText && reqText.match(/\*\*Level:\*\*\s*(feature|story|patch)/i);
  const level = isSplitStory
    ? "split-story"
    : (levelMatch ? levelMatch[1].toLowerCase() : hasFeatureGherkin || featMdText ? "feature" : "story");
  const intentMatch = reqText && reqText.match(/\*\*Intent:\*\*\s*(discovery-prototype|delivery)/i);
  const intent = intentMatch ? intentMatch[1].toLowerCase() : "delivery";
  const fidelityMatch = reqText && reqText.match(/\*\*Fidelity:\*\*\s*(low|high)/i);
  const fidelity = fidelityMatch ? fidelityMatch[1].toLowerCase() : "high";
  const track = intent === "discovery-prototype"
    ? (fidelity === "low" ? "concept-discovery" : "validation-prototype")
    : "delivery";

  const gherkinFile = level === "feature" ? "feature.feature" : "story.feature";
  const gherkinText = readText(path.join(dir, gherkinFile));
  const id = level === "feature"
    ? (extractHeaderId(featMdText, "FT") || extractHeaderId(reqText, "FT") || extractTagId(gherkinText, "FT") || "—")
    : (extractHeaderId(storyMdText, "ST") || extractHeaderId(reqText, "ST") || extractTagId(gherkinText, "ST") || "—");

  const product = isSplitStory ? detectProduct(path.resolve(dir, "..", "..")) : detectProduct(dir);
  const isClinical = Boolean(
    (gherkinText && /@clinical(?:-safety)?\b/.test(gherkinText)) ||
    (reqText && /clinical safety officer.*yes/i.test(reqText))
  );

  const wfIndex = path.join(dir, "wireframes", "index.html");
  const shareDir = path.join(dir, "share");
  const shareHtmls = fs.existsSync(shareDir) ? fs.readdirSync(shareDir).filter((f) => f.endsWith(".html")).map((f) => path.join(shareDir, f)) : [];

  const legacySpecText = readText(path.join(dir, "legacy-spec.md"));
  const files = {
    intake: Boolean(intakeText),
    legacySpec: Boolean(legacySpecText),
    request: fs.existsSync(path.join(dir, "request.md")),
    gherkin: fs.existsSync(path.join(dir, gherkinFile)),
    brief: fs.existsSync(path.join(dir, "brief.md")),
    journey: fs.existsSync(path.join(dir, "journey.md")),
    content: fs.existsSync(path.join(dir, "content.md")),
    uiSpec: fs.existsSync(path.join(dir, "ui-spec.md")),
    wireframes: fs.existsSync(wfIndex),
    a11yReview: fs.existsSync(path.join(dir, "a11y-review.md")),
    clinicalSafety: fs.existsSync(path.join(dir, "clinical-safety.md")),
    share: shareHtmls.length > 0,
    testPlan: fs.existsSync(path.join(dir, "share", "test-plan.md")),
    featureSplit: fs.existsSync(path.join(dir, "feature.md")),
    devNotes: fs.existsSync(path.join(dir, "build", "dev-notes.md")),
    qaReport: fs.existsSync(path.join(dir, "build", "qa-report.md")),
    patch: fs.existsSync(path.join(dir, "build", "changes.patch")),
    wisHandOff: fs.existsSync(path.join(dir, "wis-features.md")),
  };

  /* Staleness checks (tolerance 2s for fast batch rebuilds). */
  const warnings = [];
  if (files.wireframes) {
    const wfTime = mtime(wfIndex);
    for (const up of ["ui-spec.md", "content.md", "journey.md", path.join("wireframes", "pages.js")]) {
      const upPath = path.join(dir, up);
      if (fs.existsSync(upPath) && mtime(upPath) > wfTime + 2000) {
        warnings.push(`wireframes/ is older than ${up} — rebuild wireframes`);
      }
    }
  }
  if (files.share) {
    const newestShare = Math.max(...shareHtmls.map(mtime));
    for (const up of [path.join("wireframes", "index.html"), "ui-spec.md", "content.md"]) {
      const upPath = path.join(dir, up);
      if (fs.existsSync(upPath) && mtime(upPath) > newestShare + 2000) {
        warnings.push(`share/ bundle is older than ${up} — re-run share-prototype`);
      }
    }
  }

  /* Scenario name coverage across journey.md and ui-spec.md. */
  const scenarios = parseScenarios(gherkinText);
  const missingInJourney = [];
  const missingInSpec = [];
  if (!isSplitStory && scenarios.length) {
    const journeyText = readText(path.join(dir, "journey.md"));
    const specText = readText(path.join(dir, "ui-spec.md"));
    for (const sc of scenarios) {
      if (journeyText && !journeyText.includes(sc)) missingInJourney.push(sc);
      if (specText && !specText.includes(sc)) missingInSpec.push(sc);
    }
    if (missingInJourney.length) warnings.push(`${missingInJourney.length} scenario(s) from ${gherkinFile} not named in journey.md`);
    if (missingInSpec.length) warnings.push(`${missingInSpec.length} scenario(s) from ${gherkinFile} not named in ui-spec.md`);
  }

  const blocking = findBlockingQuestions(dir);
  const translation = countUntranslated(dir);
  const ai = checkAiMarkers(dir);
  const dsGaps = isSplitStory ? [] : findUnresolvedDsGaps(dir, product);
  if (ai.unmarked.length) warnings.push(`${ai.unmarked.length} file(s) with no AI marker: ${ai.unmarked.join(", ")}`);
  if (reqText && /<(story-id|short name|role or team)/i.test(reqText)) {
    warnings.push("request.md still has unfilled template placeholders — run grill-request / check-intake.js");
  }
  if (dsGaps.length) {
    warnings.push(`${dsGaps.length} design system gap(s) in ui-spec.md with no decision or work/design-system/<gap>/request.md — decide or run raise-ds-request.js`);
  }
  const pendingTriage = legacySpecText ? (legacySpecText.match(/\|\s*Pending triage\s*\|/gi) || []).length : 0;
  if (files.legacySpec && files.request && pendingTriage > 0) {
    warnings.push(`${pendingTriage} item(s) in legacy-spec.md still say "Pending triage" — run parity.js`);
  }

  /* Pipeline stop (AGENTS.md, Mandatory escalation stop-points 1): an unanswered design system gap halts
     the pipeline. No skill after the one that found the gap may run until a person decides. */
  const stopReasons = [];
  for (const b of blocking.filter((x) => x.dsGap)) stopReasons.push(`unanswered design system gap question in ${b.file}`);
  for (const g of dsGaps) stopReasons.push(`design system gap "${g}" in ui-spec.md has no Decided: disposition`);
  const statusLine = reqText && reqText.match(/^\*\*Status:\*\*\s*(.+)$/im);
  if (statusLine && /^blocked\b/i.test(statusLine[1].trim())) stopReasons.push(`request.md Status: ${statusLine[1].trim()}`);
  /* Design system work (product none) is the answer to a gap, so it is never stopped by one. */
  const stopped = !isSplitStory && product !== "none" && product !== "design-system" && stopReasons.length > 0;

  /* Determine next step in pipeline order. */
  let nextStep = "complete";
  if (isSplitStory) {
    if (isBuiltInDesignSystem(product)) {
      if (!files.devNotes) nextStep = "build-in-design-system (component builder)";
      else if (!files.qaReport) nextStep = "test-in-design-system (component tester)";
      else if (!files.patch) nextStep = "make-patch.js -> person review";
      else nextStep = "person reviews build/changes.patch";
    } else if (product === "wis" && !files.wisHandOff && !(/\*\*Enabling story:\*\*\s*yes/i.test(storyMdText || ""))) {
      nextStep = "write wis-features.md hand-off";
    } else {
      nextStep = "ready for backlog / Azure DevOps";
    }
  } else if (!files.request) {
    if (files.legacySpec) nextStep = "triage-legacy (legacy triage)";
    else if (files.intake) nextStep = "grill-request (quality-check intake.md -> request.md)";
    else nextStep = "grill-request (request clarifier)";
  } else if (level === "patch") {
    if (!files.gherkin) nextStep = "write-story (patch fast lane -> story.feature only)";
    else if (!isBuiltInDesignSystem(product)) {
      nextStep = product === "wis" && !files.wisHandOff
        ? "write wis-features.md -> person reviews patch hand-off"
        : "person reviews request.md & story.feature -> product hand-off";
    } else if (!files.devNotes) {
      nextStep = "person reviews story.feature -> build-in-design-system (with --baseline)";
    } else if (!files.qaReport) {
      nextStep = "test-in-design-system (component tester)";
    } else {
      nextStep = "person reviews build/changes.patch";
    }
  } else if (!files.gherkin || !files.brief) {
    nextStep = "write-story (story writer)";
  } else if (!files.journey) {
    nextStep = "map-journey (journey mapper)";
  } else if (!files.content) {
    nextStep = "content-design (content drafter)";
  } else if (!files.uiSpec) {
    nextStep = "design-pages (page spec writer)";
  } else if (!files.wireframes) {
    nextStep = "wireframes (wireframe builder)";
  } else if (!files.a11yReview) {
    nextStep = "accessibility-review (accessibility checker)";
  } else if (!files.share) {
    nextStep = isClinical && !files.clinicalSafety
      ? "clinical-safety-review (clinical hazard checker), then share-prototype"
      : "share-prototype (prototype bundler)";
  } else if (intent === "discovery-prototype") {
    nextStep = !files.testPlan
      ? "share-prototype (write share/test-plan.md)"
      : "test prototype with users -> apply-feedback (or set Intent: delivery to split/build)";
  } else if (level === "feature" && !files.featureSplit) {
    nextStep = "person design review -> split-feature (feature splitter)";
  } else if (level === "feature" && files.featureSplit) {
    nextStep = isBuiltInDesignSystem(product)
      ? "build split stories in slice order"
      : "person reviews split -> backlog hand-off";
  } else if (!isBuiltInDesignSystem(product)) {
    nextStep = product === "wis" && !files.wisHandOff
      ? "write wis-features.md -> person reviews hand-off"
      : "person design review / product hand-off";
  } else if (!files.devNotes) {
    nextStep = "person design review -> build-in-design-system (component builder)";
  } else if (!files.qaReport) {
    nextStep = "test-in-design-system (component tester)";
  } else {
    nextStep = "post-build audit & person reviews build/changes.patch";
  }

  if (stopped) {
    nextStep = `STOPPED: a person must decide the design system gap before ${nextStep}`;
  }

  return {
    folder: rel,
    absPath: dir,
    id,
    level,
    track,
    intent,
    fidelity,
    product,
    isClinical,
    scenarios: scenarios.length,
    blocking,
    dsGaps,
    stopped,
    stopReasons,
    warnings,
    translation,
    ai,
    files,
    missingInJourney,
    missingInSpec,
    nextStep,
  };
}

function discoverWorkItems() {
  if (!fs.existsSync(WORK_ROOT)) return { items: [], splitStories: [], usedSt: [], usedFt: [] };
  const items = [];
  const splitStories = [];
  const usedSt = new Set();
  const usedFt = new Set();

  const recordIds = (dir) => {
    for (const f of ["request.md", "feature.md", "story.md"]) {
      const t = readText(path.join(dir, f));
      if (!t) continue;
      for (const m of t.matchAll(/^#\s*(ST|FT)-(\d+)\b/gm)) {
        if (m[1] === "ST") usedSt.add(parseInt(m[2], 10));
        if (m[1] === "FT") usedFt.add(parseInt(m[2], 10));
      }
    }
  };

  const isWorkFolder = (dir) => ["intake.md", "legacy-spec.md", "request.md", "story.feature", "feature.feature", "ui-spec.md", "story.md"].some((f) => fs.existsSync(path.join(dir, f)));

  for (const area of fs.readdirSync(WORK_ROOT).sort()) {
    if (area.startsWith("_") || area.startsWith(".")) continue;
    const areaPath = path.join(WORK_ROOT, area);
    if (!fs.statSync(areaPath).isDirectory()) continue;

    if (isWorkFolder(areaPath)) {
      recordIds(areaPath);
      items.push(inspectFolder(areaPath, false));
      continue;
    }

    for (const name of fs.readdirSync(areaPath).sort()) {
      if (name.startsWith(".")) continue;
      const itemPath = path.join(areaPath, name);
      if (!fs.statSync(itemPath).isDirectory()) continue;
      if (isWorkFolder(itemPath) || fs.existsSync(path.join(itemPath, "build"))) {
        recordIds(itemPath);
        items.push(inspectFolder(itemPath, false));
        const storiesDir = path.join(itemPath, "stories");
        if (fs.existsSync(storiesDir)) {
          for (const s of fs.readdirSync(storiesDir).sort()) {
            const sp = path.join(storiesDir, s);
            if (fs.statSync(sp).isDirectory()) {
              recordIds(sp);
              splitStories.push(inspectFolder(sp, true));
            }
          }
        }
      }
    }
  }

  return {
    items,
    splitStories,
    usedSt: [...usedSt].sort((a, b) => a - b),
    usedFt: [...usedFt].sort((a, b) => a - b),
  };
}

function nextId(prefix, nums) {
  const next = nums.length ? Math.max(...nums) + 1 : 1;
  return `${prefix}-${String(next).padStart(3, "0")}`;
}

const { items, splitStories, usedSt, usedFt } = discoverWorkItems();
const nextIds = { story: nextId("ST", usedSt), feature: nextId("FT", usedFt) };
const ownership = checkOwnership(FACTORY_ROOT);

if (!query) {
  if (asJson) {
    console.log(JSON.stringify({ nextFreeIds: nextIds, ownership, items, splitStories }, null, 2));
    process.exit(0);
  }
  console.log(`Next free IDs: ${nextIds.story} (story), ${nextIds.feature} (feature)`);
  if (ownership.errors.length || ownership.warnings.length) {
    for (const e of ownership.errors) console.log(`OWNERSHIP ERROR: ${e}`);
    for (const w of ownership.warnings) console.log(`SOURCE CURRENCY WARNING: ${w}`);
  }
  console.log("");
  if (!items.length) {
    console.log("No work items found under work/.");
    process.exit(0);
  }
  for (const it of items) {
    const flags = [];
    if (it.stopped) flags.push("STOPPED on design system gap");
    if (it.blocking.length) flags.push(`${it.blocking.length} BLOCKING`);
    if (it.isClinical && !it.files.clinicalSafety && it.files.a11yReview) flags.push("CSO log owed");
    if (it.ai.unreviewed.length) flags.push(`${it.ai.unreviewed.length} AI draft(s) unreviewed`);
    if (it.warnings.length) flags.push(`${it.warnings.length} warning(s)`);
    if (it.translation.markdownMarkers || it.translation.wireframeEmptySlots) {
      flags.push(`CY pending: ${it.translation.markdownMarkers} md / ${it.translation.wireframeEmptySlots} wf`);
    }
    console.log(`${it.folder.padEnd(36)} ${it.id.padEnd(11)} ${it.level.padEnd(8)} product:${it.product.padEnd(8)} -> ${it.nextStep}${flags.length ? `  [${flags.join("; ")}]` : ""}`);
  }
  if (splitStories.length) {
    console.log(`\nSplit stories: ${splitStories.length} under feature folders (pass a folder or ST-nnn for detail).`);
  }
  process.exit(0);
}

const norm = query.replace(/\\/g, "/").replace(/^work\//, "").replace(/\/+$/, "");
const all = [...items, ...splitStories];
const match = all.find((x) => x.folder.toLowerCase() === norm.toLowerCase() || x.id.toLowerCase() === norm.toLowerCase());

if (!match) {
  console.error(`No work folder or story/feature ID matching "${query}". Run with no arguments to list all work items.`);
  process.exit(1);
}

if (asJson) {
  console.log(JSON.stringify({ nextFreeIds: nextIds, item: match }, null, 2));
  process.exit(0);
}

console.log(`${match.folder}  (${match.id}, ${match.level}, product: ${match.product}${match.isClinical ? ", clinical" : ""})`);
console.log(`Scenarios: ${match.scenarios}`);
console.log(`Next step: ${match.nextStep}\n`);

const checklist = Object.entries(match.files)
  .map(([k, v]) => `${v ? "[x]" : "[ ]"} ${k}`)
  .join("  ");
console.log(`Files: ${checklist}`);
console.log(`Welsh pending: ${match.translation.markdownMarkers} [CY: needs translation] in docs, ${match.translation.wireframeEmptySlots} empty data-cy slots in wireframes`);

if (match.ai.unreviewed.length) console.log(`AI drafts not yet reviewed by a person: ${match.ai.unreviewed.join(", ")}`);

if (match.stopped) {
  console.log(`\nPIPELINE STOPPED (design system gap). Do not run the next skill until a person decides:`);
  for (const r of match.stopReasons) console.log(`  - ${r}`);
  console.log(`  A person chooses: redesign with existing components, descope, or raise-ds-request.js and wait.`);
  console.log(`  Record it as **Decided (by <name>, <date>):** and, if waiting, set request.md **Status:** Blocked ...; clear that Status to resume.`);
}
if (match.blocking.length) {
  console.log(`\nBlocking open questions (${match.blocking.length}):`);
  for (const b of match.blocking) console.log(`  - (${b.file}) ${b.text}`);
}
if (match.warnings.length) {
  console.log(`\nWarnings (${match.warnings.length}):`);
  for (const w of match.warnings) console.log(`  - ${w}`);
}
