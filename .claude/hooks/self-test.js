/*
 * End-to-end self-test for the DHCW service factory repository.
 * Runs with zero external npm dependencies (Node 22 built-ins only), both locally and in CI
 * where gitignored work/ folders do not exist.
 *
 * Usage:
 *   node .claude/hooks/self-test.js
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..", "..");
let failures = 0;

function pass(msg) {
  console.log(`PASS  ${msg}`);
}
function fail(msg, detail) {
  failures++;
  console.error(`FAIL  ${msg}${detail ? `\n      ${detail}` : ""}`);
}

function runNode(scriptRel, args = [], opts = {}) {
  const res = spawnSync(process.execPath, [path.join(ROOT, scriptRel), ...args], {
    cwd: opts.cwd || ROOT,
    encoding: "utf8",
  });
  return { status: res.status, stdout: (res.stdout || "").trim(), stderr: (res.stderr || "").trim() };
}

/* 1. Hook suite (git-write blocks, path boundaries, reviewer locks, workspace locks, shell writes). */
{
  const r = runNode(".claude/hooks/test-hooks.js");
  if (r.status === 0) pass("test-hooks.js (all git, file, reviewer, workspace and shell hook checks)");
  else fail("test-hooks.js failed", r.stdout + "\n" + r.stderr);
}

/* 2. Workspace JSON configs parse cleanly and hook script paths resolve on disk. */
{
  const jsonFiles = [
    ".agents/skills.json",
    ".agents/hooks.json",
    ".claude/settings.json",
    ".github/hooks/hooks.json",
  ];
  for (const rel of jsonFiles) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) { fail(`Missing config file ${rel}`); continue; }
    try {
      const parsed = JSON.parse(fs.readFileSync(full, "utf8"));
      const raw = JSON.stringify(parsed);
      const cmdDir = rel.startsWith(".agents/") ? path.dirname(full) : ROOT;
      let ok = true;
      for (const m of raw.matchAll(/node\s+([^\s"]+\.js)/g)) {
        const scriptPath = path.resolve(cmdDir, m[1]);
        if (!fs.existsSync(scriptPath)) {
          ok = false;
          fail(`${rel} references missing script ${m[1]} (resolved: ${scriptPath})`);
        }
      }
      if (ok) pass(`${rel} valid JSON and hook script paths exist`);
    } catch (e) {
      fail(`${rel} invalid JSON`, e.message);
    }
  }
}

/* 3. Skill ownership & source-currency register. */
{
  const r = runNode(".claude/skills/deliver-story/scripts/check-ownership.js");
  if (r.status === 0) pass("check-ownership.js (all skills have owning disciplines and current review dates)");
  else fail("check-ownership.js failed", r.stdout + "\n" + r.stderr);
}

/* 4. Intake & request quality checker (blank form, thin form, full UCD request, and Level: patch). */
{
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "dhcw-factory-test-"));
  try {
    const blankRes = runNode(".claude/skills/grill-request/scripts/check-intake.js", [".claude/skills/grill-request/references/intake-form.md"]);
    if (blankRes.status === 1) pass("check-intake.js rejects blank intake-form.md");
    else fail("check-intake.js should exit 1 on blank intake-form.md", blankRes.stdout);

    const thinFile = path.join(tmpDir, "thin.md");
    fs.writeFileSync(thinFile, [
      "# Request intake form",
      "## 1. Who are the users, and how often will they use this?",
      "> Staff",
      "## 2. What are the users trying to achieve, and what happens before and after?",
      "> Add a modal dropdown",
      "## 3. What do we know about users' current experience and workarounds?",
      "> Bad",
      "## 4. What context will users be in, and how serious are errors?",
      "> Low",
      "## 5. What accessibility, inclusion and Welsh/English considerations apply?",
      "> WCAG AA",
      "## 6. What are you trying to learn from the prototype, and what is in scope?",
      "> All of it",
    ].join("\n"), "utf8");
    const thinRes = runNode(".claude/skills/grill-request/scripts/check-intake.js", [thinFile]);
    if (thinRes.status === 1) pass("check-intake.js rejects thin one-word / solution-only answers");
    else fail("check-intake.js should exit 1 on thin intake answers", thinRes.stdout);

    const goodFile = path.join(tmpDir, "good-request.md");
    fs.writeFileSync(goodFile, [
      "# ST-900: batch-recall: Deactivate recalled vaccine batches",
      "",
      "> **AI-generated draft** · Agent: Request clarifier (`grill-request`) · Created: 2026-12-07",
      ">",
      "> **Reviewed by:** not yet reviewed",
      "",
      "**Level:** story",
      "**Intent:** discovery-prototype",
      "**Fidelity:** low",
      "",
      "## Users and context",
      "WIS operational support administrators and health board pharmacists, roughly 15 times per week on office desktops and clinic laptops, often interrupted by phone calls.",
      "",
      "## The need",
      "Administrators need to mark a recalled batch inactive immediately after an MHRA alert arrives so nurses cannot pick it in clinic, then confirm withdrawal to clinic leads.",
      "",
      "## Current experience and workarounds",
      "Today staff rely on a shared spreadsheet workaround and manual emails because legacy screens fail silently when a batch already has consultations.",
      "",
      "## Prototyping and learning goals",
      "Testing the assumption that health-board deactivation still allows retrospective entry of paper forms, with 4 WIS admins in [x] Low fidelity greyscale wireframes.",
      "",
      "## Language, accessibility and inclusion",
      "Keyboard-only rapid table navigation, 400% zoom on small clinic laptops, bilingual English and Welsh with distinct clinical terms for recalled versus expired.",
    ].join("\n"), "utf8");
    const goodRes = runNode(".claude/skills/grill-request/scripts/check-intake.js", [goodFile]);
    if (goodRes.status === 0) pass("check-intake.js accepts substantive full UCD request.md");
    else fail("check-intake.js failed on valid full request.md", goodRes.stdout + "\n" + goodRes.stderr);

    const patchFile = path.join(tmpDir, "patch-request.md");
    fs.writeFileSync(patchFile, [
      "# ST-901: textarea-autocomplete: Add autocomplete parameter to nhswTextarea",
      "",
      "> **AI-generated draft** · Agent: Request clarifier (`grill-request`) · Created: 2026-12-07",
      ">",
      "> **Reviewed by:** not yet reviewed",
      "",
      "**Product:** none",
      "**Level:** patch",
      "",
      "## The need and change",
      "Services rendering address fields with nhswTextarea cannot pass an HTML autocomplete attribute today, failing WCAG 2.2 SC 1.3.5. Add an optional autocomplete parameter to the macro and YAML.",
      "",
      "## Scope",
      "**Target component or screen:** src/components/textarea (nhswTextarea)",
      "**In:** Optional autocomplete string attribute on textarea macro, YAML docs and unit test.",
      "**Out:** New pages or visual changes.",
      "",
      "## Clinical safety, accessibility and Welsh impact",
      "Supports WCAG 2.2 AA 1.3.5 (Identify Input Purpose); no visible or announced text change in English or Welsh.",
    ].join("\n"), "utf8");
    const patchRes = runNode(".claude/skills/grill-request/scripts/check-intake.js", [patchFile]);
    if (patchRes.status === 0) pass("check-intake.js accepts compact Level: patch request.md");
    else fail("check-intake.js failed on valid Level: patch request.md", patchRes.stdout + "\n" + patchRes.stderr);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

/* 5. Pipeline status.js runs cleanly (whether work/ is populated locally or absent in CI). */
{
  const r = runNode(".claude/skills/deliver-story/scripts/status.js", ["--json"]);
  if (r.status === 0) {
    try {
      const parsed = JSON.parse(r.stdout);
      if (parsed && parsed.nextFreeIds && parsed.ownership && !parsed.ownership.errors.length) {
        pass("status.js --json parses cleanly and reports zero ownership errors");
      } else {
        fail("status.js --json returned unexpected structure or ownership errors", r.stdout);
      }
    } catch (e) {
      fail("status.js --json output is not valid JSON", e.message);
    }
  } else {
    fail("status.js --json exited non-zero", r.stderr);
  }
}

/* 6. ADR 0001 persona-ban check across tracked factory directories (excluding docs/adr/ history). */
{
  const bannedRe = /\b(Griff Grill|Dewi Discovery|Llewelyn Legacy|Bryn Bridge|Gethin Gherkin|Nia Navigation|Carys Copy|Huw Eye|Wendy Wireframe|Ceri Contrast|Seren Safety|Rhian Review|Teleri Translation|Ffion Feature|Sion Sass|Tesni Test|sion-sass|tesni-test|ceri-contrast|seren-safety)\b/;
  const scanTargets = [
    ".claude",
    ".github",
    ".agents",
    "context",
    "docs/design-system-contribution-starter",
    "AGENTS.md",
    "CLAUDE.md",
    "GEMINI.md",
    "README.md",
  ];
  const hits = [];
  function walk(p) {
    if (!fs.existsSync(p)) return;
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      for (const entry of fs.readdirSync(p)) {
        if (entry === "__pycache__" || entry === "node_modules") continue;
        walk(path.join(p, entry));
      }
      return;
    }
    if (!/\.(md|js|py|json|yml|yaml|html|css|feature)$/i.test(p)) return;
    if (path.basename(p) === "self-test.js") return;
    const lines = fs.readFileSync(p, "utf8").split(/\r?\n/);
    lines.forEach((line, idx) => {
      const m = line.match(bannedRe);
      if (m) hits.push(`${path.relative(ROOT, p)}:${idx + 1}: "${m[1]}"`);
    });
  }
  for (const t of scanTargets) walk(path.join(ROOT, t));
  if (!hits.length) pass("ADR 0001 check (no retired human persona names in skills, agents or docs)");
  else fail("Retired persona names found", hits.join("\n      "));
}

console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll factory self-tests passed.");
process.exit(failures ? 1 : 0);
