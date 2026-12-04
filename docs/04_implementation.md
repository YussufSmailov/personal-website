# T4 — Vibe-Coded Implementation

## Tool and model
- **Vibe-coding platform:** Claude Code (Anthropic) — desktop app, "Code" tab, agentic mode with file, shell and browser tools.
- **Model:** Claude Opus 5.5 (`claude-opus-5-5`), visible in the session.
- **Supporting agents:** two Claude sub-agents (general-purpose) for code review and translation review (T7).
- **Date:** 4 December 2026.

## Exact initial prompt
The complete first prompt (written in Russian, with the author's brief in English) is preserved word-for-word in `03_AI_Evidence.pdf`, exchange #1. It contained: the assignment PDF (55 slides) as context, the requirement for EN/KK/RU/IT, the request for a "very beautiful" site, and the author's biography (education, subjects, tutoring, football, food, teacher, future plans).

Context engineering used instead of a vague prompt: the agent first read all 55 assignment slides, wrote the requirements baseline (`docs/01_requirements.md`) **before** generating code, asked four clarifying questions (major, GitHub visibility, hosting account, how to name the professor), and kept `AGENTS.md` as the persistent instruction file.

## First usable output
Tagged in Git as **`v0.1-first-output`** (commit `f39fceb`): 7 static pages, shared layout generator, i18n engine, complete KK/RU/IT dictionaries (291 keys) and the translation checker. Screenshot of that state: report Figure "first output" (home page, 1440 px).

## Implementation summary
| Layer | Files | Notes |
|---|---|---|
| Semantic HTML | `src/pages/*.html` → `site/*.html` | Landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, sections with `aria-labelledby`, lists for lists, `ol` for timeline/roadmap |
| Maintainable CSS | `site/assets/css/style.css` (~480 lines) | Design tokens on `:root` and `[data-theme=dark]`, reusable components, mobile-first breakpoints 1080/860/600 px, reduced-motion block, print styles |
| JavaScript | `boot.js` (63 lines), `main.js` (~240 lines) | Vanilla ES5-compatible IIFEs, no globals except `window.I18N` and boot helpers, every storage access in `try/catch` |
| Content separation | `site/assets/i18n/*.js`, `src/pages` | Text keyed by `data-i18n`; layout in `tools/build.mjs`; styling only in CSS |

## Inspection and clean-up of generated code
| Check | Finding | Action |
|---|---|---|
| Unused code | Contact-form JS (`initContactForm`), form CSS, `.meter` styles, `contact.php`, `private/` store left after the "no back end" decision | Removed; `grep` confirms no references |
| Placeholder text | None left (`grep -ri "lorem\|todo\|placeholder" site` → 0) | — |
| Fabricated claims | The author brief contained a GPA and full date of birth; AI-written project cards could overstate | GPA/DOB never published (TC-15 scans for them); projects labelled "course work"; no skill percentages; items the author must confirm listed in the reflection |
| Exposed secrets | None (TC-16 scans all tracked files) | — |
| Dependencies | Runtime: **0**. Dev only: puppeteer-core, axe-core, html-validate (for tests) | `package.json` keeps them as `devDependencies`; `node_modules` ignored by Git |
| Inline styles/scripts | Animation delays initially used `style="--d:.08s"` | Replaced with `.d1`–`.d5` classes so CSP can forbid inline styles |
