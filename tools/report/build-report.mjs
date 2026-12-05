// tools/report/build-report.mjs — assembles 01_Report.html from docs/*.md, screenshots, Mermaid
// diagram sources and test evidence, then prints it to PDF with headless Chrome.
// Usage: node tools/report/build-report.mjs <out.pdf> [aiEvidence.html aiEvidence.pdf]
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { marked } from "marked";
import puppeteer from "puppeteer-core";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const [outPdf, aiHtml, aiPdf] = process.argv.slice(2);
const md = (f) => marked.parse(readFileSync(join(ROOT, f), "utf8"));
const img = (f, cap, cls = "") => `<figure class="${cls}"><img src="${pathToFileURL(join(ROOT, f)).href}" alt="${cap}"><figcaption>${cap}</figcaption></figure>`;
const mermaid = (f, cap) => `<figure class="diagram"><pre class="mermaid">${readFileSync(join(ROOT, f), "utf8").replace(/^%%.*\n/gm, "").replace(/</g, "&lt;")}</pre><figcaption>${cap} — source: <code>${f}</code></figcaption></figure>`;
const demo = existsSync(join(ROOT, "submission/04_Demo.txt")) ? readFileSync(join(ROOT, "submission/04_Demo.txt"), "utf8") : "";
const deployed = existsSync(join(ROOT, "docs/evidence/deployed-checks.md")) ? md("docs/evidence/deployed-checks.md") : "<p><i>Deployed checks pending.</i></p>";
const deployShots = [
  ["15-deployed-home-https", "Launch evidence — deployed home page over HTTPS (headless Chrome)", "half"],
  ["16-deployed-kk-mobile", "Launch evidence — deployed Education page in Kazakh at 375 px (headless Chrome)", "phone"],
  ["17-deployed-404", "Launch evidence — custom 404 page for an unknown URL on the live site", "half"],
  ["18-infinityfree-dashboard", "Launch evidence — InfinityFree dashboard: domain yussufsmailov.free.nf, directory htdocs, account if0_43614513, created 2026-12-04 (author's screenshot)", "half"],
  ["19-deployed-https-chrome-kk", "Launch evidence — live site in desktop Chrome with the https:// address bar, Kazakh version (author's screenshot)", "half"],
  ["20-deployed-iphone-safari", "Launch evidence — live site on the author's iPhone in Safari (WebKit), dark theme (author's screenshot, D-07)", "phone"],
  ["21-usertest-p1-home-kk-edge", "User test P1 — task 1: site switched to Kazakh (Microsoft Edge on Windows 11)", "half"],
  ["22-usertest-p1-subjects-kk", "User test P1 — task 2: completed subjects found (observer note DEF-12: \"1\" wraps to its own line)", "half"],
  ["24-usertest-p1-future-kk", "User test P1 — task 3: future plans / roadmap found", "half"],
  ["25-usertest-p1-contact-kk", "User test P1 — task 4: contact found, but not immediately (participant's comment, DEF-11)", "half"],
  ["23-usertest-p1-experience-dark", "User test P1 — task 5: dark theme + Experience page", "half"],
].filter(([n]) => existsSync(join(ROOT, `docs/screenshots/${n}.png`)));

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>01 Report — Smailov Yussuf — TSIS #01</title>
<style>
@page { size: A4; margin: 16mm 15mm 18mm; }
body { font: 10.5pt/1.5 "Helvetica Neue", Arial, sans-serif; color: #000; }
/* Black-and-white report; screenshots keep their colours, diagrams are grayscale */
.diagram svg { filter: grayscale(1); }
a { color: #000; }
h1 { font-size: 17pt; margin: 0 0 8px; padding-top: 6px; border-top: 3px solid #000; page-break-before: always; }
h2 { font-size: 13pt; margin: 18px 0 6px; } h3 { font-size: 11pt; margin: 14px 0 4px; }
table { border-collapse: collapse; width: 100%; margin: 8px 0 12px; font-size: 8.8pt; page-break-inside: auto; }
tr { page-break-inside: avoid; } td, th { border: 1px solid #999; padding: 4px 6px; vertical-align: top; text-align: left; }
th { background: #e6e6e6; } code { font: 8.6pt Menlo, monospace; background: #f4f4f4; padding: 0 3px; border-radius: 3px; }
pre { white-space: pre-wrap; font: 8.4pt/1.35 Menlo, monospace; background: #f6f6f6; padding: 8px; border-radius: 6px; }
pre.mermaid { background: none; text-align: center; }
figure { margin: 10px 0 14px; text-align: center; page-break-inside: avoid; }
figure img { max-width: 100%; max-height: 225mm; border: 1px solid #ddd; border-radius: 6px; }
figure.half img { max-height: 120mm; } figure.phone img { max-height: 150mm; }
figcaption { font-size: 8.6pt; color: #555; margin-top: 4px; }
.row { display: flex; gap: 10px; align-items: flex-start; } .row figure { flex: 1; }
.cover { height: 255mm; display: flex; flex-direction: column; justify-content: center; }
.cover h1 { border: 0; font-size: 30pt; page-break-before: avoid; } .muted { color: #555; }
.toc li { margin: 3px 0; } blockquote { border-left: 3px solid #000; margin: 8px 0; padding: 2px 12px; color: #444; }
.diagram svg { max-width: 100% !important; max-height: 200mm; }
</style></head><body>
<section class="cover">
  <p class="muted">Kazakh-British Technical University · School of Information Technology and Engineering</p>
  <h1>Vibe-Coded Personal Website</h1>
  <p style="font-size:14pt">Software Engineering — TSIS #01 — <b>01_Report</b></p>
  <p style="font-size:13pt"><b>Smailov Yussuf</b> · Information Systems, 3rd year</p>
  <table style="width:auto;font-size:10pt">
    <tr><th>Public website</th><td>https://yussufsmailov.free.nf</td></tr>
    <tr><th>Repository</th><td>https://github.com/YussufSmailov/personal-website</td></tr>
    <tr><th>Vibe-coding platform</th><td>Claude Code (Anthropic) desktop app · model Claude Opus 5.5</td></tr>
    <tr><th>Languages</th><td>English · Қазақша · Русский · Italiano</td></tr>
    <tr><th>Submission package</th><td>01_Report.pdf · 02 Source: GitHub repository link · 03_AI_Evidence.pdf · 04_Demo.txt</td></tr>
  </table>
  <ol class="toc">
    <li>Iteration log and checkpoints</li><li>T1 Requirements baseline and Agile plan</li><li>T2 Content, privacy and ethical review</li>
    <li>T3 Software design and UML (sitemap, wireframes, diagrams)</li><li>T4 Vibe-coded implementation</li><li>T5 Multilingual and accessible experience (screenshots)</li>
    <li>T6 Testing, security and quality (traceability, 20 tests, defects)</li><li>T7 AI workflow and agentic code review</li><li>T8 Deployment, launch evidence and reflection</li>
  </ol>
</section>

${md("docs/00_iteration_log.md")}
${md("docs/01_requirements.md")}
${md("docs/02_content_privacy_ethics.md")}
${md("docs/03_design.md")}
<h2>Sitemap</h2>${mermaid("docs/diagrams/sitemap.mmd", "Figure 1. Sitemap")}
<h2>Low-fidelity wireframes</h2>${img("docs/wireframes/wireframes.png", "Figure 2. Wireframes: desktop home, mobile home, mobile menu, inner-page template (desktop and mobile)")}
<h2>Sequence diagram — language switching</h2>${mermaid("docs/diagrams/sequence-language-switch.mmd", "Figure 3. Sequence diagram")}
<h2>Component diagram</h2>${mermaid("docs/diagrams/components.mmd", "Figure 4. Component diagram")}
<h2>Class diagram — JavaScript modules</h2>${mermaid("docs/diagrams/class-diagram.mmd", "Figure 5. Class diagram")}

${md("docs/04_implementation.md")}
<h2>First usable output vs. final</h2>
${img("docs/screenshots/01-home-desktop-en-light.png", "Figure 6. Home page, English, light theme, 1440 px (final)", "half")}

${md("docs/05_multilingual_accessibility.md")}
<h2>Screenshots — four languages, two themes, three device sizes</h2>
${img("docs/screenshots/03-home-desktop-kk-dark.png", "Figure 7. Home — Kazakh, dark theme (Kazakh letters ә, ғ, қ, ң, ө, ұ, ү, і rendered)", "half")}
${img("docs/screenshots/04-education-desktop-ru.png", "Figure 8. Education — Russian (full page)")}
${img("docs/screenshots/05-experience-desktop-it.png", "Figure 9. Experience — Italian (full page)")}
${img("docs/screenshots/06-projects-desktop-en-dark.png", "Figure 10. Projects — English, dark theme (full page)")}
${img("docs/screenshots/07-future-desktop-kk.png", "Figure 11. Future — Kazakh (full page)")}
${img("docs/screenshots/08-contact-desktop-ru-dark.png", "Figure 12. Contact with privacy statement — Russian, dark", "half")}
${img("docs/screenshots/09-404-desktop-it.png", "Figure 13. 404 page — Italian", "half")}
<div class="row">${img("docs/screenshots/10-home-mobile-kk.png", "Figure 14. Mobile 375 px — Kazakh", "phone")}${img("docs/screenshots/11-menu-mobile-ru.png", "Figure 15. Mobile menu open — Russian, dark", "phone")}${img("docs/screenshots/13-experience-mobile-en-dark.png", "Figure 16. Mobile — Experience, English, dark", "phone")}</div>
${img("docs/screenshots/14-home-tablet-ru.png", "Figure 17. Tablet 768 px — Russian", "half")}
${img("docs/screenshots/02-home-desktop-en-full.png", "Figure 18. Home — full page, English")}

${md("docs/06_testing_security.md")}
<h1>Test evidence</h1>
${md("docs/evidence/test-results.md").replace("<h1>", "<h2>").replace("</h1>", "</h2>")}
${md("docs/evidence/defects.md").replace("<h1>", "<h2>").replace("</h1>", "</h2>")}

${md("docs/07_ai_workflow_review.md")}
${md("docs/08_deployment_reflection.md")}
<h2>Deployed-site checks</h2>${deployed.replace(/<h1>.*?<\/h1>/, "")}
${deployShots.map(([n, cap, cls]) => img(`docs/screenshots/${n}.png`, cap, cls)).join("\n")}
${demo ? `<h2>04_Demo.txt</h2><pre>${demo.replace(/</g, "&lt;")}</pre>` : ""}
<script src="https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.min.js"></script>
<script>mermaid.initialize({ startOnLoad: false, theme: "neutral", securityLevel: "strict" }); mermaid.run().catch((e) => console.log("MERMAID " + (e && e.message || e))).finally(() => { document.body.dataset.ready = "1"; });</script>
</body></html>`;

const htmlPath = join(ROOT, "docs/report/report.html");
writeFileSync(htmlPath, html);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--allow-file-access-from-files"] });
const page = await browser.newPage();
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle0" });
await page.waitForFunction(() => document.body.dataset.ready === "1", { timeout: 30000 });
await page.pdf({ path: outPdf, format: "A4", printBackground: true, displayHeaderFooter: true,
  headerTemplate: "<span></span>",
  footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#777">Smailov Yussuf — Software Engineering TSIS #01 — 01_Report — page <span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  margin: { top: "14mm", bottom: "16mm", left: "14mm", right: "14mm" } });
console.log("report pdf:", outPdf);
if (aiHtml && aiPdf) {
  const p2 = await browser.newPage();
  await p2.goto(pathToFileURL(aiHtml).href, { waitUntil: "networkidle0" });
  await p2.pdf({ path: aiPdf, format: "A4", printBackground: true, displayHeaderFooter: true, headerTemplate: "<span></span>",
    footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#777">Smailov Yussuf — TSIS #01 — 03_AI_Evidence — page <span class="pageNumber"></span> / <span class="totalPages"></span></div>',
    margin: { top: "14mm", bottom: "16mm", left: "14mm", right: "14mm" } });
  console.log("ai evidence pdf:", aiPdf);
}
await browser.close();
