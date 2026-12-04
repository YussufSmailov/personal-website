// tools/build.mjs — assembles site/*.html from src/pages/*.html + shared layout.
// Why: the header, footer and <head> are identical on every page; generating them
// keeps one source of truth while the deployed output stays plain static HTML
// (InfinityFree has no build step). Run: node tools/build.mjs
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const VERSION = "1.0.0";

const PAGES = [
  { file: "index.html", id: "home", title: "Yussuf Smailov — Information Systems student & tutor", desc: "Personal website of Yussuf Smailov: third-year Information Systems student at KBTU, History of Kazakhstan tutor and future Software / AI engineer." },
  { file: "education.html", id: "education", title: "Education — Yussuf Smailov", desc: "KBTU School of Information Technology and Engineering, Information Systems major, School No. 113 with the Altyn Belgi medal, and completed subjects." },
  { file: "experience.html", id: "experience", title: "Experience & life — Yussuf Smailov", desc: "Tutoring History of Kazakhstan, achievements, extracurricular activities, football and favourite food." },
  { file: "projects.html", id: "projects", title: "Projects & skills — Yussuf Smailov", desc: "Selected study projects and skills of Yussuf Smailov: Java and Spring, databases, algorithms, networks and AI-assisted development." },
  { file: "future.html", id: "future", title: "Future plans — Yussuf Smailov", desc: "Career and study plans: becoming a Software / AI engineer who builds something new, and a university teacher." },
  { file: "contact.html", id: "contact", title: "Contact — Yussuf Smailov", desc: "How to reach Yussuf Smailov: professional links and a short privacy statement." },
  { file: "404.html", id: "404", title: "Page not found — Yussuf Smailov", desc: "The page you are looking for does not exist.", noindex: true },
];

const NAV = [
  ["index.html", "home", "Home"],
  ["education.html", "education", "Education"],
  ["experience.html", "experience", "Experience"],
  ["projects.html", "projects", "Projects"],
  ["future.html", "future", "Future"],
  ["contact.html", "contact", "Contact"],
];

const icon = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  sun: '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
};

const esc = (t) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function head(p) {
  p = { ...p, title: esc(p.title), desc: esc(p.desc) };
  return `<!DOCTYPE html>
<html lang="en" class="no-js" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title data-i18n="meta.${p.id}.title">${p.title}</title>
  <meta name="description" content="${p.desc}" data-i18n-attr="content:meta.${p.id}.desc">
  <meta name="author" content="Yussuf Smailov">
  ${p.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow">'}
  <meta name="theme-color" content="#10141f">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${p.title}" data-i18n-attr="content:meta.${p.id}.title">
  <meta property="og:description" content="${p.desc}" data-i18n-attr="content:meta.${p.id}.desc">
  <link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500&amp;family=Onest:wght@400;500;600;700&amp;family=Unbounded:wght@500;600;700;800&amp;display=swap">
  <link rel="stylesheet" href="assets/css/style.css?v=${VERSION}">
  <script src="assets/js/boot.js?v=${VERSION}"></script>
  <script src="assets/js/main.js?v=${VERSION}" defer></script>
</head>`;
}

function header(p) {
  const links = NAV.map(([href, id, label]) =>
    `          <li><a href="${href}" data-i18n="nav.${id}"${id === p.id ? ' aria-current="page"' : ""}>${label}</a></li>`
  ).join("\n");
  return `<body data-page="${p.id}">
  <a class="skip-link" href="#main" data-i18n="ui.skip">Skip to main content</a>
  <div class="backdrop" aria-hidden="true"></div>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="index.html" aria-label="Yussuf Smailov — home" data-i18n-attr="aria-label:ui.brandLabel">
        <span class="brand-mark" aria-hidden="true">YS</span>
        <span class="brand-name">Yussuf Smailov</span>
      </a>
      <button class="menu-toggle icon-btn" type="button" aria-expanded="false" aria-controls="site-nav">
        <span class="burger" aria-hidden="true"></span>
        <span class="sr-only" data-i18n="ui.menu">Menu</span>
      </button>
      <div class="nav-wrap" id="site-nav">
        <nav aria-label="Main navigation" data-i18n-attr="aria-label:ui.mainNav">
          <ul class="nav-list">
${links}
          </ul>
        </nav>
        <div class="header-tools">
          <div class="lang-switch" role="group" aria-label="Choose language" data-i18n-attr="aria-label:ui.chooseLang">
            <button type="button" data-lang="en" lang="en" aria-pressed="true" title="English">EN</button>
            <button type="button" data-lang="kk" lang="kk" aria-pressed="false" title="Қазақша">ҚАЗ</button>
            <button type="button" data-lang="ru" lang="ru" aria-pressed="false" title="Русский">РУС</button>
            <button type="button" data-lang="it" lang="it" aria-pressed="false" title="Italiano">ITA</button>
          </div>
          <button class="theme-toggle icon-btn" type="button" aria-pressed="false" aria-label="Dark theme" data-i18n-attr="aria-label:ui.theme">${icon.sun}${icon.moon}</button>
        </div>
      </div>
    </div>
  </header>
`;
}

function footer() {
  const links = NAV.map(([href, id, label]) => `            <li><a href="${href}" data-i18n="nav.${id}">${label}</a></li>`).join("\n");
  return `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a class="brand" href="index.html" aria-label="Yussuf Smailov — home" data-i18n-attr="aria-label:ui.brandLabel"><span class="brand-mark" aria-hidden="true">YS</span><span>Yussuf Smailov</span></a>
          <p class="footer-tag" data-i18n="footer.tagline">Student, tutor and future engineer from Almaty. Built with plain HTML, CSS and JavaScript through a documented vibe-coding workflow.</p>
        </div>
        <div>
          <h2 data-i18n="footer.pages">Pages</h2>
          <ul>
${links}
          </ul>
        </div>
        <div>
          <h2 data-i18n="footer.elsewhere">Elsewhere</h2>
          <ul>
            <li><a href="https://github.com/YussufSmailov" rel="noopener noreferrer" target="_blank">GitHub <span class="sr-only" data-i18n="ui.newTab">(opens in a new tab)</span></a></li>
            <li><a href="contact.html#privacy" data-i18n="footer.privacy">Privacy statement</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© <span id="year">2026</span> Yussuf Smailov. <span data-i18n="footer.rights">All rights reserved.</span></span>
        <span data-i18n="footer.made">Made in Almaty with curiosity, tea and AI pair-programming.</span>
      </div>
    </div>
    <div hidden>
      <span data-i18n="ui.langChanged">Language changed to English</span>
    </div>
  </footer>
</body>
</html>
`;
}

for (const p of PAGES) {
  const src = readFileSync(join(ROOT, "src/pages", p.file), "utf8").trim();
  let html = `${head(p)}\n${header(p)}\n  <main id="main" tabindex="-1">\n${src}\n  </main>\n${footer()}`;
  // The 404 page can be served at any depth (/a/b/c), so its own links and assets must be root-absolute.
  if (p.id === "404") html = html.replace(/(href|src)="(?!https?:|#|\/|data:)([^"]+)"/g, '$1="/$2"');
  writeFileSync(join(ROOT, "site", p.file), html);
  console.log("built", p.file);
}
const unknown = readdirSync(join(ROOT, "src/pages")).filter((f) => !PAGES.some((p) => p.file === f));
if (unknown.length) console.warn("Not in PAGES list:", unknown.join(", "));
