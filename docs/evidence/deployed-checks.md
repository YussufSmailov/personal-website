# Deployed-site checks — https://yussufsmailov.free.nf

Date: 4 December 2026 · Browser: Google Chrome (desktop, via Claude in Chrome) and headless Chrome (Puppeteer) against the **public HTTPS URL**.

| ID | Check | Method | Result |
|---|---|---|---|
| D-01 | Site opens via HTTPS; HTTP redirects to HTTPS | Opened `http://yussufsmailov.free.nf/education.html` in Chrome → ended on `https://yussufsmailov.free.nf/education.html`; valid certificate, `location.protocol = "https:"` | **PASS** |
| D-02 | All pages and assets load | `fetch` of 7 pages, CSS, 2 JS files, 3 dictionaries, favicon, robots.txt from the live site → all **200**; 0 console errors on pages | **PASS** |
| D-03 | Every language on every page | 6 pages × 4 languages (`?lang=en/kk/ru/it`) at 375 px: all 24 return 200, correct `html[lang]` and translated `<title>`; Kazakh letters present on `?lang=kk` pages | **PASS** |
| D-04 | Unknown URL → custom 404 | `/no-such-page` and `/deep/no/such/page.html` → HTTP **404** with the translated custom 404 page; assets load at any depth (root-absolute URLs) | **PASS** |
| D-05 | Mobile layout in the hosted environment | 24 page/language combinations at 375 px: no horizontal scroll. **First run found DEF-10** (rotating ring overflow on Home) → fixed, redeployed, re-checked: 0 overflows | **PASS after fix** |
| D-06 | Security headers / CSP delivered; no CSP violations | Response headers of `/index.html`: `Content-Security-Policy` (as in `.htaccess`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` present; 0 CSP violations in console; `/.htaccess` not downloadable | **PASS** (note: `Strict-Transport-Security` is **not** delivered — stripped by the host's proxy; HTTPS is still enforced by the redirect) |
| D-07 | Cross-browser and real device | Author checked the live site in **Safari on iPhone** (WebKit, mobile, dark theme) and in desktop **Chrome** with the `https://` address bar (Kazakh version); screenshots `19-deployed-https-chrome-kk.png`, `20-deployed-iphone-safari.png` | **PASS** — layout, fonts, Kazakh letters and theme correct |

Observed hosting behaviour: the server is `openresty` (InfinityFree proxy); first visit passes through a JavaScript browser check (`?i=1` redirect); command-line clients without a browser get an empty reply; static files are cached by the host for 30 days (`Cache-Control: max-age=2592000`), so asset URLs carry a version (`?v=1.0.1`).
