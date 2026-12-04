# T5 — Multilingual and Accessible Experience

## Languages
| Code | Language | Selector label | Coverage |
|---|---|---|---|
| `en` | English (source) | EN | 276 / 276 keys (in HTML) |
| `kk` | Kazakh | ҚАЗ | 276 / 276 |
| `ru` | Russian | РУС | 276 / 276 |
| `it` | Italian (additional, encouraged) | ITA | 276 / 276 |

Translated: all page content, navigation labels, buttons, `aria-label`s, screen-reader-only texts ("opens in a new tab", "Language changed to …"), the 404 page, every `<title>` and meta description. (The site has no forms, so there are no validation messages — see design decision D-01.)

## Switching without getting lost
- The language switch is in the header of **every** page (in the menu on mobile) and keeps the visitor on the **same page and scroll position**.
- The active language is shown with `aria-pressed="true"` and a gold pill; each button has `lang` and a native-name `title` (Қазақша, Русский, Italiano).
- The choice is remembered (localStorage) and carried in links (`?lang=kk`), so it survives navigation even with storage blocked.

## Consistent terminology
| Concept | EN | KK | RU | IT |
|---|---|---|---|---|
| University | KBTU | ҚБТУ | КБТУ | KBTU |
| School | School of Information Technology and Engineering (SITE) | Ақпараттық технологиялар және инженерия мектебі | Школа информационных технологий и инженерии | Scuola di Tecnologie dell'Informazione e Ingegneria |
| Major | Information Systems | Ақпараттық жүйелер | Информационные системы | Sistemi Informativi |
| Medal | Altyn Belgi | «Алтын белгі» | «Алтын белгі» | Altyn Belgi |
| Subject taught | History of Kazakhstan | Қазақстан тарихы | История Казахстана | Storia del Kazakistan |
| Tutor | tutor | репетитор | репетитор | tutor |

## Encoding and language declaration
- `<meta charset="utf-8">` first in `<head>`, `.htaccess` `AddDefaultCharset UTF-8`.
- `<html lang>` is set before first paint by `boot.js` and updated on every switch; language buttons carry their own `lang`.
- Fonts Unbounded and Onest include the Cyrillic-Extended subset: all Kazakh letters **ә ғ қ ң ө ұ ү һ і** are rendered (TC-04 checks `document.fonts.check` for them; screenshots in the report).

## Translation review
1. Written by the AI agent from the English source with a fixed glossary (above).
2. Reviewed by a **separate translation-review agent** (exchange #5 in `03_AI_Evidence.pdf`); its findings were applied or rejected with reasons (see `docs/07_ai_workflow_review.md`).
3. Final review by the author (native Kazakh/Russian speaker) — any remaining wording changes are the author's responsibility before submission.
4. `tools/i18n-check.mjs` fails if a key is missing/empty and flags strings identical to English.

## Accessibility features
- Skip link, landmarks, logical heading order, `aria-current="page"`, `aria-expanded`/`aria-controls` on the menu button, Escape closes the menu and returns focus.
- Visible focus ring on every control (TC-09), touch targets ≥ 44 × 32 px.
- Meaningful SVG has `role="img"` + translated `<title>`; decorative SVG/emoji are `aria-hidden`.
- Contrast: text-safe gold/sky tokens; axe-core reports **0 serious/critical** issues in 28 runs (EN/KK × light/dark × 7 pages).
- `prefers-reduced-motion`: all animations disabled, content visible immediately (TC-10).
- Works without JavaScript (English content and navigation, TC-20).
