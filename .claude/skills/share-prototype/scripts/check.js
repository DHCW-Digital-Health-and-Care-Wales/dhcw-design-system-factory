/*
 * Checks a shared prototype file works on its own, offline, before anyone sends it.
 *
 * Usage (from the factory root):
 *   node .claude/skills/share-prototype/scripts/check.js work/<area>/<name>/share/<file>.html [--ds <folder>] [--shots <folder>]
 *
 * Every request that isn't the file itself is blocked, so anything that still needs the internet
 * shows up. At 375px and 1280px it checks: no requests left the file, no script errors, the design
 * system styles loaded (h1 at least 32px), one h1, and no sideways scrolling. For a wireframe bundle
 * (bundle.js) it does that for every page and state in it, and checks that a click-through link
 * changes page. It saves a screenshot of the first page at each width (default: a shots folder next
 * to the file). Playwright comes from the design system clone, as for the wireframe kit. Set
 * WF_CHROME to a Chrome or Chromium executable to use that browser instead of Playwright's.
 */
const fs = require("fs");
const path = require("path");
const { FACTORY_ROOT, findDesignSystem, toFileUrl } = require("../../../lib/design-system");

const args = process.argv.slice(2);
const option = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const fileArg = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
if (!fileArg) { console.error("Usage: node .claude/skills/share-prototype/scripts/check.js <file.html> [--ds <folder>] [--shots <folder>]"); process.exit(2); }
const FILE = path.resolve(fileArg);
const DS = findDesignSystem({
  explicit: option("--ds"),
  factoryRoot: FACTORY_ROOT,
  required: ["node_modules/playwright"],
});
const SHOTS = path.resolve(option("--shots") || path.join(path.dirname(FILE), "shots"));

let chromium;
try { ({ chromium } = require(path.join(DS, "node_modules", "playwright"))); }
catch { try { ({ chromium } = require("playwright")); } catch { console.error(`Playwright isn't installed in ${DS}. Run "npm ci" there.`); process.exit(2); } }

let failures = 0;
const fail = (m) => { failures++; console.log("  FAIL:", m); };

async function checkDoc(frameOrPage, label, width) {
  const r = await frameOrPage.evaluate(() => {
    const h1s = document.querySelectorAll("h1");
    return { h1s: h1s.length, size: h1s[0] ? parseFloat(getComputedStyle(h1s[0]).fontSize) : 0, sideways: document.documentElement.scrollWidth > window.innerWidth + 1 };
  });
  if (r.h1s !== 1) fail(`${label} @ ${width}px has ${r.h1s} h1 headings`);
  if (r.h1s && r.size < 32) fail(`${label} @ ${width}px: design system styles did not load (h1 is ${r.size}px)`);
  if (r.sideways) fail(`${label} @ ${width}px scrolls sideways`);
}

(async () => {
  const browser = await chromium.launch(process.env.WF_CHROME ? { executablePath: process.env.WF_CHROME } : {});
  fs.mkdirSync(SHOTS, { recursive: true });
  const kb = Math.round(fs.statSync(FILE).size / 1024);
  console.log(`${path.basename(FILE)} (${kb} KB)`);
  for (const width of [375, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const external = [];
    await context.route("**", (route) => {
      const url = route.request().url();
      if (url.startsWith("file:") || url.startsWith("data:") || url.startsWith("about:")) return route.continue();
      external.push(url); route.abort();
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error" && !/net::ERR_FAILED|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await page.goto(toFileUrl(FILE));
    await page.waitForTimeout(1000);
    const isBundle = await page.locator("#wfb-pages").count();
    if (isBundle) {
      const files = await page.$$eval("#wfb-page option", (os) => os.map((o) => o.value));
      console.log(`  ${width}px: wireframe bundle with ${files.length} pages and states`);
      for (const f of files) {
        await page.selectOption("#wfb-page", f);
        await page.waitForTimeout(500);
        const frame = page.frames().find((fr) => fr !== page.mainFrame());
        if (!frame) { fail(`${f}: no frame`); continue; }
        await checkDoc(frame, f, width);
      }
      if (width === 1280) {
        await page.selectOption("#wfb-page", files[0]);
        await page.waitForTimeout(500);
        const frame = page.frames().find((fr) => fr !== page.mainFrame());
        const link = await frame.$$eval("a[href$='.html'], a[href*='.html?']", (as, current) => as.map((a) => a.getAttribute("href")).filter((h) => !/^https?:/.test(h) && h.split(/[?#]/)[0] !== current && h.split(/[?#]/)[0] !== "index.html")[0], files[0]);
        if (link) {
          await frame.click(`a[href="${link}"]`);
          await page.waitForTimeout(600);
          const now = await page.$eval("#wfb-page", (s) => s.value);
          if (now !== link.split(/[?#]/)[0]) fail(`clicking ${link} on ${files[0]} did not switch page (still ${now})`);
          else console.log(`  click-through ${files[0]} -> ${now}: ok`);
        }
        await page.selectOption("#wfb-page", files[0]);
        await page.waitForTimeout(500);
      }
    } else {
      await checkDoc(page, path.basename(FILE), width);
    }
    if (errors.length) fail(`${width}px script errors: ${[...new Set(errors)].join("; ")}`);
    if (external.length) fail(`${width}px requested ${external.length} things from outside the file: ${[...new Set(external)].slice(0, 5).join(", ")}`);
    await page.screenshot({ path: path.join(SHOTS, `${path.basename(FILE, ".html")}-${width}.png`), fullPage: !isBundle });
    await context.close();
  }
  await browser.close();
  console.log(failures ? `\n${failures} failures` : "\nAll checks passed: the file works on its own, offline");
  console.log("screenshots:", SHOTS);
  process.exit(failures ? 1 : 0);
})();
