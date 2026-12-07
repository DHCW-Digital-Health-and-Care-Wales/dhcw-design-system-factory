/*
 * PreToolUse hook for the development and test agents.
 * Works across:
 *   - Claude Code        (stdin tool_input, exit code 2 on block)
 *   - GitHub Copilot     (stdin toolName + toolArgs JSON/object, permissionDecision JSON on stdout)
 *   - Google Antigravity (stdin toolCall, decision JSON on stdout)
 *
 * Usage:
 *   node .claude/hooks/restrict-writes.js --developer     (component builder)
 *   node .claude/hooks/restrict-writes.js --tester        (component tester)
 *
 * Both agents may only create or change files inside a story's build/ folder under work/, which is
 * where their own copy of the design system and their notes live. Neither agent may edit design
 * files (request.md, story.feature, ui-spec.md, content.md, wireframes/, share/) or the shared
 * work/_design-system/ cache. On top of that:
 *
 *   developer   may not touch tests (specs/ and preview/testing/ in the copy), the baseline
 *               copy, or the test report
 *   tester      may only touch test material: specs/ and preview/testing/ in the copy,
 *               specs/ in the baseline copy, the test report, and scratch files in build/qa/
 */
const path = require("path");

const FACTORY_ROOT = path.resolve(__dirname, "..", "..");

const DEVELOPER_DENY = [
  /^build\/design-system\/specs\//,
  /^build\/design-system\/preview\/testing\//,
  /^build\/baseline\//,
  /^build\/qa-report\.md$/,
  /^build\/qa\//,
];
const TESTER_ALLOW = [
  /^build\/qa-report\.md$/,
  /^build\/qa\//,
  /^build\/design-system\/specs\//,
  /^build\/design-system\/preview\/testing\//,
  /^build\/baseline\/specs\//,
];

const NON_WRITE_TOOLS = /^(view|read|read_file|cat|grep|grep_search|search|file_search|find_by_name|semantic_search|list_dir|ls|glob|bash|powershell|pwsh|sh|cmd|shell|run_command|run_in_terminal|execute_command|web_fetch|fetch|ask_question|ask_questions|vscode_askQuestions)$/i;

function parseArgs(rawArgs) {
  if (!rawArgs) return {};
  if (typeof rawArgs === "string") {
    try { return JSON.parse(rawArgs) || {}; } catch { return {}; }
  }
  return typeof rawArgs === "object" ? rawArgs : {};
}

function getToolName(input) {
  if (!input || typeof input !== "object") return "";
  return String(input.tool_name || input.toolName || (input.toolCall && input.toolCall.name) || "");
}

function extractTargets(input) {
  if (!input || typeof input !== "object") return [];
  const toolName = getToolName(input);
  if (toolName && NON_WRITE_TOOLS.test(toolName)) return [];

  const args = input.tool_input
    || (input.toolCall && input.toolCall.args)
    || parseArgs(input.toolArgs);
  if (!args || typeof args !== "object") return [];

  const out = [];
  const add = (p) => { if (typeof p === "string" && p.trim()) out.push(p.trim()); };

  add(args.file_path || args.filePath || args.Path || args.path || args.targetFile);
  if (Array.isArray(args.files)) {
    for (const f of args.files) add(typeof f === "string" ? f : f && (f.filePath || f.file_path || f.path));
  }
  if (Array.isArray(args.replacements)) {
    for (const r of args.replacements) add(r && (r.filePath || r.file_path || r.path));
  }
  const patchText = args.patch || args.input;
  if (typeof patchText === "string" && /\*\*\*\s+(?:Update|Add|Delete)\s+File:/i.test(patchText)) {
    for (const m of patchText.matchAll(/^\*\*\*\s+(?:Update|Add|Delete)\s+File:\s*(.+?)\s*$/gim)) add(m[1]);
  }
  return [...new Set(out)];
}

function checkSinglePath(target, cwd, mode, factoryRoot) {
  const workRoot = path.join(factoryRoot, "work");
  const resolved = path.resolve(cwd || factoryRoot, String(target));
  const relative = path.relative(workRoot, resolved);
  const inside = relative && !relative.startsWith("..") && !path.isAbsolute(relative);

  if (!inside) {
    return `${resolved} is outside the work folder. These agents may only change files under ${workRoot}.`;
  }
  const segments = resolved.split(path.sep);
  if (segments.includes(".git")) {
    return `${resolved} is inside a .git folder.`;
  }

  const parts = relative.split(path.sep);
  if (parts[0] === "_design-system") {
    return `${resolved} is inside the shared _design-system cache, which agents must treat as read-only.`;
  }

  const buildAt = parts.indexOf("build", 1);
  const withinStory = buildAt > 0 ? parts.slice(buildAt).join("/") : null;

  if ((mode === "developer" || mode === "tester") && !withinStory) {
    return `${relative} is outside the story's build/ folder. Design files are read-only during build and test; raise an open question or defect instead.`;
  }
  if (mode === "developer" && DEVELOPER_DENY.some((re) => re.test(withinStory))) {
    return `${withinStory} is test material. The component builder doesn't edit tests: list what needs changing in dev-notes.md for the component tester.`;
  }
  if (mode === "tester" && !TESTER_ALLOW.some((re) => re.test(withinStory))) {
    return `${withinStory || relative} is not test material. The component tester only edits specs/ and preview/testing/ in the copy, the baseline's specs/, build/qa/ and qa-report.md. Report a defect for the component builder instead.`;
  }
  return null;
}

function checkWrite(input, mode = "any", factoryRoot = FACTORY_ROOT) {
  const targets = extractTargets(input);
  if (!targets.length) return null;
  const cwd = (input && input.cwd) || factoryRoot;
  for (const target of targets) {
    const problem = checkSinglePath(target, cwd, mode, factoryRoot);
    if (problem) return problem;
  }
  return null;
}

function detectHarness(input) {
  if (input && input.toolCall) return "antigravity";
  if (input && (input.toolName !== undefined || input.toolArgs !== undefined)) return "copilot";
  return "claude";
}

if (require.main === module) {
  const mode = process.argv.includes("--tester") ? "tester" : process.argv.includes("--developer") ? "developer" : "any";
  let raw = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => { raw += chunk; });
  process.stdin.on("end", () => {
    let input;
    try { input = JSON.parse(raw); } catch (e) { process.exit(0); }
    const harness = detectHarness(input);
    const problem = checkWrite(input, mode, FACTORY_ROOT);
    if (problem) {
      const reason = `Blocked: ${problem}`;
      if (harness === "antigravity") {
        process.stdout.write(JSON.stringify({ decision: "deny", reason }) + "\n");
        process.exit(0);
      }
      if (harness === "copilot") {
        process.stdout.write(JSON.stringify({
          permissionDecision: "deny",
          permissionDecisionReason: reason,
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "deny",
            permissionDecisionReason: reason,
          },
        }) + "\n");
        process.exit(0);
      }
      process.stderr.write(reason + "\n");
      process.exit(2);
    }
    if (harness === "antigravity") {
      process.stdout.write(JSON.stringify({ decision: "allow" }) + "\n");
    }
    process.exit(0);
  });
}

module.exports = { checkWrite, extractTargets, detectHarness };
