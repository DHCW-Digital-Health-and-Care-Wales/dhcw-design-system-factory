/*
 * Bundles a story's wireframes into ONE self-contained HTML file that can be emailed or shared and
 * opened offline: every page and state, the design system's CSS and scripts, the wireframe kit,
 * any story-specific stand-in styles and scripts, and images, all inlined. A bar at the top picks
 * the page and state; links, buttons and forms that click through in the wireframes still do.
 *
 * Usage (from the factory root):
 *   node .claude/skills/share-prototype/scripts/bundle.js work/<area>/<name> [--out <file>] [--title "<title>"] [--ds <folder>] [--tag <release tag>]
 *
 *   work/<area>/<name>   a story or feature folder with a wireframes/ folder (design-system/auto-complete,
 *                     wis/user-management, or wis/user-management/stories/look-up-users). Pages and their order come from wireframes/index.html.
 *   --out             defaults to work/<area>/<name>/share/<story-id>-wireframes.html
 *   --ds, --tag       as for the wireframe kit: the design system clone whose preview/dist files are
 *                     inlined, and the release tag the pages reference. Defaults: ../nhsw-component-library
 *                     and DS_TAG in context/dhcw-design-system.md.
 *
 * How it works: each page is stored once, with its stylesheets, scripts and images replaced by
 * references to a shared asset table, so the design system CSS is only included once. When a page
 * is shown, it is rebuilt with its assets inlined and loaded into an iframe (srcdoc). A small shim
 * turns navigation to another wireframe file into a switch of page in the bar.
 * Check the result with check.js in this folder.
 */
const fs = require("fs");
const path = require("path");
const { FACTORY_ROOT, readDsTag, findDesignSystem } = require("../../../lib/design-system");

const args = process.argv.slice(2);
const option = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const target = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
if (!target) {
  console.error('Usage: node .claude/skills/share-prototype/scripts/bundle.js work/<area>/<name> [--out <file>] [--title "<title>"] [--ds <folder>] [--tag <tag>]');
  process.exit(2);
}

const storyDir = path.resolve(target);
const wfDir = path.join(storyDir, "wireframes");
if (!fs.existsSync(path.join(wfDir, "index.html"))) {
  console.error(`No wireframes/index.html in ${storyDir}. Build the wireframes first (wireframes skill).`);
  process.exit(2);
}
const storyId = path.relative(path.join(FACTORY_ROOT, "work"), storyDir).split(path.sep).filter((p) => p !== "stories").pop() || path.basename(storyDir);
const tag = option("--tag") || readDsTag(FACTORY_ROOT);
if (!tag) {
  console.error("Couldn't find DS_TAG in context/dhcw-design-system.md. Pass --tag.");
  process.exit(2);
}
const DS = findDesignSystem({
  explicit: option("--ds"),
  factoryRoot: FACTORY_ROOT,
  tag,
  required: ["preview/dist/nhsw.css"],
});
const CDN = `https://cdn.jsdelivr.net/gh/DHCW-Digital-Health-and-Care-Wales/dhcw-design-system@${tag}/`;
const out = path.resolve(option("--out") || path.join(storyDir, "share", `${storyId}-wireframes.html`));

/* ---------- assets ---------- */

const assets = {};          // key -> { kind: "css" | "js" | "uri", content }
const missing = new Set();
const MIME = { ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".ico": "image/x-icon" };

/* Navigation inside a srcdoc iframe can't load another file, so hand it to the bar instead. */
const navRewrite = (text) => text
  .replace(/window\.location\.href\s*=\s*([^;]+);/g, "window.wfNavigate($1);")
  .replace(/\blocation\.search\b/g, "(window.wfSearch || location.search)");

function assetKey(ref) {
  let file = null;
  if (ref.startsWith(CDN)) file = path.join(DS, ref.slice(CDN.length).split(/[?#]/)[0]);
  else if (!/^[a-z][a-z0-9+.-]*:|^\/\/|^#/i.test(ref)) file = path.join(wfDir, ref.split(/[?#]/)[0]);
  if (!file) return null;
  const key = path.relative(FACTORY_ROOT, file).split(path.sep).join("/").replace(/^\.\.\//, "");
  if (assets[key]) return key;
  if (!fs.existsSync(file)) { missing.add(ref); return null; }
  const ext = path.extname(file).toLowerCase();
  if (ext === ".css") assets[key] = { kind: "css", content: fs.readFileSync(file, "utf8").replace(/\/\*# sourceMappingURL=.*?\*\//g, "") };
  else if (ext === ".js") assets[key] = { kind: "js", content: navRewrite(fs.readFileSync(file, "utf8")).replace(/\/\/# sourceMappingURL=.*$/gm, "") };
  else assets[key] = { kind: "uri", content: `data:${MIME[ext] || "application/octet-stream"};base64,` + fs.readFileSync(file).toString("base64") };
  return key;
}

/* ---------- pages and their order ---------- */

const indexHtml = fs.readFileSync(path.join(wfDir, "index.html"), "utf8");
const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const groups = [];
const listed = new Set();
for (const row of indexHtml.matchAll(/<tr class="nhsw-table__row">\s*<th scope="row"[^>]*>([\s\S]*?)<\/th>([\s\S]*?)<\/tr>/g)) {
  const cells = [...row[2].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1]);
  const states = [];
  for (const cell of cells) {
    for (const a of cell.matchAll(/<a[^>]*href="([^"#?]+\.html)"[^>]*>([\s\S]*?)<\/a>/g)) {
      if (fs.existsSync(path.join(wfDir, a[1])) && !listed.has(a[1])) { states.push({ file: a[1], label: strip(a[2]) }); listed.add(a[1]); }
    }
  }
  if (states.length) groups.push({ page: strip(row[1]), purpose: strip(cells[0] || ""), states });
}
const others = fs.readdirSync(wfDir).filter((f) => f.endsWith(".html") && f !== "index.html" && !listed.has(f)).sort();
if (others.length) groups.push({ page: "Other pages", purpose: "", states: others.map((f) => ({ file: f, label: f.replace(/\.html$/, "") })) });
if (!groups.length) { console.error("No pages found in wireframes/."); process.exit(1); }

const heading = (indexHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1];
const lede = (indexHtml.match(/<p class="nhsw-lede-text">([\s\S]*?)<\/p>/) || [])[1];
const title = option("--title") || (heading ? strip(heading) : `${storyId} wireframes`);

const pages = {};
for (const g of groups) for (const s of g.states) {
  let html = fs.readFileSync(path.join(wfDir, s.file), "utf8");
  html = html.replace(/<link\b([^>]*?)\bhref="([^"]+)"([^>]*)>/g, (m, a, ref, b) => {
    if (!/rel="stylesheet"/.test(a + b)) return m;
    const key = assetKey(ref);
    return key ? `<link rel="stylesheet" href="wfasset:${key}">` : m;
  });
  html = html.replace(/<script\b([^>]*?)\bsrc="([^"]+)"([^>]*)><\/script>/g, (m, a, ref, b) => {
    const key = assetKey(ref);
    return key ? `<script src="wfasset:${key}"></script>` : m;
  });
  html = html.replace(/\b(src|data-src|poster)="([^"]+)"/g, (m, attr, ref) => {
    if (ref.startsWith("wfasset:")) return m;
    const key = assetKey(ref);
    return key ? `${attr}="wfasset:${key}"` : m;
  });
  html = html.replace(/(<script\b(?![^>]*\bsrc=)[^>]*>)([\s\S]*?)(<\/script>)/g, (m, open, body, close) => open + navRewrite(body) + close);
  pages[s.file] = html;
}

const leftovers = new Set();
for (const html of Object.values(pages)) {
  for (const m of html.matchAll(/<(?:link|script|img)\b[^>]*\b(?:href|src)="((?:https?:)?\/\/[^"]+)"/g)) leftovers.add(m[1]);
}

/* ---------- the shim each page gets, and the bundle page ---------- */

const SHIM = `<script>(function(){
  window.wfSearch = window.wfSearch || '';
  window.wfNavigate = function (url) { try { parent.postMessage({ wf: 'go', url: String(url) }, '*'); } catch (e) {} };
  function wireframeFile(href) { return href && !/^[a-z][a-z0-9+.-]*:|^\\/\\/|^#/i.test(href) && /\\.html(?:[?#]|$)/.test(href); }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (a && wireframeFile(a.getAttribute('href'))) { e.preventDefault(); window.wfNavigate(a.getAttribute('href')); }
  });
  document.addEventListener('submit', function (e) {
    if (e.defaultPrevented) return;
    e.preventDefault();
    var f = e.target, to = f.getAttribute('data-wf-submit') || f.getAttribute('action');
    if (wireframeFile(to)) window.wfNavigate(to);
  });
}());</script>`;

const json = (v) => JSON.stringify(v).replace(/</g, "\\u003c");

const bundle = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title.replace(/</g, "&lt;")}</title>
  <style>
    html, body { margin: 0; height: 100%; }
    body { display: flex; flex-direction: column; font-family: Roboto, Arial, sans-serif; background: #f0f4f5; color: #212b32; }
    .wfb-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 8px 16px; background: #1b365d; color: #ffffff; }
    .wfb-title { margin: 0; font-size: 1rem; font-weight: 700; }
    .wfb-meta { font-size: 0.875rem; opacity: 0.9; }
    .wfb-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-left: auto; }
    .wfb-bar label { font-size: 0.875rem; }
    .wfb-bar select, .wfb-bar button { font: inherit; font-size: 0.9375rem; min-height: 36px; border: 2px solid #ffffff; border-radius: 0; }
    .wfb-bar select { max-width: 70vw; padding: 4px 8px; color: #212b32; background: #ffffff; }
    .wfb-bar button { padding: 4px 12px; color: #ffffff; background: transparent; cursor: pointer; }
    .wfb-bar select:focus, .wfb-bar button:focus { outline: 3px solid #ffeb3b; outline-offset: 0; }
    .wfb-ai { padding: 2px 8px; font-size: 0.875rem; font-weight: 700; color: #212b32; background: #ffeb3b; }
    .wfb-purpose { flex-basis: 100%; margin: 0; font-size: 0.875rem; }
    .wfb-purpose:empty { display: none; }
    iframe { flex: 1 1 auto; width: 100%; border: 0; background: #ffffff; }
  </style>
</head>
<body>
  <div class="wfb-bar" role="region" aria-label="Prototype pages">
    <p class="wfb-title">${title.replace(/</g, "&lt;")}</p>
    <span class="wfb-ai">AI-generated draft</span>
    <span class="wfb-meta">${storyId} · design system ${tag} · wireframes made by AI agents for people to review, not final designs</span>
    <div class="wfb-controls">
      <button type="button" id="wfb-prev" aria-label="Previous page or state">&larr;</button>
      <label for="wfb-page">Page and state</label>
      <select id="wfb-page"></select>
      <button type="button" id="wfb-next" aria-label="Next page or state">&rarr;</button>
    </div>
    <p class="wfb-purpose" id="wfb-purpose"></p>
  </div>
  <iframe id="wfb-frame" title="Wireframe"></iframe>
  <script type="application/json" id="wfb-groups">${json(groups)}</script>
  <script type="application/json" id="wfb-pages">${json(pages)}</script>
  <script type="application/json" id="wfb-assets">${json(assets)}</script>
  <script type="application/json" id="wfb-shim">${json(SHIM)}</script>
  <script>
  (function () {
    var groups = JSON.parse(document.getElementById('wfb-groups').textContent);
    var pages = JSON.parse(document.getElementById('wfb-pages').textContent);
    var assets = JSON.parse(document.getElementById('wfb-assets').textContent);
    var shim = JSON.parse(document.getElementById('wfb-shim').textContent);
    var select = document.getElementById('wfb-page'), frame = document.getElementById('wfb-frame');
    var purpose = document.getElementById('wfb-purpose'), order = [], groupOf = {};
    groups.forEach(function (g) {
      var og = document.createElement('optgroup'); og.label = g.page;
      g.states.forEach(function (s) {
        var o = document.createElement('option'); o.value = s.file; o.textContent = g.page + ': ' + s.label;
        og.appendChild(o); order.push(s.file); groupOf[s.file] = g;
      });
      select.appendChild(og);
    });
    function scriptSafe(s) { return s.replace(/<\\/script/gi, '<\\\\/script'); }
    function build(file, search) {
      var html = pages[file];
      html = html.replace(/<link rel="stylesheet" href="wfasset:([^"]+)">/g, function (m, k) { return assets[k] ? '<style>' + assets[k].content + '</style>' : m; });
      html = html.replace(/<script src="wfasset:([^"]+)"><\\/script>/g, function (m, k) { return assets[k] ? '<script>' + scriptSafe(assets[k].content) + '<\\/script>' : m; });
      html = html.replace(/wfasset:([^"')\\s]+)/g, function (m, k) { return assets[k] ? assets[k].content : m; });
      var head = '<script>window.wfSearch=' + JSON.stringify(search || '') + ';<\\/script>' + shim;
      return /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, function (h) { return h + head; }) : head + html;
    }
    function show(file, search, fromHash) {
      if (!pages[file]) return;
      select.value = file;
      var g = groupOf[file]; purpose.textContent = g && g.purpose ? g.page + ': ' + g.purpose : '';
      frame.srcdoc = build(file, search);
      document.title = select.options[select.selectedIndex].textContent + ' – ' + ${json(title)};
      if (!fromHash) { try { history.replaceState(null, '', '#' + file + (search || '')); } catch (e) { location.hash = file; } }
    }
    function step(d) { var i = order.indexOf(select.value) + d; if (i >= 0 && i < order.length) show(order[i]); }
    select.addEventListener('change', function () { show(select.value); });
    document.getElementById('wfb-prev').addEventListener('click', function () { step(-1); });
    document.getElementById('wfb-next').addEventListener('click', function () { step(1); });
    window.addEventListener('message', function (e) {
      if (!e.data || e.data.wf !== 'go') return;
      var url = String(e.data.url), hash = url.indexOf('#'); if (hash >= 0) url = url.slice(0, hash);
      var q = url.indexOf('?'), search = q >= 0 ? url.slice(q) : '', file = (q >= 0 ? url.slice(0, q) : url).split('/').pop();
      if (pages[file]) show(file, search);
      else if (file === 'index.html') select.focus();   /* the index isn't bundled: the bar's picker replaces it */
    });
    var start = decodeURIComponent(location.hash.slice(1)), sq = start.indexOf('?');
    var startFile = sq >= 0 ? start.slice(0, sq) : start;
    show(pages[startFile] ? startFile : order[0], sq >= 0 ? start.slice(sq) : '', true);
  }());
  </script>
</body>
</html>
`;

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, bundle, "utf8");
const count = Object.keys(pages).length;
console.log(`written ${path.relative(FACTORY_ROOT, out)}: ${count} pages and states, ${Object.keys(assets).length} assets, ${Math.round(bundle.length / 1024)} KB`);
if (lede) console.log("from index:", strip(lede).slice(0, 120));
if (missing.size) console.log("MISSING (left as references, so they won't load offline):\n  " + [...missing].join("\n  "));
if (leftovers.size) console.log("EXTERNAL references left in pages (need the internet):\n  " + [...leftovers].join("\n  "));
if (missing.size || leftovers.size) process.exitCode = 1;
