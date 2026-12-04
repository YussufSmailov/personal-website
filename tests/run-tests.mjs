// tests/run-tests.mjs — automated test suite (Puppeteer + axe-core + html-validate).
// Usage: start a static server on :8080 (python3 -m http.server 8080 --directory site), then
//        node tests/run-tests.mjs [baseUrl]
// Writes docs/evidence/test-results.json and docs/evidence/test-results.md
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (process.argv[2] || "http://127.0.0.1:8080").replace(/\/$/, "");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PAGES = ["index.html", "education.html", "experience.html", "projects.html", "future.html", "contact.html"];
const LANGS = ["en", "kk", "ru", "it"];
const AXE = readFileSync(join(ROOT, "node_modules/axe-core/axe.min.js"), "utf8");
const results = [];
/** Private strings that must never be published; listed one per line in the untracked file tests/private-values.local.txt. */
function privateValues() {
  try { return readFileSync(join(ROOT, "tests/private-values.local.txt"), "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#")); }
  catch { return []; }
}

async function test(id, name, covers, fn) {
  const t0 = Date.now();
  try {
    const detail = await fn();
    results.push({ id, name, covers, status: "PASS", detail: detail || "", ms: Date.now() - t0 });
    console.log(`PASS ${id} ${name}`);
  } catch (e) {
    results.push({ id, name, covers, status: "FAIL", detail: String(e.message || e), ms: Date.now() - t0 });
    console.log(`FAIL ${id} ${name}\n     ${e.message}`);
  }
}
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox"] });
async function open(path, { width = 1280, height = 800, before } = {}) {
  const page = await browser.newPage();
  page._errors = [];
  page.on("pageerror", (e) => page._errors.push(e.message));
  await page.setViewport({ width, height });
  if (before) await before(page);
  const res = await page.goto(BASE + "/" + path, { waitUntil: "networkidle0" });
  page._status = res.status();
  return page;
}

// ---------------------------------------------------------------- tests
await test("TC-01", "Navigation: every main page loads (200) and header links reach all pages with aria-current on the current one", "FR-01, FR-02, AC-03", async () => {
  for (const p of PAGES) {
    const page = await open(p);
    assert(page._status === 200, `${p} returned ${page._status}`);
    const nav = await page.$$eval(".nav-list a", (as) => as.map((a) => ({ href: a.getAttribute("href").split("?")[0], cur: a.getAttribute("aria-current") })));
    assert(nav.length === 6, `${p}: expected 6 nav links, got ${nav.length}`);
    const current = nav.filter((n) => n.cur === "page");
    assert(current.length === 1 && current[0].href === p, `${p}: aria-current wrong (${JSON.stringify(current)})`);
    for (const n of nav) {
      const r = await fetch(BASE + "/" + n.href);
      assert(r.status === 200, `${p} → ${n.href} returned ${r.status}`);
    }
    assert(page._errors.length === 0, `${p}: JS errors ${page._errors.join("; ")}`);
    await page.close();
  }
  return "6 pages × 6 nav links = 36 links OK, 0 JS errors";
});

await test("TC-02", "Language switching on every page: EN → ҚАЗ → РУС → ITA → EN changes text, <title>, meta description and html[lang]", "FR-03, FR-05, AC-01", async () => {
  const en = JSON.parse(readFileSync(join(ROOT, "docs/i18n/en.json"), "utf8"));
  let checked = 0;
  for (const p of PAGES) {
    const page = await open(p, { before: (pg) => pg.evaluateOnNewDocument(() => localStorage.clear()) });
    for (const lang of ["kk", "ru", "it", "en"]) {
      await page.click(`.lang-switch button[data-lang="${lang}"]`);
      await page.waitForFunction((l) => document.documentElement.lang === l, { timeout: 3000 }, lang);
      await new Promise((r) => setTimeout(r, 150));
      const state = await page.evaluate(() => ({
        title: document.title,
        desc: document.querySelector('meta[name="description"]').content,
        pressed: document.querySelector('.lang-switch [aria-pressed="true"]').dataset.lang,
        texts: [...document.querySelectorAll("main [data-i18n]")].map((e) => [e.dataset.i18n, e.textContent]),
      }));
      assert(state.pressed === lang, `${p}/${lang}: aria-pressed on ${state.pressed}`);
      const titleKey = Object.keys(en).find((k) => k.startsWith("meta.") && k.endsWith(".title") && en[k] === state.title);
      if (lang === "en") assert(titleKey, `${p}: English title not restored`);
      else assert(!titleKey, `${p}/${lang}: title still English "${state.title}"`);
      if (lang !== "en") {
        const untranslated = state.texts.filter(([k, t]) => en[k] === t && /[a-z]{5,}/i.test(t) && !/Barça|Spring Framework|Software Engineering ·|Almaty, KZ|Laghman|Mentoring|Menu|Home/.test(t));
        assert(untranslated.length === 0, `${p}/${lang}: untranslated ${untranslated.map((u) => u[0]).join(", ")}`);
      }
      checked += state.texts.length;
    }
    assert(page._errors.length === 0, `${p}: JS errors ${page._errors.join("; ")}`);
    await page.close();
  }
  return `6 pages × 4 languages; ${checked} text nodes verified`;
});

await test("TC-03", "Language choice persists across pages and reload (localStorage) and internal links carry ?lang=", "FR-04, AC-02", async () => {
  const page = await open("index.html", { before: (pg) => pg.evaluateOnNewDocument(() => { if (!sessionStorage.t) { localStorage.clear(); sessionStorage.t = 1; } }) });
  await page.click('.lang-switch button[data-lang="ru"]');
  await page.waitForFunction(() => document.documentElement.lang === "ru");
  const href = await page.$eval('.nav-list a[data-i18n="nav.education"]', (a) => a.getAttribute("href"));
  assert(href === "education.html?lang=ru", `link is ${href}`);
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click('.nav-list a[data-i18n="nav.education"]')]);
  assert(await page.evaluate(() => document.documentElement.lang) === "ru", "education not in ru");
  await page.goto(BASE + "/projects.html", { waitUntil: "networkidle0" });
  const st = await page.evaluate(() => ({ lang: document.documentElement.lang, h1: document.querySelector("h1").textContent }));
  assert(st.lang === "ru" && /создавать/.test(st.h1), `projects.html without param: ${JSON.stringify(st)}`);
  await page.close();
  return `projects.html opened without ?lang shows "${st.h1}"`;
});

await test("TC-04", "Language can be set by URL (?lang=kk / it) and Kazakh/Cyrillic letters render with UTF-8", "FR-04, NFR-08", async () => {
  const page = await open("education.html?lang=kk", { before: (pg) => pg.evaluateOnNewDocument(() => localStorage.clear()) });
  const st = await page.evaluate(async () => {
    await document.fonts.ready;
    return { lang: document.documentElement.lang, charset: document.characterSet, h1: document.querySelector("h1").textContent,
      unbounded: document.fonts.check('700 40px "Unbounded"', "әғқңөұүһі"), onest: document.fonts.check('400 16px "Onest"', "әғқңөұүһі") };
  });
  assert(st.lang === "kk" && st.charset === "UTF-8", JSON.stringify(st));
  assert(/[әғқңөұүһі]/i.test(st.h1 + (await page.$eval("main", (m) => m.textContent))), "no Kazakh-specific letters found");
  assert(st.unbounded && st.onest, `font coverage ${JSON.stringify(st)}`);
  const it = await open("future.html?lang=it");
  const h = await it.$eval("h1", (e) => e.textContent);
  assert(/strade/.test(h), `Italian h1: ${h}`);
  await page.close(); await it.close();
  return `kk h1 "${st.h1}", charset UTF-8, Kazakh glyphs available in both fonts; it h1 "${h}"`;
});

await test("TC-05", "Responsive layout: no horizontal scroll on any page at 320, 375, 768, 1024, 1440 and 1920 px (EN and KK)", "NFR-01, AC-06", async () => {
  const widths = [320, 375, 768, 1024, 1440, 1920];
  const bad = [];
  for (const p of PAGES) for (const lang of ["en", "kk"]) for (const w of widths) {
    const page = await open(`${p}?lang=${lang}`, { width: w, height: 800 });
    // Measure after animations have run for a while (DEF-10: a rotating element overflowed only after rotating).
    await page.evaluate(() => document.getAnimations().forEach((a) => { a.currentTime = 7500; }));
    const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    if (o.sw > o.cw) bad.push(`${p}/${lang}@${w}: ${o.sw}>${o.cw}`);
    await page.close();
  }
  assert(bad.length === 0, bad.join("; "));
  return `${PAGES.length * 2 * widths.length} page/width combinations without overflow`;
});

await test("TC-06", "Mobile menu (375 px): button toggles aria-expanded, menu shows nav + language switch, Escape closes and returns focus", "NFR-02, AC-06", async () => {
  const page = await open("index.html", { width: 375, height: 812 });
  const visibleBefore = await page.$eval("#site-nav", (n) => getComputedStyle(n).visibility);
  assert(visibleBefore === "hidden", "menu visible before click");
  await page.click(".menu-toggle");
  await new Promise((r) => setTimeout(r, 400));
  const st = await page.evaluate(() => ({ exp: document.querySelector(".menu-toggle").getAttribute("aria-expanded"),
    vis: getComputedStyle(document.getElementById("site-nav")).visibility, focus: document.activeElement.textContent.trim(), focusInMenu: !!document.activeElement.closest("#site-nav"),
    lang: !!document.querySelector("#site-nav .lang-switch") }));
  assert(st.exp === "true" && st.vis === "visible" && st.lang && st.focusInMenu, JSON.stringify(st));
  await page.click('#site-nav .lang-switch button[data-lang="it"]');
  await page.waitForFunction(() => document.documentElement.lang === "it");
  await page.keyboard.press("Escape");
  await new Promise((r) => setTimeout(r, 400));
  const after = await page.evaluate(() => ({ exp: document.querySelector(".menu-toggle").getAttribute("aria-expanded"), focusIsToggle: document.activeElement.classList.contains("menu-toggle") }));
  assert(after.exp === "false" && after.focusIsToggle, JSON.stringify(after));
  await page.close();
  return `opened (focus on "${st.focus}"), switched to ITA inside menu (2 taps), Escape closed and focus returned`;
});

await test("TC-07", "Links: every internal href/asset returns 200; external links use target=_blank + rel=noopener noreferrer + sr-only notice", "FR-08, FR-10, AC-08, DoD", async () => {
  const seen = new Set(); let ext = 0;
  for (const p of [...PAGES, "404.html"]) {
    const html = readFileSync(join(ROOT, "site", p), "utf8");
    for (const m of html.matchAll(/(?:href|src)="([^"#]+)/g)) {
      const u = m[1];
      if (/^https?:/.test(u)) continue;
      seen.add(u.split("?")[0]);
    }
    const page = await open(p);
    const bad = await page.$$eval('a[href^="http"]', (as) => as.filter((a) => a.target !== "_blank" || !/noopener/.test(a.rel) || !/noreferrer/.test(a.rel) || !a.querySelector(".sr-only")).map((a) => a.href));
    ext += await page.$$eval('a[href^="http"]', (as) => as.length);
    assert(bad.length === 0, `${p}: unsafe external links ${bad.join(", ")}`);
    await page.close();
  }
  for (const u of seen) {
    if (u === "/") continue;
    const r = await fetch(BASE + "/" + u.replace(/^\//, ""));
    assert(r.status === 200, `${u} → ${r.status}`);
  }
  return `${seen.size} unique internal URLs/assets OK; ${ext} external links safe`;
});

await test("TC-08", "Accessibility: axe-core (WCAG 2.1 A/AA) finds 0 critical/serious violations on all pages, EN + KK, light + dark", "NFR-03, AC-09", async () => {
  const report = [];
  for (const p of [...PAGES, "404.html"]) for (const lang of ["en", "kk"]) for (const theme of ["light", "dark"]) {
    const page = await open(`${p}?lang=${lang}`, { before: (pg) => pg.evaluateOnNewDocument((t) => localStorage.setItem("ys-theme", t), theme) });
    await page.evaluate(() => document.querySelectorAll(".reveal").forEach((e) => e.classList.add("is-in")));
    await new Promise((r) => setTimeout(r, 900));
    await page.addScriptTag({ content: AXE });
    const res = await page.evaluate(async () => (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] })).violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes[0].target.join(" ") })));
    res.forEach((v) => report.push({ page: `${p}/${lang}/${theme}`, ...v }));
    await page.close();
  }
  writeFileSync(join(ROOT, "docs/evidence/axe-report.json"), JSON.stringify(report, null, 2));
  const serious = report.filter((v) => v.impact === "critical" || v.impact === "serious");
  assert(serious.length === 0, serious.map((v) => `${v.page}: ${v.id} (${v.impact}) ×${v.n} e.g. ${v.sample}`).join("; "));
  return `28 page/lang/theme runs; serious+critical: 0; minor/moderate: ${report.length} (see axe-report.json)`;
});

await test("TC-09", "Keyboard: first Tab focuses the skip link; Enter moves focus to <main>; all controls are reachable with visible focus", "NFR-03, AC-09", async () => {
  // R-5: on the 404 page the skip link must stay on the page
  const nf = await open("does/not/exist/404.html".replace("does/not/exist/", ""));
  await nf.keyboard.press("Tab"); await nf.keyboard.press("Enter"); await new Promise((r) => setTimeout(r, 300));
  const nfUrl = await nf.evaluate(() => location.pathname + location.hash);
  assert(nfUrl === "/404.html#main", `404 skip link went to ${nfUrl}`);
  await nf.close();
  const page = await open("experience.html");
  await page.keyboard.press("Tab");
  await new Promise((r) => setTimeout(r, 350)); // skip link slides in (0.2 s transition)
  const first = await page.evaluate(() => ({ cls: document.activeElement.className, top: document.activeElement.getBoundingClientRect().top }));
  assert(first.cls === "skip-link" && first.top >= 0, `first focus ${JSON.stringify(first)}`);
  await page.keyboard.press("Enter");
  await new Promise((r) => setTimeout(r, 300));
  assert(await page.evaluate(() => location.hash === "#main"), "skip link did not target #main");
  let count = 0, noRing = [];
  await page.evaluate(() => document.querySelector(".skip-link").focus());
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    const f = await page.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { tag: e.tagName, txt: (e.textContent || "").trim().slice(0, 20), ring: s.boxShadow !== "none" || s.outlineStyle !== "none" }; });
    if (f.tag === "BODY") break;
    count++; if (!f.ring) noRing.push(f.txt);
  }
  assert(noRing.length === 0, `no visible focus on: ${noRing.join(", ")}`);
  await page.close();
  return `skip link OK; ${count} consecutive focus stops all show a focus ring`;
});

await test("TC-10", "Reduced motion: with prefers-reduced-motion all reveal content is visible immediately and the role text does not type", "NFR-03, AC-10", async () => {
  const page = await open("index.html", { before: (pg) => pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]) });
  const st = await page.evaluate(() => ({ hidden: [...document.querySelectorAll(".reveal")].filter((e) => getComputedStyle(e).opacity !== "1").length,
    role: document.querySelector("[data-roles] .role").textContent }));
  await new Promise((r) => setTimeout(r, 1200));
  const role2 = await page.$eval("[data-roles] .role", (e) => e.textContent);
  assert(st.hidden === 0, `${st.hidden} reveal elements hidden`);
  assert(st.role === role2 && role2.length > 10, `role changed: "${st.role}" → "${role2}"`);
  await page.close();
  return `0 hidden elements; static role "${role2}"`;
});

await test("TC-11", "Theme toggle: switches light/dark, updates aria-pressed and persists on another page", "FR-12, AC-12", async () => {
  const page = await open("index.html", { before: (pg) => pg.evaluateOnNewDocument(() => { if (!sessionStorage.t) { localStorage.setItem("ys-theme", "light"); sessionStorage.t = 1; } }) });
  await page.click(".theme-toggle");
  const st = await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, pressed: document.querySelector(".theme-toggle").getAttribute("aria-pressed"), bg: getComputedStyle(document.body).backgroundColor }));
  assert(st.theme === "dark" && st.pressed === "true", JSON.stringify(st));
  await page.goto(BASE + "/contact.html", { waitUntil: "networkidle0" });
  const t2 = await page.evaluate(() => document.documentElement.dataset.theme);
  assert(t2 === "dark", `contact theme ${t2}`);
  await page.close();
  return `dark theme (body ${st.bg}) persisted to contact.html`;
});

await test("TC-12", "404 page: renders translated content and a working link home (server ErrorDocument checked on the deployed site)", "FR-13, AC-04", async () => {
  const page = await open("404.html?lang=ru");
  const st = await page.evaluate(() => ({ h1: document.querySelector("h1").textContent, home: document.querySelector("main a").href, robots: document.querySelector('meta[name="robots"]').content }));
  assert(/офсайде/.test(st.h1) && /index\.html/.test(st.home) && st.robots === "noindex", JSON.stringify(st));
  await page.close();
  return `"${st.h1}" → ${st.home}`;
});

await test("TC-13", "Error handling: if a dictionary fails to load, the page stays visible in English without JS errors", "NFR-07, graceful failure", async () => {
  const page = await open("education.html?lang=kk", { before: async (pg) => {
    await pg.setRequestInterception(true);
    pg.on("request", (r) => (r.url().includes("/i18n/kk.js") ? r.abort() : r.continue()));
  } });
  await new Promise((r) => setTimeout(r, 1800));
  const st = await page.evaluate(() => ({ cls: document.documentElement.className, opacity: getComputedStyle(document.querySelector("main")).opacity, h1: document.querySelector("h1").textContent }));
  assert(!/i18n-loading/.test(st.cls) && st.opacity === "1" && /learn/.test(st.h1), JSON.stringify(st));
  assert(page._errors.length === 0, page._errors.join("; "));
  await page.close();
  return `fallback to English: "${st.h1}"`;
});

await test("TC-14", "Error handling: with localStorage blocked (private mode) the site still works and ?lang= still switches language", "NFR-07, FR-04", async () => {
  const page = await open("index.html?lang=it", { before: (pg) => pg.evaluateOnNewDocument(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("SecurityError: storage blocked"); } });
  }) });
  const st = await page.evaluate(() => ({ lang: document.documentElement.lang, h: document.querySelector(".hero-hello").textContent }));
  await page.click('.lang-switch button[data-lang="kk"]');
  await page.waitForFunction(() => document.documentElement.lang === "kk", { timeout: 3000 });
  assert(st.lang === "it" && page._errors.length === 0, JSON.stringify(st) + page._errors.join(";"));
  await page.close();
  return `it → kk switching works, 0 JS errors`;
});

await test("TC-15", "Privacy: no date of birth, GPA, phone number, personal email or professor name in the published site or the public repository", "NFR-04, AC-11", async () => {
  const strip = (t) => t.replace(/\sd="[^"]*"/g, ""); /* ignore SVG path data */
  const hits = [];
  // (a) generic patterns on the published site
  const files = [];
  const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((f) => f.isDirectory() ? walk(join(d, f.name)) : files.push(join(d, f.name)));
  walk(join(ROOT, "site"));
  const patterns = [/\bGPA\b/i, /\+?7\s?\(?7\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/, /[A-Za-z0-9._%+-]+@(gmail|mail|yandex|outlook|icloud)\./i];
  for (const f of files) { const s = strip(readFileSync(f, "utf8")); patterns.forEach((re) => { if (re.test(s)) hits.push(`${f.replace(ROOT, "")}: ${re}`); }); }
  // (b) the author's real private values (kept only in an untracked local file) on every tracked file
  const values = privateValues();
  const tracked = execSync("git ls-files", { cwd: ROOT }).toString().trim().split("\n").filter((f) => !/package-lock|\.(png|jpg|pdf)$/.test(f));
  for (const f of tracked) { let s; try { s = strip(readFileSync(join(ROOT, f), "utf8")); } catch { continue; } values.forEach((v) => { if (s.toLowerCase().includes(v.toLowerCase())) hits.push(`${f}: <private value>`); }); }
  assert(hits.length === 0, hits.join("; "));
  return `${files.length} site files + ${tracked.length} tracked repo files scanned against ${patterns.length} patterns and ${values.length} private values: 0 matches`;
});

await test("TC-16", "Security: no secrets in the repository; no inline scripts/styles (CSP-compatible); .htaccess forces HTTPS and sets CSP", "NFR-05", async () => {
  const tracked = execSync("git ls-files", { cwd: ROOT }).toString().trim().split("\n");
  const secret = /(api[_-]?key|secret|password|passwd|token)\s*[:=]\s*["'][^"']{6,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}/i;
  const leaks = tracked.filter((f) => !f.includes("package-lock") && !/\.(png|jpg|pdf)$/.test(f)).filter((f) => { try { return secret.test(readFileSync(join(ROOT, f), "utf8")); } catch { return false; } });
  assert(leaks.length === 0, `possible secrets in ${leaks.join(", ")}`);
  for (const p of [...PAGES, "404.html"]) {
    const html = readFileSync(join(ROOT, "site", p), "utf8");
    assert(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), `${p}: inline <script>`);
    assert(!/\sstyle="/.test(html), `${p}: inline style attribute`);
    assert(!/\son[a-z]+="/.test(html), `${p}: inline event handler`);
  }
  const ht = readFileSync(join(ROOT, "site/.htaccess"), "utf8");
  assert(/RewriteRule \^ https:/.test(ht) && /Content-Security-Policy/.test(ht) && /ErrorDocument 404/.test(ht), ".htaccess incomplete");
  return `${tracked.length} tracked files scanned; 0 secrets; 0 inline scripts/styles/handlers`;
});

await test("TC-17", "HTML validation (html-validate, recommended rules) reports 0 errors", "NFR-07", async () => {
  try {
    const out = execSync("npx html-validate site/*.html", { cwd: ROOT, stdio: "pipe" }).toString();
    return out.trim() || "0 errors, 0 warnings";
  } catch (e) { throw new Error(e.stdout.toString().slice(0, 1500)); }
});

await test("TC-18", "Translation completeness: every key present and non-empty in kk, ru, it", "FR-05, T5", async () => {
  const out = execSync("node tools/i18n-check.mjs", { cwd: ROOT }).toString();
  assert(/RESULT: PASS/.test(out), out);
  return out.split("\n").filter((l) => /^\[|English/.test(l)).join(" | ");
});

await test("TC-19", "Performance: page weight (excluding web fonts) < 300 KB and DOMContentLoaded < 1.5 s locally", "NFR-06", async () => {
  const rows = [];
  for (const p of PAGES) {
    const page = await browser.newPage();
    let bytes = 0, fonts = 0;
    page.on("response", async (r) => { try { const len = (await r.buffer()).length; if (/fonts\.(googleapis|gstatic)/.test(r.url())) fonts += len; else bytes += len; } catch {} });
    await page.goto(`${BASE}/${p}?lang=kk`, { waitUntil: "networkidle0" });
    const dcl = await page.evaluate(() => performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd);
    rows.push(`${p}: ${(bytes / 1024).toFixed(0)} KB (+fonts ${(fonts / 1024).toFixed(0)} KB), DCL ${dcl.toFixed(0)} ms`);
    assert(bytes < 300 * 1024, `${p} is ${bytes} bytes`);
    assert(dcl < 1500, `${p} DCL ${dcl} ms`);
    await page.close();
  }
  return rows.join("; ");
});

await test("TC-20", "No JavaScript: site still shows complete English content and working navigation", "NFR-08, progressive enhancement", async () => {
  const page = await browser.newPage();
  await page.setJavaScriptEnabled(false);
  await page.goto(BASE + "/education.html", { waitUntil: "networkidle0" });
  const st = await page.evaluate(() => ({ h1: document.querySelector("h1").textContent, opacity: getComputedStyle(document.querySelector(".reveal")).opacity, links: document.querySelectorAll(".nav-list a").length }));
  assert(st.opacity === "1" && st.links === 6 && /learn/.test(st.h1), JSON.stringify(st));
  await page.close();
  return `h1 "${st.h1}", content visible, 6 nav links`;
});

await browser.close();

// ---------------------------------------------------------------- report
mkdirSync(join(ROOT, "docs/evidence"), { recursive: true });
const mdEsc = (x) => x.replace(/\|/g, "/").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const pass = results.filter((r) => r.status === "PASS").length;
const stamp = new Date().toISOString();
writeFileSync(join(ROOT, "docs/evidence/test-results.json"), JSON.stringify({ base: BASE, date: stamp, pass, total: results.length, results }, null, 2));
const md = [`# Automated test results`, ``, `- Target: ${BASE}`, `- Date: ${stamp}`, `- Browser: Google Chrome (headless, Puppeteer-core)`, `- Result: **${pass} / ${results.length} passed**`, ``,
  `| ID | Test | Covers | Result | Evidence |`, `|---|---|---|---|---|`,
  ...results.map((r) => `| ${r.id} | ${mdEsc(r.name)} | ${r.covers} | ${r.status} | ${mdEsc(String(r.detail).replace(/\n/g, " ").slice(0, 400))} |`)].join("\n");
writeFileSync(join(ROOT, "docs/evidence/test-results.md"), md + "\n");
console.log(`\n${pass}/${results.length} passed`);
process.exit(pass === results.length ? 0 : 1);
