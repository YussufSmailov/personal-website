# Iteration log and supervision checkpoints

## Iterations
| Iteration | Backlog items | Delivered | Evidence |
|---|---|---|---|
| **It-1 — MVP (local)** | 1 Skeleton/nav/404 · 2 i18n engine + 4 languages · 3 content pages · 4 responsive layout | 7 pages, layout generator, i18n engine, KK/RU/IT dictionaries, light/dark theme, animations | tag `v0.1-first-output` (commit `f39fceb`), screenshots |
| **It-2 — Quality & launch** | 5 Contact + privacy · 6 Accessibility · 7 Theme/timeline polish · 8 Security headers + deployment | static contact page, privacy statement, 20 automated tests, 9 defects fixed, agentic code + translation review applied, HTTPS deployment | tag `v1.0.0`, `docs/evidence/*`, deployed checks |

## Changes after each checkpoint
| Checkpoint | Prepared for review | What changed afterwards | Teacher feedback |
|---|---|---|---|
| #01 Requirements approval | Scope, public/private content table, 8 user stories, 12 AC, prioritised backlog | **Author decision: no back end, no form, no authentication** ("a beautiful static site, like Andrej Karpathy's"). FR-10, US-05, AC-07/08, NFR-05, C-02 rewritten; PHP removed | *(to be filled in by the author)* |
| #02 Design approval | Sitemap, wireframes (desktop + mobile), sequence/component/class diagrams, multilingual plan | Animation delays moved from inline styles to classes (strict CSP, D-05); `<base>` for 404 later replaced by absolute URLs (review R-5) | *(to be filled in)* |
| #03 Prototype review | First local version, repository structure, risks R-01…R-06 | Visual fixes DEF-08/09; GitHub repository created and pushed | *(to be filled in)* |
| #04 Quality review | Traceability, 20 executed tests, defects, agentic review | 5 product defects + 2 test defects fixed; 11 review findings accepted, 2 corrected, 3 rejected; privacy clean-up of repo history; translation corrections | *(to be filled in)* |
| #05 Launch review | Public URL, final evidence, reflection, demo | Deployed checks D-01…D-06; release tag `v1.0.0` | *(to be filled in)* |
