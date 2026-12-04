# Yussuf Smailov — personal website

A four-language (**English · Қазақша · Русский · Italiano**) static personal website, built for **Software Engineering — TSIS #01** at KBTU through a documented vibe-coding workflow with Claude Code.

- **Live site:** see `submission/04_Demo.txt` (InfinityFree, HTTPS)
- **Pages:** Home · Education · Experience · Projects · Future · Contact · 404
- **Stack:** HTML5, CSS3, vanilla JavaScript. No framework, no back end, no cookies, no trackers.

## Quick start

```bash
npm install            # dev tools only (tests, screenshots); the site itself has no dependencies
npm run build          # src/pages/*.html + shared layout → site/*.html
npm run check:i18n     # all keys present in kk / ru / it
npm run check:html     # HTML validation
npm test               # full automated test suite (needs a local server, see below)
```

Local preview (any static server works):

```bash
python3 -m http.server 8080 --directory site
```

Then open http://127.0.0.1:8080. Run `npm test` while the server is running.

## Deploy (InfinityFree)

1. `npm run build && npm run check:i18n && npm test`
2. Upload the **contents** of `site/` (including the hidden `.htaccess`) into `htdocs/` via the InfinityFree File Manager or FTP.
3. Enable the free SSL certificate for the subdomain and open the `https://` URL.

## Project structure

| Path | What |
|---|---|
| `src/pages/` | Page content (English source text with `data-i18n` keys) |
| `tools/build.mjs` | Shared head/header/footer generator |
| `tools/i18n-check.mjs` | Translation completeness check |
| `site/` | Deployable release |
| `site/assets/i18n/` | Kazakh, Russian, Italian dictionaries |
| `tests/` | Puppeteer, axe-core and html-validate tests |
| `docs/` | Requirements, ethics, design, UML (Mermaid), tests, AI workflow, reflection |
| `AGENTS.md` | Instructions for AI coding agents |

## Adding or changing text

1. Edit the English text in `src/pages/<page>.html` (keep the `data-i18n` key).
2. Add/update the same key in `site/assets/i18n/kk.js`, `ru.js`, `it.js`.
3. `npm run build && npm run check:i18n`.

## Licence

Code: MIT (see `LICENSE`). Text and original illustrations © Yussuf Smailov. Fonts: SIL OFL 1.1 (Google Fonts).
