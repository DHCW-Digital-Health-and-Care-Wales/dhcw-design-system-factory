/*
 * Screenshots the same docs-site pages in two copies of the design system, so a change to an
 * existing component can be shown as a before and an after.
 *
 *   node .claude/skills/build-in-design-system/scripts/before-after.js <story-id> --paths /components/button.html,/examples/x.html
 *        [--selector "#panel-examples"] [--widths 320,375,1280] [--out <folder>]
 *        [--before <folder>] [--after <folder>]
 *
 *   <story-id> is a work folder under work/, <area>/<name>: design-system/auto-complete, or
 *   wis/user-management/stories/look-up-users for a story split from a feature.
 * By default "before" is work/<area>/<name>/build/baseline and "after" is
 * work/<area>/<name>/build/design-system. Each copy's preview site is built and served on its own
 * port, so both need their packages installed. Files are written as
 * <out>/<page>-<width>-before.png and <out>/<page>-<width>-after.png.
 */
const fs = require("fs");
const path = require("path");
const http = require("http");
const { spawn } = require("child_process");

const FACTORY_ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const args = process.argv.slice(2);
const storyId = args[0] && !args[0].startsWith("--") ? args[0] : null;
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

const pages = (option("--paths") || "").split(",").map((p) => p.trim()).filter(Boolean);
if ((!storyId && !(option("--before") && option("--after") && option("--out"))) || !pages.length) {
  console.error("Usage: node .claude/skills/build-in-design-system/scripts/before-after.js <story-id> --paths /components/x.html[,/other.html] [--selector <css>] [--widths 320,375,1280] [--out <folder>] [--before <folder>] [--after <folder>]");
  process.exit(2);
}

if (storyId && (!/^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)?(\/stories\/[A-Za-z0-9._-]+)?$/.test(storyId) || storyId.split("/").some((s) => /^\.+$/.test(s)))) {
  console.error(`Not a story folder: ${storyId}. Use <area>/<name>, such as design-system/auto-complete, or wis/user-management/stories/look-up-users for a story split from a feature.`);
  process.exit(2);
}
const buildDir = storyId ? path.join(FACTORY_ROOT, "work", ...storyId.split("/"), "build") : null;
const before = path.resolve(option("--before") || path.join(buildDir, "baseline"));
const after = path.resolve(option("--after") || path.join(buildDir, "design-system"));
const out = path.resolve(option("--out") || path.join(buildDir, "screenshots"));
const widths = (option("--widths") || "320,375,1280").split(",").map(Number);
const selector = option("--selector");

for (const [label, dir] of [["before", before], ["after", after]]) {
  if (!fs.existsSync(path.join(dir, "scripts", "serve-preview-site.js"))) {
    console.error(`No design system copy for "${label}" at ${dir}. For the baseline, run setup-workspace.js with --baseline.`);
    process.exit(2);
  }
  if (!fs.existsSync(path.join(dir, "node_modules"))) {
    console.error(`${dir} has no node_modules. Run npm ci there first.`);
    process.exit(2);
  }
}

let chromium;
try { ({ chromium } = require(path.join(after, "node_modules", "playwright"))); }
catch (e) {
  console.error("Playwright isn't installed in the working copy. Run npm ci there, then npx playwright install chromium.");
  process.exit(2);
}

const servers = [];
const slug = (p) => p.replace(/^\/+/, "").replace(/\.html$/, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";

function ping(port) {
  return new Promise((resolve) => {
    const req = http.get({ host: "localhost", port, path: "/", timeout: 1500 }, (res) => { res.resume(); resolve(true); });
    req.on("error", () => resolve(false));
    req.on("timeout", () => { req.destroy(); resolve(false); });
  });
}

function freePort(start) {
  return new Promise((resolve) => {
    const probe = (port) => {
      const s = http.createServer();
      s.once("error", () => probe(port + 1));
      s.listen(port, () => s.close(() => resolve(port)));
    };
    probe(start);
  });
}

async function serve(dir, port) {
  const child = spawn(process.execPath, ["scripts/serve-preview-site.js", String(port)], { cwd: dir, stdio: "ignore" });
  servers.push(child);
  for (let i = 0; i < 240; i++) {
    if (await ping(port)) return;
    if (child.exitCode !== null) throw new Error(`The preview server in ${dir} stopped. Run "npm run build:preview" there to see why.`);
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`The preview server in ${dir} didn't start within 4 minutes.`);
}

async function shoot(browser, port, label) {
  for (const width of widths) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    for (const p of pages) {
      const response = await page.goto(`http://localhost:${port}${p}`, { waitUntil: "load" });
      if (!response || !response.ok()) { console.error(`${label}: ${p} returned ${response ? response.status() : "no response"}`); continue; }
      const file = path.join(out, `${slug(p)}-${width}-${label}.png`);
      if (selector) {
        const target = page.locator(selector).first();
        if (await target.count()) await target.screenshot({ path: file });
        else { console.error(`${label}: "${selector}" not found on ${p}; saved the whole page instead`); await page.screenshot({ path: file, fullPage: true }); }
      } else {
        await page.screenshot({ path: file, fullPage: true });
      }
      console.log(file);
    }
    await context.close();
  }
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const beforePort = await freePort(4174);
  const afterPort = await freePort(beforePort + 1);
  let code = 0;
  try {
    await Promise.all([serve(before, beforePort), serve(after, afterPort)]);
    const browser = await chromium.launch();
    await shoot(browser, beforePort, "before");
    await shoot(browser, afterPort, "after");
    await browser.close();
  } catch (e) {
    console.error(e.message);
    code = 1;
  } finally {
    for (const s of servers) s.kill();
  }
  process.exit(code);
})();
