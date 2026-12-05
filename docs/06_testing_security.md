# T6 — Testing, Security and Quality Improvement

## 1. Requirements traceability (acceptance criterion → test → result)

| Story | Acceptance criterion | Requirement(s) | Design / code | Test(s) | Result |
|---|---|---|---|---|---|
| US-01 | AC-01 Switch to ҚАЗ on any page changes text, title, `html[lang]` without leaving the page | FR-03, FR-05 | `main.js` `setLanguage/applyLanguage`, `data-i18n` keys | TC-02, TC-04, TC-18, D-01…D-03 (deployed) | PASS |
| US-01 | AC-02 Chosen language persists between pages and visits | FR-04 | `boot.js` localStorage + `?lang=` links | TC-03, TC-14 | PASS |
| US-02 | AC-03 Every main page reachable in one click, current page highlighted | FR-01, FR-02, NFR-02 | `build.mjs` shared header, `aria-current` | TC-01, TC-07 | PASS |
| US-02 | AC-04 Unknown URL shows translated 404 with link home | FR-13 | `.htaccess` ErrorDocument, `404.html` with root-absolute links | TC-12, TC-09 (404 skip link), D-04 (deployed) | PASS (local); deployed: see §4 |
| US-03 | AC-05 Education shows KBTU, SITE, year, School 113 + Altyn Belgi, ≥ 8 subjects | FR-06 | `education.html` | TC-02 (content present in 4 languages), manual review M-03 | PASS |
| US-04 | AC-06 375 px: no horizontal scroll; menu with nav + language switch | NFR-01, NFR-02 | responsive CSS, `.menu-toggle` | TC-05 (72 combinations), TC-06 | PASS |
| US-05 | AC-07 Contact page shows links + privacy statement in every language | FR-10, FR-11 | `contact.html` | TC-02, TC-07 | PASS |
| US-05 | AC-08 External links open safely in a new tab, announced to screen readers | FR-10, NFR-05 | `rel="noopener noreferrer"`, sr-only text | TC-07 | PASS |
| US-06 | AC-09 Skip link + visible focus for keyboard users | NFR-03 | `.skip-link`, `--focus` token | TC-09, TC-08 | PASS |
| US-06 | AC-10 Reduced motion disables animations | NFR-03 | `@media (prefers-reduced-motion)`, `main.js` | TC-10 | PASS |
| US-07 | AC-11 No DOB/GPA/phone/address/personal email published; privacy statement present | NFR-04 | content classification (T2) | TC-15 (site + whole repository), TC-16 | PASS |
| US-08 | AC-12 Theme choice persists across pages | FR-12 | `boot.js`/`main.js` theme | TC-11 | PASS |
| — | Performance budget | NFR-06 | no framework, SVG art | TC-19 | PASS |
| — | Maintainability / valid HTML | NFR-07 | build + i18n tools | TC-17, TC-18 | PASS |
| — | Compatibility, UTF-8, no-JS | NFR-08 | progressive enhancement | TC-04, TC-20, M-05 (Safari) | PASS |

## 2. Executed tests (20 automated + manual)

Automated suite: `tests/run-tests.mjs` (Puppeteer-core driving Google Chrome, axe-core 4.10, html-validate 8). Latest run: **20 / 20 passed** — full table with evidence in `docs/evidence/test-results.md`, console log in `docs/evidence/test-run-console.log`, accessibility details in `docs/evidence/axe-report.json`.

| Category required by the brief | Tests |
|---|---|
| Navigation | TC-01, TC-07 |
| Three-language (+ Italian) switching | TC-02, TC-03, TC-04, TC-18 |
| Responsive layouts | TC-05, TC-06 |
| Links | TC-07 |
| Forms | **Not applicable** — the site has no forms by design decision D-01 (static site, author's decision). Interactive controls (language buttons, theme toggle, menu) are tested in TC-02, TC-06, TC-11 instead. |
| Accessibility | TC-08, TC-09, TC-10 |
| Browser compatibility | Chrome (automated, all tests), Safari on iPhone (manual M-05), mobile emulation (TC-05/06) |
| Error handling | TC-13 (dictionary fails), TC-14 (storage blocked), TC-12 (404), TC-20 (no JavaScript) |
| Deployed-site checks | D-01 … D-06 (§4), run against the public HTTPS URL |
| Security / privacy | TC-15, TC-16 |
| Performance | TC-19 |

### Manual tests
| ID | Test | Result |
|---|---|---|
| M-01 | Visual review of every page in 4 languages × light/dark × desktop/mobile (screenshots in the report) | PASS after DEF-08, DEF-09 |
| M-02 | Read-through of Kazakh, Russian, Italian texts by an independent AI translation reviewer | 14 must-fix items found and fixed (see `07_ai_workflow_review.md`) |
| M-03 | Content truthfulness check against the author's brief | PASS after review items R-3, R-4 |
| M-04 | Keyboard-only walk-through (Tab, Enter, Escape) on desktop and mobile widths | PASS after DEF-03 |
| M-05 | Safari on a real phone (iPhone) and desktop Chrome on the deployed site | **PASS** — performed by the author (D-07); screenshots in the launch evidence |

## 3. Manual user testing with another person

Protocol (≈ 10 minutes, on the deployed site, participant's own phone):
1. "Open the site and switch it to the language you are most comfortable with."
2. "Find which subjects Yussuf has completed."
3. "Find out what he wants to do after university."
4. "How would you contact him?"
5. "Switch to dark mode and open the Experience page."
6. Open question: "What was confusing or what would you change?"

| Participant | Device / browser | Tasks completed | Time | Problems observed | Correction |
|---|---|---|---|---|---|
| P1 — a friend of the author (not involved in the project), 6 Dec 2026 | Windows 11 laptop, Microsoft Edge, live site https://yussufsmailov.free.nf | **5 / 5** | ≈ 3 min (00:53–00:56 by the screenshot clocks) | **Participant's comment:** "it was not immediately clear how I can contact you". **Observer note:** in Kazakh, the course title "Математикалық талдау 1" wraps so that "1" stands alone on the next line | Planned for the next iteration (not deployed before submission, by the author's decision): DEF-11 — a prominent "Write to me" button on the Contact page with 3-step instructions; DEF-12 — non-breaking space between a course name and its number |

Task results for P1 (evidence: screenshots 21–25 in the launch evidence):
1. Switched the site to Kazakh (ҚАЗ) on the home page — **done** (screenshot 21).
2. Found the completed subjects on Education — **done** (screenshot 22).
3. Found the future plans (roadmap) on Future — **done** (screenshot 24).
4. Found how to contact the author — **done, but with hesitation** (screenshot 25; see comment).
5. Switched to dark mode and opened Experience — **done** (screenshot 23).

> The session was carried out by the author with a real participant; the comment above is the participant's own feedback as reported by the author. No AI was used to invent participant feedback.

## 4. Deployed-site checks (InfinityFree, HTTPS)

| ID | Check | Method | Result |
|---|---|---|---|
| D-01 | Site opens via `https://` and HTTP redirects to HTTPS | Chrome: `http://…/education.html` → `https://…/education.html` | **PASS** |
| D-02 | All 7 pages and all assets load | in-page `fetch` of every page/asset on the live site | **PASS** (all 200) |
| D-03 | Every language on every page, Kazakh letters render | 6 pages × 4 languages via `?lang=` (headless Chrome on the live URL) | **PASS** (24/24) |
| D-04 | Unknown URL → custom 404 page | `/no-such-page`, `/deep/no/such/page.html` | **PASS** (HTTP 404 + translated page) |
| D-05 | Mobile layout (375 px) in the hosted environment | 24 page/language combinations | **PASS after DEF-10** fix and redeploy |
| D-06 | Security headers / CSP delivered, no CSP violations | response headers + console | **PASS** (HSTS stripped by the host's proxy — documented limitation) |
| D-07 | Safari (iPhone) and desktop Chrome | manual, by the author | **PASS** (screenshots 19, 20) |

Details: `docs/evidence/deployed-checks.md`.

## 5. Security and dependability review

| Area | Status |
|---|---|
| HTTPS | InfinityFree free SSL certificate; `.htaccess` 301-redirects HTTP → HTTPS; HSTS header (without `includeSubDomains`, because the parent domain is shared by other InfinityFree users) |
| Input validation | No user input is sent anywhere (no forms, no back end). The only inputs are `?lang=` and localStorage values, both checked against the whitelist `en/kk/ru/it` |
| Output handling | All dictionary text is inserted with `textContent` (the unused `innerHTML` path was removed after review R-12), so even a modified dictionary cannot inject markup |
| Content-Security-Policy | `default-src 'self'`, scripts only from self, styles from self + Google Fonts, no inline script/style (TC-16), `frame-ancestors 'none'`, `form-action 'none'`, `object-src 'none'` |
| Other headers | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` |
| Secret handling | No secrets exist; TC-16 scans every tracked file; hosting and GitHub passwords are never stored in the project or the submission |
| Private data | TC-15 scans the site **and the whole repository** for the author's private values (kept in an untracked local file) |
| Authentication | Not used (no private area). A cosmetic login page was deliberately not built |
| Graceful failure | Missing dictionary → English (TC-13); blocked storage → still works (TC-14); no JS → full English site (TC-20); unknown URL → 404 page |
| Backup of source files | Git history on GitHub (`github.com/YussufSmailov/personal-website`), tagged releases `v1.0.0` / `v1.0.1`, plus a local working copy |
| Supply chain | Zero runtime dependencies; dev dependencies pinned to exact versions in `package.json` and `package-lock.json` |
