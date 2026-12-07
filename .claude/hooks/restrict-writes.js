/*
 * PreToolUse write-boundary hook across file-editing AND shell tools.
 * Works across:
 *   - Claude Code        (stdin tool_input, exit code 2 on block)
 *   - GitHub Copilot     (stdin toolName + toolArgs JSON/object, permissionDecision JSON on stdout)
 *   - Google Antigravity (stdin toolCall, decision JSON on stdout)
 *
 * Modes:
 *   --developer               (component builder: only work/<area>/<name>/build/, excluding specs/ & baseline/)
 *   --tester                  (component tester: only specs/, preview/testing/, baseline/specs/, qa/, qa-report.md, patch files)
 *   --accessibility-reviewer  (accessibility checker: only work/<area>/<name>/a11y-review.md and axe-*.json)
 *   --clinical-reviewer       (clinical hazard checker: only work/<area>/<name>/clinical-safety.md)
 *   --workspace               (main-session repo guard: inside factory repo or agent scratch/temp, never .git/, work/_design-system/, or sibling repos like ../nhsw-component-library)
 *   (default / "any")         (only inside work/, excluding .git/ and work/_design-system/)
 */
const os = require("os");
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
  /^build\/changes\.patch$/,
  /^build\/changed-files\.txt$/,
  /^build\/design-system\/specs\//,
  /^build\/design-system\/preview\/testing\//,
  /^build\/baseline\/specs\//,
];

const SHELL_TOOLS = /^(bash|powershell|pwsh|sh|cmd|shell|run_command|run_in_terminal|execute_command|terminal)$/i;
const READ_ONLY_TOOLS = /^(view|read|read_file|view_file|cat|grep|grep_search|search|file_search|find_by_name|semantic_search|list_dir|ls|glob|web_fetch|fetch|search_web|ask_question|ask_questions|vscode_askQuestions|update_focus|update_steps|manage_task)$/i;

const INLINE_WRITE_RE = /\b(writeFileSync|writeFile|appendFileSync|appendFile|createWriteStream|unlinkSync|unlink|rmSync|rmdirSync|copyFileSync|copyFile|renameSync|fs\.promises\.(?:writeFile|appendFile|rm|unlink|copyFile|rename)|write_text|write_bytes|shutil\.(?:copy|copy2|copytree|move|rmtree)|\[System\.IO\.File\]::(?:Write|Append|Delete|Copy|Move))/i;
const INLINE_EXEC_RE = /\b(?:node|nodejs|python|python3|py|perl|ruby)(?:\.exe)?\s+(?:-[a-z]*[ec]|--eval)\b/i;

function parseArgs(rawArgs) {
  if (!rawArgs) return {};
  if (typeof rawArgs === "string") {
    try { return JSON.parse(rawArgs) || {}; } catch { return { command: rawArgs }; }
  }
  return typeof rawArgs === "object" ? rawArgs : {};
}

function getToolName(input) {
  if (!input || typeof input !== "object") return "";
  return String(input.tool_name || input.toolName || (input.toolCall && input.toolCall.name) || "");
}

function getArgs(input) {
  if (!input || typeof input !== "object") return {};
  return input.tool_input
    || (input.toolCall && input.toolCall.args)
    || parseArgs(input.toolArgs)
    || {};
}

function extractTargets(input) {
  if (!input || typeof input !== "object") return [];
  const toolName = getToolName(input);
  if (toolName && (READ_ONLY_TOOLS.test(toolName) || SHELL_TOOLS.test(toolName))) return [];

  const args = getArgs(input);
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

function isAllowedScratchOrTemp(resolved) {
  const norm = resolved.replace(/\\/g, "/").toLowerCase();
  const tmp = os.tmpdir().replace(/\\/g, "/").toLowerCase();
  if (tmp && (norm === tmp || norm.startsWith(tmp + "/"))) return true;
  if (norm.includes("/.gemini/antigravity/brain/") || norm.includes("/.gemini/antigravity/scratch/")) return true;
  return false;
}

function checkSinglePath(target, cwd, mode, factoryRoot) {
  const workRoot = path.join(factoryRoot, "work");
  const resolved = path.resolve(cwd || factoryRoot, String(target));
  const segments = resolved.split(path.sep);

  if (segments.includes(".git")) {
    return `${resolved} is inside a .git folder.`;
  }

  const relToWork = path.relative(workRoot, resolved);
  const insideWork = Boolean(relToWork) && !relToWork.startsWith("..") && !path.isAbsolute(relToWork);
  const workParts = insideWork ? relToWork.split(path.sep) : [];

  if (insideWork && workParts[0] === "_design-system") {
    return `${resolved} is inside the shared _design-system cache, which agents must treat as read-only.`;
  }

  if (mode === "workspace") {
    const relToFactory = path.relative(factoryRoot, resolved);
    const insideFactory = Boolean(relToFactory) && !relToFactory.startsWith("..") && !path.isAbsolute(relToFactory);
    if (insideFactory || isAllowedScratchOrTemp(resolved)) return null;
    return `${resolved} is outside ${factoryRoot}. Workspace hooks block writing to external repositories (such as nhsw-component-library) directly; apply patches manually after review.`;
  }

  if (!insideWork) {
    return `${resolved} is outside the work folder. These agents may only change files under ${workRoot}.`;
  }

  const fileName = workParts[workParts.length - 1] || "";

  if (mode === "accessibility-reviewer") {
    if (workParts.length >= 2 && !workParts.includes("build") && (fileName === "a11y-review.md" || /^axe-[a-z0-9_-]+\.json$/i.test(fileName))) {
      return null;
    }
    return `${relToWork} cannot be edited by the accessibility checker. Stay independent: only write a11y-review.md and axe-*.json in the story folder, never design, wireframe or code files.`;
  }

  if (mode === "clinical-reviewer") {
    if (workParts.length >= 2 && !workParts.includes("build") && fileName === "clinical-safety.md") {
      return null;
    }
    return `${relToWork} cannot be edited by the clinical hazard checker. Stay independent: only write clinical-safety.md in the story folder, never design, wireframe or code files.`;
  }

  const buildAt = workParts.indexOf("build", 1);
  const withinStory = buildAt > 0 ? workParts.slice(buildAt).join("/") : null;

  if ((mode === "developer" || mode === "tester") && !withinStory) {
    return `${relToWork} is outside the story's build/ folder. Design files are read-only during build and test; raise an open question or defect instead.`;
  }
  if (mode === "developer" && DEVELOPER_DENY.some((re) => re.test(withinStory))) {
    return `${withinStory} is test material. The component builder doesn't edit tests: list what needs changing in dev-notes.md for the component tester.`;
  }
  if (mode === "tester" && !TESTER_ALLOW.some((re) => re.test(withinStory))) {
    return `${withinStory || relToWork} is not test material. The component tester only edits specs/ and preview/testing/ in the copy, the baseline's specs/, build/qa/ and qa-report.md. Report a defect for the component builder instead.`;
  }
  return null;
}

function tokenizeShell(segment) {
  const tokens = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m;
  while ((m = re.exec(segment))) tokens.push(m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3]);
  return tokens;
}

function isNullSink(t) {
  if (!t) return true;
  const norm = t.trim().toLowerCase();
  return norm === "/dev/null" || norm === "nul" || norm === "$null" || norm.startsWith("&");
}

function checkShellCommand(command, initialCwd, mode, factoryRoot) {
  const raw = String(command || "").trim();
  if (!raw) return null;

  /* 1. Block inline script file-write bypasses (node -e "fs.writeFileSync(...)", python -c, [System.IO.File]::WriteAllText). */
  if (INLINE_WRITE_RE.test(raw) && (INLINE_EXEC_RE.test(raw) || /\[System\.IO\.File\]::/i.test(raw))) {
    if (mode !== "workspace") {
      return "Inline script file writes in shell commands are blocked so write boundaries stay enforced. Use the Write or Edit tool instead.";
    }
    if (/nhsw-component-library|_design-system|\.git[\\/]/i.test(raw)) {
      return "Inline script file writes targeting nhsw-component-library, _design-system or .git are blocked.";
    }
  }

  let curCwd = initialCwd || factoryRoot;
  const segments = raw.split(/&&|\|\||;|\r?\n/);

  for (const seg of segments) {
    const trimmed = seg.trim();
    if (!trimmed) continue;

    /* Check shell redirections (> or >>) outside quotes. */
    const unquoted = trimmed.replace(/"[^"]*"|'[^']*'/g, (q) => " ".repeat(q.length));
    const redirRe = /(?:^|[^0-9>&])(?:1|2)?>>?\s*(?![>&])(\S+)/g;
    let rm;
    while ((rm = redirRe.exec(unquoted))) {
      const start = rm.index + rm[0].lastIndexOf(rm[1]);
      const rawTarget = trimmed.slice(start).match(/^(?:"([^"]+)"|'([^']+)'|(\S+))/);
      const target = rawTarget ? (rawTarget[1] || rawTarget[2] || rawTarget[3]) : rm[1];
      if (!isNullSink(target)) {
        if (/^\$[A-Za-z_]/.test(target) && mode !== "workspace") {
          return `Shell redirection to variable "${target}" cannot be path-checked; use the Write tool instead.`;
        }
        const p = checkSinglePath(target, curCwd, mode, factoryRoot);
        if (p) return p;
      }
    }

    /* Check piped tee / Out-File / Set-Content / Add-Content across pipe stages. */
    for (const stage of trimmed.split("|")) {
      const tokens = tokenizeShell(stage.trim());
      if (!tokens.length) continue;
      const cmd = tokens[0].replace(/\\/g, "/").split("/").pop().toLowerCase();

      if (cmd === "cd" || cmd === "set-location" || cmd === "sl" || cmd === "pushd") {
        const dest = tokens.slice(1).find((t) => !t.startsWith("-"));
        if (dest) curCwd = path.resolve(curCwd, dest);
        continue;
      }

      /* PowerShell mutating cmdlets with named -Path / -LiteralPath / -FilePath / -Destination. */
      if (/^(set-content|add-content|out-file|clear-content|new-item|remove-item|sc|ac|ni|ri|del|erase)$/i.test(cmd)) {
        const targets = [];
        for (let i = 1; i < tokens.length; i++) {
          if (/^-(?:path|literalpath|filepath)$/i.test(tokens[i]) && tokens[i + 1]) {
            targets.push(tokens[++i]);
          } else if (/^-(?:value|encoding|force|itemtype|type|recurse|confirm|whatif|nonewline|passthru)$/i.test(tokens[i])) {
            if (/^-(?:value|encoding|itemtype|type)$/i.test(tokens[i])) i++;
          } else if (!tokens[i].startsWith("-")) {
            targets.push(tokens[i]);
          }
        }
        if (!targets.length && mode !== "workspace") {
          return `"${tokens[0]}" without an explicit path is blocked; use the Write or Edit tool instead.`;
        }
        for (const t of targets) {
          if (isNullSink(t)) continue;
          const p = checkSinglePath(t, curCwd, mode, factoryRoot);
          if (p) return p;
        }
      }

      if (/^(copy-item|move-item|cpi|mi|cp|mv)$/i.test(cmd)) {
        let dest = null;
        const nonFlags = [];
        for (let i = 1; i < tokens.length; i++) {
          if (/^-destination$/i.test(tokens[i]) && tokens[i + 1]) dest = tokens[++i];
          else if (/^-(?:path|literalpath)$/i.test(tokens[i]) && tokens[i + 1]) nonFlags.push(tokens[++i]);
          else if (!tokens[i].startsWith("-")) nonFlags.push(tokens[i]);
        }
        if (!dest && nonFlags.length >= 2) dest = nonFlags[nonFlags.length - 1];
        if (dest) {
          const p = checkSinglePath(dest, curCwd, mode, factoryRoot);
          if (p) return p;
        }
      }

      if (/^(rm|unlink|touch|truncate|tee)$/i.test(cmd)) {
        const targets = tokens.slice(1).filter((t) => !t.startsWith("-"));
        for (const t of targets) {
          if (isNullSink(t)) continue;
          const p = checkSinglePath(t, curCwd, mode, factoryRoot);
          if (p) return p;
        }
      }

      if ((cmd === "sed" || cmd === "sed.exe") && tokens.slice(1).some((t) => /^-i/.test(t) || t === "--in-place")) {
        const last = tokens[tokens.length - 1];
        if (last && !last.startsWith("-")) {
          const p = checkSinglePath(last, curCwd, mode, factoryRoot);
          if (p) return p;
        }
      }
    }
  }
  return null;
}

function checkWrite(input, mode = "any", factoryRoot = FACTORY_ROOT) {
  const cwd = (input && input.cwd) || factoryRoot;
  const toolName = getToolName(input);

  if (toolName && SHELL_TOOLS.test(toolName)) {
    const args = getArgs(input);
    const cmd = args.command || args.CommandLine || args.commandLine || args.script || "";
    return checkShellCommand(cmd, cwd, mode, factoryRoot);
  }

  const targets = extractTargets(input);
  if (!targets.length) return null;
  for (const target of targets) {
    const problem = checkSinglePath(target, cwd, mode, factoryRoot);
    if (problem) return problem;
  }
  return null;
}

function parseMode(argv) {
  if (argv.includes("--tester")) return "tester";
  if (argv.includes("--developer")) return "developer";
  if (argv.includes("--accessibility-reviewer")) return "accessibility-reviewer";
  if (argv.includes("--clinical-reviewer")) return "clinical-reviewer";
  if (argv.includes("--workspace")) return "workspace";
  return "any";
}

function detectHarness(input) {
  if (input && input.toolCall) return "antigravity";
  if (input && (input.toolName !== undefined || input.toolArgs !== undefined)) return "copilot";
  return "claude";
}

if (require.main === module) {
  const mode = parseMode(process.argv);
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

module.exports = { checkWrite, checkShellCommand, extractTargets, detectHarness, parseMode };
