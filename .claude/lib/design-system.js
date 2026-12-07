/*
 * Shared helpers for finding a local DHCW design system checkout, reading DS_TAG,
 * and turning local file paths into standards-compliant file:// URLs on Windows and Unix.
 *
 * Checked in this order unless an explicit --ds folder is passed:
 *   1. ../nhsw-component-library      (sibling clone under its older local folder name)
 *   2. ../dhcw-design-system          (sibling clone under the current repo name)
 *   3. work/_design-system/<DS_TAG>   (cached snapshot inside work/, for offline/sandbox runs)
 *   4. newest folder in work/_design-system/*
 */
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const FACTORY_ROOT = path.resolve(__dirname, "..", "..");

function readDsTag(factoryRoot = FACTORY_ROOT) {
  const notesPath = path.join(factoryRoot, "context", "dhcw-design-system.md");
  if (!fs.existsSync(notesPath)) return null;
  const notes = fs.readFileSync(notesPath, "utf8");
  const m = notes.match(/DS_TAG`\):\*\*\s*`(v\d+\.\d+\.\d+[^`]*)`/);
  return m ? m[1] : null;
}

function candidateCheckouts(factoryRoot = FACTORY_ROOT, tag = null) {
  const resolvedTag = tag || readDsTag(factoryRoot);
  const list = [
    path.join(factoryRoot, "..", "nhsw-component-library"),
    path.join(factoryRoot, "..", "dhcw-design-system"),
  ];
  const cacheRoot = path.join(factoryRoot, "work", "_design-system");
  if (resolvedTag) list.push(path.join(cacheRoot, resolvedTag));
  if (fs.existsSync(cacheRoot)) {
    const dirs = fs.readdirSync(cacheRoot)
      .map((d) => path.join(cacheRoot, d))
      .filter((p) => { try { return fs.statSync(p).isDirectory(); } catch { return false; } })
      .sort()
      .reverse();
    for (const d of dirs) if (!list.includes(d)) list.push(d);
  }
  return list;
}

function hasRequiredFiles(dir, required = []) {
  if (!dir || !fs.existsSync(dir)) return false;
  return required.every((rel) => fs.existsSync(path.join(dir, ...rel.split("/"))));
}

function findDesignSystem({ explicit = null, factoryRoot = FACTORY_ROOT, tag = null, required = ["package.json"] } = {}) {
  if (explicit) return path.resolve(explicit);
  const candidates = candidateCheckouts(factoryRoot, tag);
  for (const dir of candidates) {
    if (hasRequiredFiles(dir, required)) return dir;
  }
  return candidates[0];
}

function toFileUrl(filePath) {
  return pathToFileURL(path.resolve(filePath)).href;
}

module.exports = { FACTORY_ROOT, readDsTag, candidateCheckouts, findDesignSystem, hasRequiredFiles, toFileUrl };
