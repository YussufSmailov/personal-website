# T2 — Content, Privacy and Ethical Review

## 1. Content inventory (all four languages)

Every page exists in **English (source, in HTML)**, **Kazakh**, **Russian** and **Italian** (dictionaries in `site/assets/i18n/`). The automated check `node tools/i18n-check.mjs` confirms **276 / 276 keys** are present in each language. The full English inventory with every key is generated to `docs/i18n/en.json`.

| Page | Sections | Keys | EN | KK | RU | IT |
|---|---|---|---|---|---|---|
| Shared layout | skip link, header nav, language switch, theme toggle, footer | 23 | ✔ | ✔ | ✔ | ✔ |
| Home (`index.html`) | hero, rotating roles, stats, about, timeline, "right now", CTA | 66 | ✔ | ✔ | ✔ | ✔ |
| Education | KBTU/SITE/major, School No. 113 + Altyn Belgi, 9 completed + 1 current subject, mentor | 55 | ✔ | ✔ | ✔ | ✔ |
| Experience | tutoring work, 4 achievements, 3 extracurricular, football/Barça/UCL, laghman/doner | 55 | ✔ | ✔ | ✔ | ✔ |
| Projects | 4 projects, 4 skill groups, "how I work" | 47 | ✔ | ✔ | ✔ | ✔ |
| Future | 2 career roads, 5-step roadmap, CTA | 37 | ✔ | ✔ | ✔ | ✔ |
| Contact | links, "open to", privacy statement | 18 | ✔ | ✔ | ✔ | ✔ |
| 404 | message, link home | 5 | ✔ | ✔ | ✔ | ✔ |
| Page metadata | `<title>` + meta description for 7 pages | 14 | ✔ | ✔ | ✔ | ✔ |

*(Counts include page metadata; a few keys such as `home.ctaButton` are shared between pages.)*

### Sources and owners of every visual / external item

| Item | Where | Source | Owner / licence |
|---|---|---|---|
| Portrait illustration (YS monogram over Almaty mountains) | Home | Hand-written inline SVG created for this project | Yussuf Smailov, MIT (repo licence) |
| Rotating text ring, ornament, medal, football, pitch, laghman, doner drawings | Home, Education, Experience | Hand-written inline SVG created for this project | Yussuf Smailov, MIT |
| UI icons (arrow, map pin, cap, book, code, users, star, sun, moon, etc.) | All pages | Hand-drawn inline SVG paths in a "Feather-like" stroke style written for this project (no icon library copied) | Yussuf Smailov, MIT |
| GitHub mark | Contact | GitHub Octicon "mark-github" path | GitHub, Inc. — used only to link to GitHub, per GitHub logo guidelines |
| Favicon | All pages | `assets/img/favicon.svg`, created for this project | Yussuf Smailov, MIT |
| Fonts: Unbounded, Onest, Cormorant Garamond | All pages | Google Fonts CDN | SIL Open Font License 1.1 |
| Emoji 👋 ⚽ | Home | Rendered by the visitor's operating-system emoji font | System font vendor |
| Club names "FC Barcelona", "UEFA Champions League", player "Lionel Messi" | Experience | Plain text mention of a fan's preference | No logos, crests or photos used (trademark-safe) |
| Photographs | — | **None published.** No photo of the author or other people | — |
| Certificates / documents | — | **None published** (assignment rule) | — |

## 2. Classification of personal details

| Detail | Classification | Reason |
|---|---|---|
| Full name (Yussuf Smailov) | **Public** | Needed to identify the author |
| City (Almaty) | **Public** | General, not an address |
| University, school (SITE), major (Information Systems), year (3rd) | **Public** | Required content |
| High school (School No. 113) and graduation year 2024 | **Public** | Required content; school is a public institution |
| Altyn Belgi medal | **Public** | Achievement, no document shown |
| Completed subjects | **Public** | Required content, described without grades |
| Job: History of Kazakhstan tutor at "an educational centre" | **Public** (centre name **omitted**) | Centre has not approved being named |
| "Most maximum scores among the centre's tutors" | **Public** | Author's own claim; no student names or scores |
| Hobbies, favourite club/player, food | **Public** | Harmless personal interests |
| GitHub profile | **Public** | Professional link chosen by the author |
| Full date of birth | **Omitted** | Private identifier; only the birth **year** appears in the timeline |
| GPA and any grades | **Omitted** | Assignment forbids grades |
| Personal email, phone, home address | **Omitted** | Not needed; contact via professional link |
| Documents (diploma, medal certificate, ID) | **Omitted** | Assignment forbids documents |
| Students' names, results, photos | **Omitted** | Third-party personal data (minors) |
| Professor's name | **Omitted** — referred to as "my Software Engineering professor" | Information about another person; author chose not to publish a name |
| Private photos | **Omitted** | No authenticated area exists, so no restricted content is stored at all |

## 3. Privacy and ethical risk assessment

| Risk | Assessment | Mitigation in this project |
|---|---|---|
| **Oversharing** | Personal sites tempt authors to publish DOB, GPA, phone and photos that enable profiling or social engineering. | Classification table above; DOB/GPA/phone/address/documents omitted; no photos; no tracking; static site with **no data collection**. |
| **Copyright** | AI tools and image searches can introduce copyrighted logos, photos or text. | All illustrations are original inline SVG; no club crests or player photos; fonts under OFL; no copied text — all prose was written from the author's own brief. Reused components listed with licences (see design doc §6). |
| **False claims** | AI-generated text can "improve" a CV with invented awards, projects or percentages. | Every claim traced to the author's brief. AI-suggested additions that were not verifiable were removed or flagged for author approval (see `docs/07_ai_workflow_review.md`). No skill-level bars or invented percentages. Project cards are labelled "course work". |
| **Bias in generated text** | LLM output can be culturally skewed (e.g. calling the UNT a "SAT"), gendered, or more fluent in English than in Kazakh. | Each language reviewed separately; Kazakh terms (Алтын белгі, ҚБТУ, ҰБТ context) kept local; translations reviewed by a separate AI reviewer and by the author; neutral, non-superlative wording ("one of the best, for me"). |
| **Account security** | GitHub and InfinityFree accounts could be hijacked to deface the site. | Strong unique passwords and 2FA on GitHub (author's responsibility); hosting password never stored in the repository or submission; no API keys/secrets exist in the project (`git grep` check in tests). |
| **Third parties** | Mentioning teachers or students without consent. | Professor not named; centre not named; no student data. |
| **Fonts CDN** | Google receives visitors' IP addresses. | Disclosed in the privacy statement; trade-off documented (design decision D-04). |

## 4. Contact method

The Contact page offers **professional links** (GitHub profile and the project repository). No personal email, phone or messenger is printed, and the site has no form or database, so nothing a visitor types is ever stored. The author decided against a back end at Checkpoint #01 ("we only need a beautiful static website, like Andrej Karpathy's"), which also removes the spam and data-retention risks of a form.
