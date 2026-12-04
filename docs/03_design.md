# T3 — Software Design and UML

## 1. Architecture

A **static multi-page website** (no server-side code, no database). Seven HTML pages share one stylesheet and two scripts. The repository separates **source** (`src/pages`, `tools`) from the **deployable release** (`site/`), which is uploaded as-is to InfinityFree `htdocs`.

```
TSIS/
├── src/pages/*.html        page content only (<main> body), English source text
├── tools/build.mjs         wraps pages in shared <head>, header, footer → site/*.html
├── tools/i18n-check.mjs    translation completeness check, writes docs/i18n/en.json
├── site/                   ← release uploaded to InfinityFree
│   ├── index.html, education.html, experience.html, projects.html,
│   │   future.html, contact.html, 404.html
│   ├── .htaccess           HTTPS redirect, CSP + security headers, ErrorDocument 404
│   ├── robots.txt
│   └── assets/
│       ├── css/style.css   design tokens, layout, components, motion, responsive, print
│       ├── js/boot.js      runs in <head>: language + theme detection, dictionary loading
│       ├── js/main.js      i18n engine, header/menu, theme, animations
│       ├── i18n/kk.js ru.js it.js   dictionaries (English lives in the HTML)
│       └── img/favicon.svg
├── tests/                  automated tests (Puppeteer + axe-core + html-validate)
└── docs/                   requirements, ethics, design, diagrams, test evidence
```

Diagrams (editable Mermaid sources in `docs/diagrams/`):

| Diagram | File | Purpose |
|---|---|---|
| Sitemap | `sitemap.mmd` | Pages and navigation |
| **Sequence diagram** | `sequence-language-switch.mmd` | Page load and language switching |
| **Component diagram** | `components.mmd` | Build-time and run-time components |
| **Class diagram** | `class-diagram.mmd` | Logical JavaScript modules |
| Wireframes | `docs/wireframes/wireframes.html` (+ PNG) | Low-fidelity desktop and mobile layouts |

## 2. Page / component structure

Every page = **shared layout** (skip link → sticky header with nav, language switch, theme toggle → `<main id="main">` → footer) + **page content** built from a small set of reusable CSS components: `page-hero`, `card`, `grid-2/3/4`, `split`, `timeline`, `stats`, `chip-list`, `list-check`, `roadmap`, `cta-band`, `link-list`.

## 3. Navigation

- Header navigation with the six main pages on every page; the current page has `aria-current="page"` (styled as a dark pill).
- Below 860 px the navigation and language switcher collapse into a menu button (`aria-expanded`, `aria-controls`, closes on Escape / link click / resize).
- Footer repeats all page links plus GitHub and the privacy statement.
- Unknown URLs → `.htaccess` `ErrorDocument 404 /404.html`; the 404 page uses root-absolute links and `boot.js` resolves dictionaries relative to itself, so it works at any depth (an earlier `<base href="/">` broke the skip link — review R-5).

## 4. Language-switching mechanism

1. **English is the source language and lives in the HTML**, so the site is complete and indexable even without JavaScript.
2. Every translatable node carries a stable key: `data-i18n="edu.s7"` (text), `data-i18n-attr="aria-label:ui.menu"` (attributes), including `<title>` and `<meta name="description">`.
3. `boot.js` (synchronous, in `<head>`) chooses the language: `?lang=` parameter → saved choice in `localStorage` → browser language → English. It sets `<html lang>` immediately and loads only the needed dictionary (`assets/i18n/<code>.js`). Content is hidden for at most 1.5 s to prevent a flash of English.
4. `main.js` stores the English originals, then swaps every key. Switching languages updates text, attributes, title, meta description, `html[lang]`, `aria-pressed` on the language buttons, the URL (`history.replaceState`) and all internal links (`?lang=xx`), so the choice survives even if storage is blocked. A polite `aria-live` message announces the change.
5. `tools/i18n-check.mjs` fails the build if any key is missing or empty in Kazakh, Russian or Italian.

## 5. Storage approach

No server storage at all. The only persisted data are two **localStorage** entries in the visitor's own browser: `ys-lang` and `ys-theme`. All reads/writes are wrapped in `try/catch` so private mode or blocked storage only disables remembering, never the site. Content is stored as static files in Git (GitHub) — the repository is also the backup.

## 6. Design decisions and trade-offs

| ID | Decision | Alternatives | Trade-off / reason |
|---|---|---|---|
| **D-01** | **Fully static site, no PHP/back end, no contact form** (author's decision at Checkpoint #01) | PHP form storing messages; third-party form service | + no attack surface, no personal data stored, no spam, works on any host, faster. − visitors contact via GitHub links only; no message inbox. |
| **D-02** | **Client-side i18n with English in HTML + per-language JS dictionaries** | 4 separate copies of every page (`/kk/index.html` …); JSON + `fetch` | + one HTML file per page (no duplication of structure), English works without JS, dictionaries reviewable side by side, `file://` works (no `fetch`). − other languages need JavaScript; search engines mostly index English; dictionary must be kept in sync (mitigated by `i18n-check`). |
| **D-03** | **Build-time layout generator (`tools/build.mjs`)** instead of copy-pasted headers or JS-injected headers | Hand-copied header in 7 files; header injected by JS at run time | + single source of truth, output is still plain HTML (no build needed on the host), navigation works without JS. − one extra step for the developer (`npm run build`). |
| **D-04** | **No CSS framework; hand-written CSS with design tokens**; fonts from Google Fonts | Bootstrap / Tailwind CDN; self-hosted fonts | + ~25 KB CSS, unique look (assignment forbids similar sites), full control of dark theme. Google Fonts: + Cyrillic-Extended subsets with all Kazakh letters, caching; − Google receives visitor IP (disclosed in privacy statement). |
| **D-05** | **Strict Content-Security-Policy, no inline scripts or styles** | Allow `'unsafe-inline'` | + blocks injected scripts; − animation delays had to move from inline `style` attributes into utility classes (`.d1`–`.d5`). |
| **D-06** | **Original inline SVG illustrations instead of photos** | Personal photo, stock images | + no copyright risk, no private photos, tiny size, theme-aware. − less personal than a real photo. |

## 7. Reused components and licences

| Component | Use | Licence |
|---|---|---|
| Google Fonts: Unbounded, Onest, Cormorant Garamond | Typography | SIL Open Font License 1.1 |
| GitHub mark (Octicons path) | Link icon | GitHub logo usage guidelines |
| Puppeteer-core 23 (dev only) | Automated browser tests and screenshots | Apache-2.0 |
| axe-core 4.10 (dev only) | Accessibility tests | MPL-2.0 |
| html-validate 8 (dev only) | HTML validation | MIT |
| Mermaid (report rendering only) | Diagrams | MIT |

No runtime JavaScript library is shipped to visitors. Project code: MIT licence (`LICENSE`).
