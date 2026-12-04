// tools/i18n-check.mjs — automated translation completeness check.
// 1. Extracts every translatable key and its English text from site/*.html
//    (English source of truth) and writes docs/i18n/en.json (content inventory).
// 2. Loads site/assets/i18n/{kk,ru,it}.js and reports missing, extra and
//    suspicious (identical to English) entries. Exit code 1 on missing keys.
// Run: node tools/i18n-check.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LANGS = ["kk", "ru", "it"];
// Proper names / codes that are legitimately identical in every language.
const SAME_OK = new Set(["exp.h2Tag", "home.chip3", "edu.s9", "exp.h2Title", "prj.p1Tag", "home.chip1", "ui.menu", "nav.home", "ui.brandLabel", "exp.f1Title", "prj.g4b"]);

// Keys that may legitimately be empty in some languages (e.g. the ordinal suffix "rd" → "" in Russian).
const EMPTY_OK = new Set(["home.stat1Suffix"]);
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const en = {};
const usage = {};
for (const file of readdirSync(join(ROOT, "site")).filter((f) => f.endsWith(".html"))) {
  const html = readFileSync(join(ROOT, "site", file), "utf8");
  for (const m of html.matchAll(/data-i18n="([^"]+)"[^>]*>([^<]*)</g)) {
    en[m[1]] = decode(m[2]); (usage[m[1]] ||= new Set()).add(file);
  }
  for (const m of html.matchAll(/<[^>]*data-i18n-attr="([^"]+)"[^>]*>/g)) {
    for (const pair of m[1].split(";")) {
      const [attr, key] = pair.split(":").map((s) => s.trim());
      const val = m[0].match(new RegExp(`\\s${attr}="([^"]*)"`));
      if (val) { en[key] = decode(val[1]); (usage[key] ||= new Set()).add(file); }
    }
  }
}
mkdirSync(join(ROOT, "docs/i18n"), { recursive: true });
const sorted = Object.fromEntries(Object.keys(en).sort().map((k) => [k, en[k]]));
writeFileSync(join(ROOT, "docs/i18n/en.json"), JSON.stringify(sorted, null, 2) + "\n");

let failed = false;
console.log(`English source: ${Object.keys(en).length} keys from site/*.html`);
for (const lang of LANGS) {
  const ctx = { window: { I18N: {} } };
  vm.runInNewContext(readFileSync(join(ROOT, "site/assets/i18n", `${lang}.js`), "utf8"), ctx);
  const dict = ctx.window.I18N[lang] || {};
  const missing = Object.keys(en).filter((k) => !(k in dict));
  const extra = Object.keys(dict).filter((k) => !(k in en));
  const same = Object.keys(en).filter((k) => dict[k] === en[k] && !SAME_OK.has(k) && /[a-z]{4,}/i.test(en[k]));
  const empty = Object.keys(dict).filter((k) => !String(dict[k]).trim() && !EMPTY_OK.has(k));
  console.log(`\n[${lang}] ${Object.keys(dict).length} keys — missing ${missing.length}, extra ${extra.length}, identical-to-English ${same.length}, empty ${empty.length}`);
  if (missing.length) { failed = true; console.log("  missing:", missing.join(", ")); }
  if (extra.length) console.log("  extra (unused):", extra.join(", "));
  if (same.length) console.log("  identical to EN (review):", same.join(", "));
  if (empty.length) { failed = true; console.log("  empty:", empty.join(", ")); }
}
console.log(failed ? "\nRESULT: FAIL" : "\nRESULT: PASS");
process.exit(failed ? 1 : 0);
