# AGENTS.md — instructions for AI coding agents

## Scope
Personal website of Yussuf Smailov (KBTU, Software Engineering TSIS #01). **Static only**: HTML, CSS, vanilla JS. Do **not** add PHP, a back end, a database, forms that store data, authentication, analytics, cookies or npm runtime dependencies. Hosting: InfinityFree (Apache, `.htaccess`).

## Repository map
- `src/pages/*.html` — content of `<main>` for each page (English). **Edit pages here, never in `site/*.html`.**
- `tools/build.mjs` — shared `<head>`, header, footer; page list, titles and meta descriptions.
- `site/assets/css/style.css` — single stylesheet (tokens → base → layout → components → sections → motion → responsive → print).
- `site/assets/js/boot.js` (head, sync) and `site/assets/js/main.js` (deferred).
- `site/assets/i18n/{kk,ru,it}.js` — dictionaries. English is read from the HTML.
- `tests/` — automated tests; `docs/` — engineering evidence.

## Commands
| Task | Command |
|---|---|
| Build pages | `npm run build` |
| Translation check | `npm run check:i18n` |
| HTML validation | `npm run check:html` |
| Tests (server on :8080 required) | `python3 -m http.server 8080 --directory site` then `npm test` |
| Screenshots | `npm run screenshots` |

## Conventions
- Every visible string has a stable key: `data-i18n="<page>.<name>"`; attributes use `data-i18n-attr="attr:key;attr2:key2"`. Prefixes: `meta ui nav footer home edu exp prj fut con nf`.
- Every new key must be added to **all three** dictionaries in natural, reviewed language (no machine-translation leftovers, no English in kk/ru/it unless a proper name).
- **No inline `<script>` or `style=""`** (Content-Security-Policy forbids them). Use utility classes.
- Semantic HTML, one `<h1>` per page, landmarks, `alt`/`<title>` for meaningful SVG, `aria-hidden="true"` for decorative SVG, visible focus, `prefers-reduced-motion` respected.
- External links: `target="_blank" rel="noopener noreferrer"` + translated sr-only "(opens in a new tab)".
- Colours only through CSS custom properties in `:root` / `:root[data-theme="dark"]`.

## Content rules (privacy & truthfulness)
- Never publish: date of birth, GPA/grades, phone, address, personal email, documents, names of students, the professor's name, the educational centre's name.
- Never invent achievements, numbers, employers or projects. Only facts from the author's brief (`docs/02_content_privacy_ethics.md`).
- No logos, crests or photos of clubs/players; no copyrighted images.

## Acceptance criteria (Definition of Done)
- `npm run check:i18n` → PASS; `npm run check:html` → 0 errors; `npm test` → all tests pass, 0 critical/serious axe violations.
- No horizontal scroll at 320–1920 px; menu works with keyboard.
- Acceptance criteria AC-01…AC-12 in `docs/01_requirements.md` remain satisfied.
- Commit messages: imperative, explain *why*, one logical change per commit.
