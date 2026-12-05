# T8 — Deployment, Launch Evidence and Reflection

## 1. Deployment
| Item | Value |
|---|---|
| Hosting | InfinityFree free plan (no purchases), hosting account `if0_43614513` |
| Public URL | **https://yussufsmailov.free.nf** (free InfinityFree subdomain) |
| Upload method | InfinityFree File Manager → `htdocs/` (contents of `site/`, including `.htaccess`) |
| HTTPS | Free SSL certificate issued through the InfinityFree dashboard ("SSL Certificates"); `.htaccess` redirects HTTP → HTTPS |
| Release | Git tag **`v1.0.0`** in the public GitHub repository (submitted as the source link); final commit identifier in `04_Demo.txt` |
| Launch date | 4 December 2026 (first deployment), redeployed the same day with fix DEF-10 |
| Repository | https://github.com/YussufSmailov/personal-website |

Deployment steps: `npm run build` → `npm run check:i18n` → `npm test` (20/20) → zip `site/` → upload and extract in `htdocs` → request SSL certificate → run deployed checks D-01…D-06 (`docs/evidence/deployed-checks.md`) → tag release.

### Hosting limitations
- InfinityFree serves a JavaScript "browser check" (`__test` cookie) to new visitors and blocks most non-browser clients, so `curl`-based monitoring and some link checkers see a challenge page instead of the site. Real browsers are unaffected.
- A new free subdomain can take minutes to hours to resolve everywhere (DNS caching); the free SSL certificate also needs time to be issued.
- Free accounts have daily hit/CPU limits and no `mail()` — irrelevant for this static site.
- Custom `.htaccess` headers depend on the host's Apache configuration; the delivered headers are recorded in the deployed checks.
- The site uses Google Fonts; if Google is blocked, system fonts are used.

## 2. Reflection (≈ 590 words)

When I wrote the first prompt, I imagined the result as "a beautiful website about me". What I launched is something different: a small but traceable software product. The biggest change between the first prompt and the launch was not the design — the visual style survived almost unchanged — but everything around it.

The first version produced by Claude Code already looked finished: seven pages, four languages, animations, a dark theme. That was exactly the danger of vibe-coding. It also contained things I had never asked for: a PHP contact form with a message store, invented details such as "regular mock tests", "120+ students" where my real number is "up to 120", and a project card that listed PHP although the final site has no server code at all. I decided that the site must be completely static, and the agent removed the back end, rewrote the contact page and updated the requirements. That decision simplified security more than any header could: there is no input to validate, no data to leak and no spam to filter.

What I verified, and how, became the core of the work. Twenty automated tests in a real Chrome browser check navigation, switching between English, Kazakh, Russian and Italian on every page, persistence of the language, layouts from 320 to 1920 pixels, the mobile menu, links, accessibility with axe-core, keyboard use, reduced motion, error handling and performance. On their first run five tests failed for real reasons: a contrast problem, a one-pixel horizontal scroll caused by a long English word, focus that did not enter the mobile menu, and invalid HTML. Two other failures were bugs in the tests themselves — a lesson that a red test is a question, not a verdict.

The agentic review was the most valuable step. A second agent found that my public repository contained my full date of birth and GPA inside the documentation — exactly what the assignment forbids — although the website itself was clean. My tests had only scanned the website. I removed the values, made the privacy test scan the whole repository and rewrote the Git history. I did not accept every suggestion: I kept my birth year, kept the decorative ring text in English and refused to add a version-injection mechanism to a seven-page site. Writing down why I rejected something made me understand the code better than accepting everything would have.

Translations taught me that "complete" is not the same as "correct". The automatic checker confirmed that all keys existed, but the review found a masculine article for KBTU in Italian, wrong case endings in Kazakh and calques in Russian.

Remaining limitations: languages other than English depend on JavaScript; search engines will mostly index the English text; the site loads fonts from Google; the manual test with another person and a final reading of the Kazakh text by me are still the most important human checks; and the free hosting adds a browser-check page and DNS delays.

The user test with a friend confirmed the tasks work in practice (5 of 5 completed in about three minutes on Edge), but showed that a static contact page with only a GitHub link is not obvious enough — the first thing I would fix is a clear "Write to me" action (DEF-11). The next improvement after that would be pre-rendered language versions (`/kk/`, `/ru/`, `/it/`) generated by the same build script, so every language works without JavaScript and can be indexed, followed by self-hosted fonts and a small blog about vibe-coding for future students.
