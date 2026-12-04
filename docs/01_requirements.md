# T1 — Requirements Baseline and Agile Plan

Project: **Vibe-Coded Personal Website of Yussuf Smailov**
Course: Software Engineering — TSIS #01 (KBTU, School of Information Technology and Engineering)
Baseline version: 1.0 — written **before** any code was generated.

## 1. Vision

A fast, original, four-language (English, Kazakh, Russian, Italian) personal website that presents Yussuf Smailov as a third-year KBTU Information Systems student, a History of Kazakhstan tutor and a future Software / AI engineer and university teacher. Published on InfinityFree over HTTPS.

## 2. Target audience and user goals

| Audience | What they want | Success signal |
|---|---|---|
| Course teacher / teaching assistants (primary) | Verify that all required content and engineering evidence exist | Finds education, subjects, plans and contact in < 1 minute, in any language |
| Recruiters / internship mentors | Understand skills, studies and ambitions | Reads Projects and Future pages, uses contact form |
| Students and parents (tutoring) | Learn about the tutor's teaching approach | Reads Experience page in Kazakh or Russian |
| Friends and classmates | Personal interests (football, food) | Browses on a phone |

## 3. Scope

**In scope:** Home, Education, Experience (teaching, achievements, extracurricular, hobbies), Projects & skills, Future plans, Contact links + privacy statement, custom 404 page; language switcher (EN/KK/RU/IT) on every page; light/dark theme; animations that respect reduced-motion; deployment on InfinityFree with HTTPS. The site is **fully static** (decision of the author at Checkpoint #01 — see iteration log).

**Out of scope / exclusions:** any back end (PHP, database), contact forms that store data, user accounts and authentication (no private area is needed, so no login page is shipped — a cosmetic login would earn no credit and add risk); blog/CMS; analytics/trackers; payment; publishing grades, GPA, documents, phone number, home address, date of birth; photos of other people; club/brand logos.

## 4. Constraints

- C-01 Hosting: InfinityFree free plan + free subdomain only (no purchases). No Node runtime; `mail()` unavailable.
- C-02 Static only: plain HTML5, CSS3 and vanilla JavaScript uploaded as-is through File Manager/FTP; no server-side code (author's decision).
- C-03 Deadline: 06 Dec 2026 23:59:59.
- C-04 Individual work; all text must be truthful and approved by the author.
- C-05 Free tooling only (Claude Code within existing plan, GitHub free).

## 5. Risks

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-01 | Machine/AI translation into Kazakh or Italian is inaccurate | M | H | Separate agent review of translations + author review; terminology glossary kept consistent |
| R-02 | InfinityFree outage / IP unreachable / SSL provisioning delay | M | H | Keep a zipped release + Git backup; static pages work without PHP |
| R-03 | Oversharing personal data | M | H | Content classification table (T2); no DOB, GPA, phone, address |
| R-04 | AI generates fabricated achievements | M | H | Every claim traced to the author's brief; review checklist |
| R-05 | Visitors cannot reach the author without a form | M | L | Professional links (GitHub) on Contact page and in every footer |
| R-06 | Kazakh letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і) not rendered by font | L | M | Fonts with Cyrillic-Extended subset; UTF-8 everywhere; tested on deployed site |

## 6. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The site shall provide six main pages: Home, Education, Experience, Projects, Future, Contact, plus a 404 page. | Must |
| FR-02 | Every page shall have a persistent header with navigation to all main pages and an indication of the current page. | Must |
| FR-03 | Every page shall offer a language selector for English, Kazakh, Russian and Italian; switching keeps the visitor on the same page. | Must |
| FR-04 | The selected language shall be remembered between pages and visits and may be set by the `?lang=` URL parameter. | Must |
| FR-05 | All visible text, navigation labels, buttons, form validation messages, page `<title>` and meta description shall be translated. | Must |
| FR-06 | The Education page shall present KBTU, the major/school (SITE), the previous high school (School No. 113, Altyn Belgi) and completed subjects with short accurate descriptions. | Must |
| FR-07 | The Experience page shall present tutoring work, achievements, extracurricular activities and hobbies (football, food). | Must |
| FR-08 | The Projects page shall present projects/evidence of skills, linking only to safe public resources. | Must |
| FR-09 | The Future page shall present career and study plans. | Must |
| FR-10 | The Contact page shall provide professional contact links (opening in a new tab, announced to screen readers) without exposing a personal email or phone. | Must |
| FR-11 | The Contact page shall include a short privacy statement. | Must |
| FR-12 | The visitor shall be able to switch between light and dark themes; the choice is remembered. | Should |
| FR-13 | Unknown URLs shall show a friendly translated 404 page with a link back home. | Should |
| FR-14 | The Home page shall show a chronological timeline of the author's path. | Could |

## 7. Non-functional requirements

| ID | Category | Requirement / measurable criterion |
|---|---|---|
| NFR-01 | Responsiveness | Layout works without horizontal scrolling from 320 px to 1920 px wide; navigation collapses to a menu below 860 px. |
| NFR-02 | Usability | Any main page is reachable in ≤ 1 click from any other; language switch in ≤ 2 clicks on mobile. |
| NFR-03 | Accessibility | WCAG 2.1 AA intent: semantic landmarks, skip link, alt text, visible focus, keyboard-operable menu, contrast ≥ 4.5:1, `prefers-reduced-motion` honoured; 0 critical axe-core violations. |
| NFR-04 | Privacy | No date of birth, GPA/grades, phone, address, documents or third-party trackers; the author's email address is not printed on the site. |
| NFR-05 | Security | HTTPS only (redirect), security headers incl. strict Content-Security-Policy via `.htaccess`, no inline scripts/styles, no server-side code or data storage (minimal attack surface), no secrets in repository, `rel="noopener noreferrer"` on external links. |
| NFR-06 | Performance | Total page weight (excluding web fonts) < 300 KB; no framework; Lighthouse performance ≥ 90 on desktop. |
| NFR-07 | Maintainability | Content separated from presentation: all strings in `assets/i18n/*.js`; one shared CSS and JS file; conventions in AGENTS.md. |
| NFR-08 | Compatibility / i18n | Works in current Chrome, Safari, Firefox, Edge; UTF-8 and correct `lang` attribute for each language. |

## 8. User stories and acceptance criteria

**US-01 — Language choice.** As a Kazakh-speaking parent, I want to read the site in Kazakh so that I fully understand the tutor's background.
- AC-01 Given I am on any main page, When I select "ҚАЗ", Then all visible text, the page title and `<html lang>` change to Kazakh without leaving the page.
- AC-02 Given I chose Russian earlier, When I open another page or return later, Then the site is shown in Russian.

**US-02 — Navigation.** As a teacher, I want clear navigation so that I can check every required section quickly.
- AC-03 Given I am on any page, When I use the header navigation, Then I reach any main page in one click and the current page is highlighted.
- AC-04 Given I open a non-existing URL, When the server responds, Then I see a translated 404 page with a link home.

**US-03 — Education.** As a recruiter, I want to see university, major, school and completed subjects so that I understand the candidate's foundation.
- AC-05 Given I open Education, When the page loads, Then KBTU, SITE, current year, School No. 113 with Altyn Belgi and at least eight completed subjects with descriptions are visible.

**US-04 — Mobile.** As a student browsing on a phone, I want the site to fit my screen so that I can read it comfortably.
- AC-06 Given a 375 px wide screen, When I open any page, Then there is no horizontal scroll and the menu button opens an accessible menu containing navigation and the language selector.

**US-05 — Contact.** As a recruiter, I want a clear way to contact the author so that I can offer an internship.
- AC-07 Given I open Contact in any language, When the page loads, Then professional links and a privacy statement are visible and fully translated.
- AC-08 Given I activate an external link, When it opens, Then it opens in a new tab with `rel="noopener noreferrer"` and screen readers announce "opens in a new tab".

**US-06 — Accessibility.** As a keyboard or screen-reader user, I want to use the site without a mouse so that I get the same information.
- AC-09 Given I press Tab on page load, When the skip link appears and I activate it, Then focus moves to the main content; all interactive elements have visible focus.
- AC-10 Given I have "reduce motion" enabled, When pages load, Then reveal and typing animations are disabled.

**US-07 — Privacy.** As the author, I want only approved data published so that my privacy is protected.
- AC-11 Given the deployed site, When the source and pages are inspected, Then no DOB, GPA, phone, address, or personal email appears, and a privacy statement is present.

**US-08 — Theme.** As a visitor reading at night, I want a dark theme so that the page is comfortable to read.
- AC-12 Given I toggle the theme, When I navigate to another page, Then the chosen theme persists.

## 9. Prioritised backlog and iterations

| Rank | Item | Stories / reqs | Iteration |
|---|---|---|---|
| 1 | Page skeleton, shared header/footer, navigation, 404 | US-02, FR-01, FR-02, FR-13 | It-1 |
| 2 | i18n engine + EN/RU/KK/IT dictionaries | US-01, FR-03–FR-05 | It-1 |
| 3 | Education, Experience, Future, Projects content | US-03, FR-06–FR-09 | It-1 |
| 4 | Responsive layout + mobile menu | US-04, NFR-01 | It-1 |
| 5 | Contact links + privacy statement | US-05, US-07, FR-10, FR-11 | It-2 |
| 6 | Accessibility hardening, reduced motion | US-06, NFR-03 | It-2 |
| 7 | Theme toggle, timeline, animations | US-08, FR-12, FR-14 | It-2 |
| 8 | Security headers, HTTPS redirect, deployment | NFR-05, T8 | It-2 |

**Iteration 1 (MVP, local):** items 1–4. Review checkpoint: Checkpoint #01–#03.
**Iteration 2 (quality & launch):** items 5–8 + test execution, agentic review and fixes. Review checkpoint: Checkpoint #04–#05.

Changes after each checkpoint are recorded in the report (section "Iteration log").
