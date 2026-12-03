/*
 * WORKED EXAMPLE, not run from here. The autocomplete story's component showcase
 * (work/auto-complete/share/build-share.js, 3 December 2026). Copy it to work/<area>/<name>/share/build-share.js
 * and adapt it, as the share-prototype skill describes. Paths assume it lives in work/<area>/<name>/share/.
 */
/*
 * Builds one self-contained HTML file to send to people: autocomplete-prototype.html.
 * Everything is inlined: the design system's CSS (v1.4.0 preview build from the local clone),
 * the logo, the wireframe stand-in styles and script, and the example data. No network needed.
 *
 * Run from the factory root, after building the wireframes:
 *   node work/auto-complete/share/build-share.js
 */
const fs = require("fs");
const path = require("path");
const FACTORY = path.resolve(__dirname, "..", "..", "..");
const DS = path.resolve(FACTORY, "..", "nhsw-component-library");
const WF = path.resolve(__dirname, "..", "wireframes");
const { configure } = require(path.join(DS, "src", "nunjucks.config.js"));
const env = configure();
const macro = (folder, name, params) => env.renderString(`{% from "${folder}/macro.njk" import ${name} %}{{ ${name}(params) }}`, { params });
const read = (p) => fs.readFileSync(p, "utf8");

const css = read(path.join(DS, "preview", "dist", "nhsw.css")).replace(/\/\*# sourceMappingURL=.*?\*\//g, "");
const behaviours = read(path.join(DS, "preview", "dist", "nhsw-behaviours.min.js"));
const logo = "data:image/svg+xml;base64," + Buffer.from(read(path.join(DS, "preview", "assets", "nhsw-logo.svg"))).toString("base64");
const acCss = read(path.join(WF, "wf-autocomplete.css")).replace(/\.wf-announce[^}]*}/, "");
let acJs = read(path.join(WF, "wf-autocomplete.js"));
const data = read(path.join(WF, "wf-autocomplete-data.js"));

/* On a single page, Continue shows what the service would receive instead of navigating. */
acJs = acJs.replace(
  /if \(v && v\.value\) window\.location\.href = [^;]+;\s*else window\.location\.href = [^;]+;/,
  "var out = form.querySelector('[data-proto-result]'); if (out) out.textContent = v && v.value ? 'The service would receive: ' + v.value : 'No match selected: the service would show the error state (see the gallery below).';"
);
if (!acJs.includes("data-proto-result")) throw new Error("submit handler not replaced");

const STRINGS = {
  "no-results-text": "No results found", "loading-text": "Searching",
  "failed-text": "The search is not working at the moment.", "retry-text": "Try again",
  "results-one-text": "1 result is available.", "results-many-text": "{count} results are available.",
  "selected-text": "{name} selected.",
};
const INSTRUCTIONS = "When results are available, use the up and down arrows to review them and Enter to select. On a touch device, explore by touch or swipe.";
const CLEAR_ICON = `<svg aria-hidden="true" focusable="false" viewBox="0 0 16 16"><path d="M2 2 14 14M14 2 2 14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" fill="none"/></svg>`;

/* The proposed nhswAutocomplete markup (ui-spec.md 3.3). */
function autocomplete({ id, label, labelClasses, hint, error, value, server, data, clearLabel, start = {} }) {
  const hintId = id + "-hint", errorId = id + "-error";
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");
  const attrs = Object.entries(STRINGS).map(([k, v]) => `data-${k}="${v}"`).join(" ");
  const st = [
    start.query ? `data-wf-start-query="${start.query}"` : "",
    start.highlight !== undefined ? `data-wf-start-highlight="${start.highlight}"` : "",
    start.chosen ? `data-wf-start-chosen="${start.chosen}"` : "",
    start.loading ? "data-wf-start-loading" : "",
    start.fail ? "data-wf-fail" : "",
  ].filter(Boolean).join(" ");
  let h = `<div class="nhsw-form-group nhsw-autocomplete${error ? " nhsw-form-group--error" : ""}" data-module="nhsw-autocomplete" data-min-length="3"${server ? ' data-source-url="/api/schools"' : ""} data-clear-label="${clearLabel}" data-wf-data="${data}" ${attrs} ${st}>
  ${macro("label", "nhswLabel", { text: label, for: id, classes: labelClasses })}`;
  if (hint) h += `\n  ${macro("hint", "nhswHint", { text: hint, id: hintId })}`;
  if (error) h += `\n  ${macro("error-message", "nhswErrorMessage", { text: error, id: errorId })}`;
  h += `
  <div class="nhsw-autocomplete__wrapper wf-ac-wrapper">
    <input class="nhsw-input nhsw-autocomplete__input${error ? " nhsw-is-invalid" : ""}" id="${id}" name="${id}" type="text" autocomplete="off" spellcheck="false"${value ? ` value="${value}"` : ""}${describedBy ? ` aria-describedby="${describedBy}"` : ""}${error ? ' aria-invalid="true"' : ""}>
    <button type="button" class="nhsw-autocomplete__clear wf-ac-clear" aria-label="${clearLabel}" hidden>${CLEAR_ICON}</button>
    <ul class="nhsw-autocomplete__listbox wf-ac-listbox" id="${id}-listbox" role="listbox" aria-label="${label}" hidden></ul>
    <div class="nhsw-autocomplete__status wf-ac-status" hidden></div>
  </div>
  <input type="hidden" class="nhsw-autocomplete__value" name="${id}-value" value="" disabled>
  <span class="nhsw-autocomplete__instructions nhsw-visually-hidden" id="${id}-instructions">${INSTRUCTIONS}</span>
  <div class="nhsw-autocomplete__live nhsw-visually-hidden" aria-live="polite" aria-atomic="true"></div>
</div>`;
  return h;
}

const SCHOOL = { label: "Search for a school", hint: "Enter at least 3 letters of the school's name, then select it from the list.", server: true, data: "schools", clearLabel: "Clear school" };
const button = macro("button", "nhswButton", { text: "Continue", classes: "nhsw-button--primary", type: "submit" });
const announce = `<p class="proto-announce">Last screen reader announcement: <strong data-wf-announce-echo>none yet</strong></p>`;

const GALLERY = [
  ["Results", "3 characters typed. Whole-word matching: &ldquo;Mar&rdquo; finds St Mary's and Maryport, not Rosemary Lane. The second row is highlighted by the keyboard.", { query: "Mar", highlight: 1 }],
  ["Many results", "No more than 5 options are visible; the rest scroll. Rows alternate white and grey.", { query: "Ysgol" }],
  ["Items with the same name", "The address on the second line tells the two St Mary's apart.", { query: "Mary's" }],
  ["No results", "The address isn't searched, so &ldquo;Abergele&rdquo; finds nothing.", { query: "Abergele" }],
  ["Too short", "Fewer than 3 characters: no list.", { query: "Ma" }],
  ["Searching", "The service's search hasn't replied after half a second.", { query: "Glan", loading: true }],
  ["Search failed", "Never shown as &ldquo;No results found&rdquo;.", { query: "Glan", fail: true }],
  ["Chosen", "The chosen name fills the field, with the clear control. Editing the text clears the choice at once.", { chosen: "ysgol-glan-rhyd" }],
];

const card = (i, [title, desc, start]) => `
      <div class="proto-card">
        <h3 class="nhsw-h4">${title}</h3>
        <p class="nhsw-body-s">${desc}</p>
        ${autocomplete({ ...SCHOOL, id: "state-" + i, start })}
      </div>`;

const errorCard = `
      <div class="proto-card">
        <h3 class="nhsw-h4">Error</h3>
        <p class="nhsw-body-s">Submitted with text typed but no match selected. The typed text is kept.</p>
        ${autocomplete({ ...SCHOOL, id: "state-error", error: "Select a school from the list", value: "Ysgol Glan" })}
      </div>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Autocomplete prototype – DHCW design system</title>
  <style>
${css}
  </style>
  <style>
/* Prototype stand-in for the proposed nhsw-autocomplete styles (ui-spec.md 3.5 and 3.6). Not design system code. */
${acCss}
/* Page layout for this prototype only */
.proto-announce { margin: 16px 0 0; padding: 8px 12px; border: 2px dashed #4c6272; background: #ffffff; font-size: 1rem; }
.proto-result { margin: 16px 0 0; font-weight: 700; }
.proto-result:empty { display: none; }
.proto-gallery { display: grid; gap: 24px; grid-template-columns: 1fr; margin-bottom: 40px; }
@media (min-width: 61.875em) { .proto-gallery { grid-template-columns: 1fr 1fr; } }
.proto-card { background: #ffffff; border: 1px solid #d8dde0; padding: 16px 16px 8px; min-width: 0; }
.proto-gallery .wf-ac-listbox, .proto-gallery .wf-ac-status { position: static; }
.proto-section { margin-bottom: 48px; }
  </style>
</head>
<body>
  ${macro("skip-link", "nhswSkipLink", {})}
  ${macro("header", "nhswHeader", { serviceName: "Autocomplete prototype", serviceUrl: "#", search: false, logoSrc: logo })}
  <main class="nhsw-main-wrapper" id="maincontent">
    <div class="nhsw-width-container">
      <h1 class="nhsw-h1">Autocomplete: prototype</h1>
      <p class="nhsw-lede-text">A proposed DHCW design system component for choosing one item from a long list by typing part of its name. This is a clickable prototype, not production code. The school search is simulated and all data is fictional.</p>
      <div class="nhsw-inset-text">
        <p class="nhsw-body"><strong>Still being decided:</strong> the highlighted row is shown by a yellow background only. The accessibility review found that too faint against the white and grey rows, and invisible in Windows high contrast mode. A dark border or bar is likely to be added.</p>
      </div>

      <div class="proto-section">
        <h2 class="nhsw-h2">Try it: search from a service</h2>
        <p class="nhsw-body">Type at least 3 letters, for example &ldquo;Mar&rdquo;, &ldquo;Mary's&rdquo;, &ldquo;Ysgol&rdquo; or &ldquo;Abergele&rdquo;. Use the up and down arrows, Enter to choose, Escape to close, and the &times; to clear. Hovering a row also highlights it.</p>
        <div class="nhsw-grid-row"><div class="nhsw-grid-column-two-thirds">
          <form novalidate>
            <h3 class="nhsw-h3">Where is this school session taking place?</h3>
            ${autocomplete({ ...SCHOOL, id: "school" })}
            ${button}
            <p class="proto-result" data-proto-result></p>
          </form>
          ${announce}
        </div></div>
      </div>

      <div class="proto-section">
        <h2 class="nhsw-h2">Try it: a fixed list in the page</h2>
        <p class="nhsw-body">Matching ignores capitals. The best matches come first. Try &ldquo;mar&rdquo; or &ldquo;Medical&rdquo;.</p>
        <div class="nhsw-grid-row"><div class="nhsw-grid-column-two-thirds">
          <form novalidate>
            ${autocomplete({ id: "gp-surgery", label: "What is the name of your GP surgery?", labelClasses: "nhsw-label--l", hint: "Enter at least 3 letters, then select your surgery from the list.", server: false, data: "surgeries", clearLabel: "Clear GP surgery" })}
            ${button}
            <p class="proto-result" data-proto-result></p>
          </form>
        </div></div>
      </div>

      <h2 class="nhsw-h2">States</h2>
      <p class="nhsw-body">Each example starts in one state. You can type into any of them.</p>
      <div class="proto-gallery">${GALLERY.map((g, i) => card(i, g)).join("")}${errorCard}
      </div>

      <div class="proto-section">
        <h2 class="nhsw-h2">How it behaves</h2>
        <ul>
          <li>Matches appear once at least 3 characters are typed.</li>
          <li>Only the start of words in the name is matched. The second line (for example an address) is not searched.</li>
          <li>No more than 5 options are visible at once; the list scrolls for the rest.</li>
          <li>Options alternate white and grey. Hovering shows blue with white text.</li>
          <li>The person must choose from the list. Editing the text after choosing clears the choice.</li>
          <li>A failed search says so, with a way to try again. It is never shown as &ldquo;No results found&rdquo;.</li>
          <li>Without JavaScript it is a plain text field, and the service checks the text on the server.</li>
          <li>Every visible and announced string is a parameter, so it can be provided in Welsh.</li>
        </ul>
      </div>
    </div>
  </main>
  ${macro("footer", "nhswFooter", { links: [] })}
  <script>
${data}
  </script>
  <script>
${behaviours}
  </script>
  <script>
${acJs}
  </script>
</body>
</html>
`;

const out = path.join(__dirname, "autocomplete-prototype.html");
fs.writeFileSync(out, html, "utf8");
const external = html.match(/(?:src|href)="(?:https?:)?\/\/[^"]+"/g) || [];
console.log("written", out, Math.round(html.length / 1024) + " KB", "external references:", external.length ? external : "none");
