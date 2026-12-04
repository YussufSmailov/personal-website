# Automated test results

- Target: http://127.0.0.1:8080
- Date: 2026-12-04T17:55:22.541Z
- Browser: Google Chrome (headless, Puppeteer-core)
- Result: **20 / 20 passed**

| ID | Test | Covers | Result | Evidence |
|---|---|---|---|---|
| TC-01 | Navigation: every main page loads (200) and header links reach all pages with aria-current on the current one | FR-01, FR-02, AC-03 | PASS | 6 pages × 6 nav links = 36 links OK, 0 JS errors |
| TC-02 | Language switching on every page: EN → ҚАЗ → РУС → ITA → EN changes text, &lt;title&gt;, meta description and html[lang] | FR-03, FR-05, AC-01 | PASS | 6 pages × 4 languages; 968 text nodes verified |
| TC-03 | Language choice persists across pages and reload (localStorage) and internal links carry ?lang= | FR-04, AC-02 | PASS | projects.html opened without ?lang shows "Доказательства того, что я умею создавать" |
| TC-04 | Language can be set by URL (?lang=kk / it) and Kazakh/Cyrillic letters render with UTF-8 | FR-04, NFR-08 | PASS | kk h1 "Мен оқитын және өсетін орын", charset UTF-8, Kazakh glyphs available in both fonts; it h1 "Due strade che voglio percorrere contemporaneamente" |
| TC-05 | Responsive layout: no horizontal scroll on any page at 320, 375, 768, 1024, 1440 and 1920 px (EN and KK) | NFR-01, AC-06 | PASS | 72 page/width combinations without overflow |
| TC-06 | Mobile menu (375 px): button toggles aria-expanded, menu shows nav + language switch, Escape closes and returns focus | NFR-02, AC-06 | PASS | opened (focus on "Басты бет"), switched to ITA inside menu (2 taps), Escape closed and focus returned |
| TC-07 | Links: every internal href/asset returns 200; external links use target=_blank + rel=noopener noreferrer + sr-only notice | FR-08, FR-10, AC-08, DoD | PASS | 20 unique internal URLs/assets OK; 10 external links safe |
| TC-08 | Accessibility: axe-core (WCAG 2.1 A/AA) finds 0 critical/serious violations on all pages, EN + KK, light + dark | NFR-03, AC-09 | PASS | 28 page/lang/theme runs; serious+critical: 0; minor/moderate: 0 (see axe-report.json) |
| TC-09 | Keyboard: first Tab focuses the skip link; Enter moves focus to &lt;main&gt;; all controls are reachable with visible focus | NFR-03, AC-09 | PASS | skip link OK; 21 consecutive focus stops all show a focus ring |
| TC-10 | Reduced motion: with prefers-reduced-motion all reveal content is visible immediately and the role text does not type | NFR-03, AC-10 | PASS | 0 hidden elements; static role "ҚБТУ-дағы «Ақпараттық жүйелер» студентімін" |
| TC-11 | Theme toggle: switches light/dark, updates aria-pressed and persists on another page | FR-12, AC-12 | PASS | dark theme (body rgb(245, 240, 230)) persisted to contact.html |
| TC-12 | 404 page: renders translated content and a working link home (server ErrorDocument checked on the deployed site) | FR-13, AC-04 | PASS | "Эта страница в офсайде" → http://127.0.0.1:8080/index.html?lang=ru |
| TC-13 | Error handling: if a dictionary fails to load, the page stays visible in English without JS errors | NFR-07, graceful failure | PASS | fallback to English: "Where I learn and grow" |
| TC-14 | Error handling: with localStorage blocked (private mode) the site still works and ?lang= still switches language | NFR-07, FR-04 | PASS | it → kk switching works, 0 JS errors |
| TC-15 | Privacy: no date of birth, GPA, phone number, personal email or professor name in the published site or the public repository | NFR-04, AC-11 | PASS | 16 site files + 58 tracked repo files scanned against 3 patterns and 11 private values: 0 matches |
| TC-16 | Security: no secrets in the repository; no inline scripts/styles (CSP-compatible); .htaccess forces HTTPS and sets CSP | NFR-05 | PASS | 77 tracked files scanned; 0 secrets; 0 inline scripts/styles/handlers |
| TC-17 | HTML validation (html-validate, recommended rules) reports 0 errors | NFR-07 | PASS | 0 errors, 0 warnings |
| TC-18 | Translation completeness: every key present and non-empty in kk, ru, it | FR-05, T5 | PASS | English source: 277 keys from site/*.html / [kk] 277 keys — missing 0, extra 0, identical-to-English 0, empty 0 / [ru] 277 keys — missing 0, extra 0, identical-to-English 0, empty 0 / [it] 277 keys — missing 0, extra 0, identical-to-English 0, empty 0 |
| TC-19 | Performance: page weight (excluding web fonts) &lt; 300 KB and DOMContentLoaded &lt; 1.5 s locally | NFR-06 | PASS | index.html: 93 KB (+fonts 237 KB), DCL 48 ms; education.html: 87 KB (+fonts 169 KB), DCL 32 ms; experience.html: 90 KB (+fonts 169 KB), DCL 24 ms; projects.html: 86 KB (+fonts 186 KB), DCL 23 ms; future.html: 85 KB (+fonts 169 KB), DCL 35 ms; contact.html: 83 KB (+fonts 169 KB), DCL 35 ms |
| TC-20 | No JavaScript: site still shows complete English content and working navigation | NFR-08, progressive enhancement | PASS | h1 "Where I learn and grow", content visible, 6 nav links |
