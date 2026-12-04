// tests/screenshots.mjs — captures evidence screenshots for the report.
// Usage: node tests/screenshots.mjs [baseUrl] [outDir]
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (process.argv[2] || "http://127.0.0.1:8080").replace(/\/$/, "");
const OUT = process.argv[3] || join(ROOT, "docs/screenshots");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
mkdirSync(OUT, { recursive: true });

const SHOTS = [
  // name, path, lang, theme, width, height, fullPage, action
  ["01-home-desktop-en-light", "index.html", "en", "light", 1440, 900, false],
  ["02-home-desktop-en-full", "index.html", "en", "light", 1440, 900, true],
  ["03-home-desktop-kk-dark", "index.html", "kk", "dark", 1440, 900, false],
  ["04-education-desktop-ru", "education.html", "ru", "light", 1440, 900, true],
  ["05-experience-desktop-it", "experience.html", "it", "light", 1440, 900, true],
  ["06-projects-desktop-en-dark", "projects.html", "en", "dark", 1440, 900, true],
  ["07-future-desktop-kk", "future.html", "kk", "light", 1440, 900, true],
  ["08-contact-desktop-ru-dark", "contact.html", "ru", "dark", 1440, 900, false],
  ["09-404-desktop-it", "404.html", "it", "light", 1440, 900, false],
  ["10-home-mobile-kk", "index.html", "kk", "light", 375, 812, false],
  ["11-menu-mobile-ru", "index.html", "ru", "dark", 375, 812, false, "menu"],
  ["12-education-mobile-it", "education.html", "it", "light", 375, 812, true],
  ["13-experience-mobile-en-dark", "experience.html", "en", "dark", 375, 812, false, "scroll:1500"],
  ["14-home-tablet-ru", "index.html", "ru", "light", 768, 1024, false],
];

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
for (const [name, path, lang, theme, w, h, full, action] of SHOTS) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: w < 800 ? 2 : 1 });
  await page.evaluateOnNewDocument((t) => { try { localStorage.setItem("ys-theme", t); } catch {} }, theme);
  await page.goto(`${BASE}/${path}?lang=${lang}`, { waitUntil: "networkidle0" });
  await page.addStyleTag({ content: "html{scroll-behavior:auto!important}" });
  await page.evaluate(() => document.querySelectorAll(".reveal").forEach((e) => e.classList.add("is-in")));
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 2600)); // let the typing animation show a full role
  if (action === "menu") { await page.click(".menu-toggle"); await new Promise((r) => setTimeout(r, 500)); }
  if (action && action.startsWith("scroll:")) { await page.evaluate((y) => window.scrollTo(0, y), +action.split(":")[1]); await new Promise((r) => setTimeout(r, 400)); }
  await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: full });
  console.log("saved", name);
  await page.close();
}
await browser.close();
