# T7 — Repository, AI Workflow and Agentic Code Review

## 1. Tools and models
| Role | Tool | Model (visible in session) |
|---|---|---|
| Main vibe-coding agent | Claude Code desktop app ("Code" tab), with file, shell, git, GitHub CLI and browser tools | Claude Opus 5.5 (`claude-opus-5-5`) |
| Code-review agent | Claude Code sub-agent (general-purpose), read-only instructions | Claude Opus 5.5 |
| Translation-review agent | Claude Code sub-agent (general-purpose), read-only instructions | Claude Opus 5.5 |
| Verification | Puppeteer-core + Google Chrome, axe-core, html-validate, `git grep`, manual review | — |

## 2. Preserved AI exchanges
All exchanges are preserved with **exact prompts and complete responses** in `03_AI_Evidence.pdf` (generated from the exported Claude Code session transcript). Summary:

| # | Phase | Prompt (who → whom) | Output used | Problems found | Changes made |
|---|---|---|---|---|---|
| 1 | Planning | Author → Claude Code: full TSIS brief + biography + assignment PDF | Requirements baseline, plan, 4 clarifying questions | Agent planned a PHP contact form not asked for | Questioned in #3 |
| 2 | Implementation | Author's answers (major = Information Systems, public GitHub, own InfinityFree registration, professor unnamed) | Design system, i18n engine, 7 pages, KK/RU/IT dictionaries — **first usable output** (`v0.1-first-output`) | PHP back end added | Removed after #3/#4 |
| 3 | Change request | Author: "do not use the php" | Agent removed PHP, asked how contact should work | — | Follow-up question |
| 4 | Clarification / refactoring | Author: "we don't need a back end or authentication, just a beautiful site, like Andrej Karpathy's" | Static contact page, privacy statement, requirements updated, docs, UML, wireframes | — | Design decision D-01 |
| 5 | Testing & debugging | Test runner output → agent (agentic loop) | 20 automated tests; 9 defects found and fixed | 2 were test bugs, not product bugs | Defect log DEF-01…09 |
| 6 | Review (code) | Agent → review sub-agent (context-engineered prompt with requirement IDs, repo map, constraints) | 16 findings R-1…R-16 | See §3 | See §3 |
| 7 | Review (translations) | Agent → translation sub-agent | ~33 findings for KK/RU/IT with ratings 4 / 4.5 / 4 | — | 14 must-fix + several style items applied |
| 8 | Refactoring | Review reports → agent | Fixes committed as `f37d12c`, privacy clean-up `26a2e8c` | History rewrite needed for privacy | History rewritten and force-pushed after the author's explicit approval |

### Context engineering
Prompts given to agents always contained: the goal, the **repository map**, links to `docs/01_requirements.md` (requirement IDs), `AGENTS.md` constraints (static only, no inline scripts, privacy rules), the files to read and the exact output format. The persistent instruction file `AGENTS.md` makes the same context available to any future agent.

## 3. Agentic code review — decisions (verified by me)

Every important finding was checked against the code before acting.

### Accepted (fixed)
| ID | Finding | Verification | Fix / evidence |
|---|---|---|---|
| **R-1** (high) | Private values (full DOB, GPA, professor's name) were present in public-repo docs and in test patterns | Confirmed with `grep` over the repository | Values removed from docs; tests read them from an untracked local file; TC-15 now scans every tracked file; Git history rewritten locally (`git filter-branch`) — commit `26a2e8c` |
| **R-3** | "120+" on Home contradicted "up to 120" on Experience | Confirmed; author's brief says "up to 120" | All languages now say "up to 120" |
| **R-4** | "PHP" chip on the website project; "professionally" vs "trained" wording | Confirmed | PHP chip removed; football wording aligned with the brief ("played professionally for a club") |
| **R-5** | Skip link on the 404 page navigated to `/#main` because of `<base href="/">` | Reproduced in Chrome | `<base>` removed; 404 page uses root-absolute URLs; dictionaries resolved relative to `boot.js`; new assertion in TC-09 |
| **R-6** | Hard-coded "rd" suffix showed "3rd курс" in RU/KK/IT (also found independently by the translation reviewer) | Confirmed on screenshot | New key `home.stat1Suffix` ("rd" / "" / "" / "°") |
| **R-7** | Gradient text (name, big numbers) below 3:1 contrast in light theme; axe cannot measure gradients | Contrast computed manually (1.5–2.1:1) | New `--text-grad` token with ≥ 4.5:1 stops in light theme |
| **R-8** | Light-theme focus ring only 2.1:1 | Computed | Ring uses `--sky` (#0e6f8a, ≈ 5:1) |
| **R-12** | Unused `data-i18n-html` → `innerHTML` path | `grep` found no usage | Removed; only `textContent` remains |
| **R-13** | Unused `.ornament`, `@keyframes draw`; `.hint` undefined | Confirmed | Removed / defined |
| **R-15** | Mobile nav invisible without JS; Tab could leave the open menu | Confirmed with JS disabled at 375 px | `.no-js` styles show the nav; menu closes when focus leaves it |
| **R-16** | Quote attribution inside `<blockquote>` | Confirmed | `<figure>` + `<figcaption>` |

### Corrected (accepted in a modified form)
| ID | Suggestion | What I did instead and why |
|---|---|---|
| **R-9** | Add a pause control for all endless animations | The typing roles now run **one cycle and stop** on the first role, and the animated span is `aria-hidden` with a static screen-reader sentence. The slow ring rotation and floating chips are decorative, under 1 rpm and disabled by `prefers-reduced-motion`, so a separate pause button was judged unnecessary UI. |
| **R-11** | Add Apache 2.2 fallbacks and `text/javascript` expiry | Added the `text/javascript` expiry line; did **not** add 2.2 fallbacks (InfinityFree runs Apache 2.4-compatible servers; this is confirmed in deployed check D-06 — a 500 error would show immediately). |

### Rejected (with reasons)
| ID | Suggestion | Reason for rejection |
|---|---|---|
| **R-2** | Remove the birth year (2006) from the timeline | The full date of birth is omitted; a birth year with a city is not a private identifier under the assignment rules, and the author's brief explicitly gives it. Kept, but flagged for the author's final decision. |
| **R-6 (part)** | Translate the decorative ring text "STUDENT · TUTOR · ENGINEER · ALMATY · KBTU" | It is `aria-hidden` decoration in a circular layout whose length is tuned to the circle; translations of different lengths would break the ring. Treated as a graphic, like a logo. |
| **R-14** | Inject the cache-busting version through a `data-` attribute | Over-engineering for a 7-page site; the version is changed in two documented places. The "missing files" part was already outdated: `tests/screenshots.mjs` and this document were created while the review was running (verified with `ls`). |
| **R-10** | "CSP/.htaccess never tested for real" | Not rejected in substance — it is valid; it can only be done after deployment and is recorded as deployed checks D-01…D-06 in `06_testing_security.md`. |

## 4. Translation review — decisions
Applied (examples): Italian "al/del KBTU" → "alla/della KBTU" (≈12 keys); unified "studenti dell'ultimo anno"; Kazakh genitive in `edu.subjLead`, dative in `con.openTitle/open3`, calques in `fut.mapText`, `exp.f1Text`; "АТИМ" → "SITE"; Russian missing dashes (`con.lead`, `fut.r2a`), "Учеников-наставляемых" → "Подготовленных учеников", calque "смотреть вечера", "AI/ИИ" unified to "ИИ", "Заявление" → "Политика конфиденциальности".
Not applied: Kazakh `home.t1Text` partially reworded differently; Italian "centro educativo" kept (understandable, consistent across pages).

## 5. Repository
- GitHub: `https://github.com/YussufSmailov/personal-website` (public), branch `main`.
- Meaningful commits (one logical change each, message explains *why*), tags `v0.1-first-output` and `v1.0.0` (release).
- `README.md` (how to build, test, deploy), `AGENTS.md` (scope, commands, conventions, acceptance criteria), `LICENSE` (MIT), diagram sources in `docs/diagrams/*.mmd`.
