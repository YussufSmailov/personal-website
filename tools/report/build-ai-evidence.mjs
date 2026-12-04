// tools/report/build-ai-evidence.mjs — builds 03_AI_Evidence.html (→ PDF) from the exported
// Claude Code session transcript. Prompts and AI responses are copied verbatim from the log.
// Usage: node tools/report/build-ai-evidence.mjs <rows.json> <run1.txt> <out.html>
//   rows.json is produced by tools/report/extract_transcript.py from the session export.
import { readFileSync, writeFileSync } from "node:fs";

const [rowsPath, run1Path, outPath] = process.argv.slice(2);
const rows = JSON.parse(readFileSync(rowsPath, "utf8"));
const run1 = readFileSync(run1Path, "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const t = (iso) => iso.slice(11, 19) + " UTC";
const between = (a, b) => rows.filter((r) => r.ts >= a && r.ts < b);
const firstUser = (pred) => rows.find((r) => r.kind.startsWith("USER") && pred(r.text));
const agentPrompt = (desc) => rows.find((r) => r.kind === "AI_TOOL" && r.name === "Agent" && r.text.includes(desc));
const agentReport = (id) => {
  const r = rows.find((x) => x.kind === "USER_QUEUED" && x.text.includes(`agent-message from="${id}"`));
  if (!r) return "(report not found in the transcript)";
  const m = r.text.match(/The report follows:\n([\s\S]*?)<\/agent-message>/);
  return (m ? m[1] : r.text).replace(/^ {2}/gm, "").trim();
};

function responseBlock(list) {
  return list.map((r) => {
    if (r.kind === "AI_TEXT") return `<div class="ai-text"><span class="lbl">Claude (message)</span><pre>${esc(r.text)}</pre></div>`;
    if (r.kind === "AI_TOOL") return `<div class="ai-tool"><span class="lbl">${t(r.ts)} · tool: ${esc(r.name)}</span><pre>${esc(r.text)}</pre></div>`;
    if (r.kind.startsWith("USER") && !/task-notification|agent-message/.test(r.text)) return `<div class="user"><span class="lbl">Author (during the turn)</span><pre>${esc(r.text)}</pre></div>`;
    return "";
  }).join("\n");
}

const initial = firstUser((x) => x.includes("клод, тебе необходимо выполнить ТСИС"));
const ans1 = firstUser((x) => x.includes("Information Systems") && x.includes("answered"));
const php = firstUser((x) => x.trim() === "do not use the php");
const ans2 = firstUser((x) => x.includes("нам не нужен бэкенд"));
const forcePush = firstUser((x) => x.includes("force-push") && x.includes("answered"));
const end = rows[rows.length - 1].ts + "Z";
const codeAgent = agentPrompt("You are a senior front-end reviewer");
const trAgent = agentPrompt("You are a professional translator");

const EX = [
  { n: 1, phase: "Planning", prompt: initial.text, promptBy: "Author → Claude Code (with the assignment PDF attached)", ts: initial.ts,
    resp: between(initial.ts, ans1.ts),
    eval: `<p><b>Used:</b> the requirements baseline (docs/01_requirements.md) written before any code, the plan, and the four clarifying questions. <b>Good:</b> the agent read all 55 slides first and asked about facts it could not know (major, professor's name) instead of inventing them. <b>Problem:</b> it planned and started installing PHP for a contact form that I never asked for. <b>Verification:</b> I compared the requirements with the assignment slides (8 tasks, ≥ 8 FR, ≥ 6 NFR, ≥ 6 user stories).</p>` },
  { n: 2, phase: "Implementation (first usable output)", prompt: ans1.text, promptBy: "Author's answers to the agent's questions", ts: ans1.ts,
    resp: between(ans1.ts, php.ts),
    eval: `<p><b>Used:</b> design system, i18n engine, layout generator, 7 pages and complete Kazakh/Russian/Italian dictionaries — tagged as <code>v0.1-first-output</code>. <b>Problems:</b> a PHP form back end (contact.php, private storage) was generated; some content was invented to fill the pages (e.g. "tracked progress with regular mock tests"), which I must confirm or remove; inline <code>style</code> attributes would have broken the CSP — the agent fixed that itself. <b>Verification:</b> translation checker (291/291 keys), visual screenshots.</p>` },
  { n: 3, phase: "Change request", prompt: php.text, promptBy: "Author (sent while the agent was working)", ts: php.ts,
    resp: between(php.ts, ans2.ts),
    eval: `<p><b>Used:</b> the agent stopped the PHP work. <b>Problem:</b> it then proposed a mailto form that would expose an email address. I answered that we need no back end at all.</p>` },
  { n: 4, phase: "Refactoring / design decision", prompt: ans2.text, promptBy: "Author's answer", ts: ans2.ts,
    resp: between(ans2.ts, "2026-12-04T17:07:00"),
    eval: `<p><b>Used:</b> static contact page with links and privacy statement, removal of all PHP/form code, updated requirements (FR-10, US-05, NFR-05), design document, Mermaid UML, wireframes, README, AGENTS.md. <b>Verification:</b> <code>grep</code> showed no remaining form/PHP references; the design decision is documented as D-01 with its trade-offs.</p>` },
  { n: 5, phase: "Testing and debugging (agentic loop)", prompt: "Test-runner output fed back to the agent (first run of tests/run-tests.mjs):\n\n" + run1, promptBy: "Tool feedback → Claude Code", ts: "2026-12-04T17:09:40",
    resp: between("2026-12-04T17:07:00", "2026-12-04T17:16:00"),
    eval: `<p><b>Used:</b> 20 automated tests and fixes for 5 real defects (contrast, 320 px overflow, mobile-menu focus, invalid HTML, ARIA misuse). <b>Problems:</b> 2 failures were bugs in the tests themselves (timing, false positive on SVG path data) — the agent correctly classified them as test defects instead of "fixing" the product. <b>Verification:</b> re-runs until 20/20; defect log DEF-01…09.</p>` },
  { n: 6, phase: "Agentic code review", prompt: codeAgent.text, promptBy: "Claude Code → review sub-agent (Claude Opus 5.5)", ts: codeAgent.ts,
    respText: agentReport("a15b3dd0bd0135394"),
    eval: `<p>16 findings. I verified each important one: <b>accepted</b> R-1 (private data in public repo — confirmed with grep), R-3, R-4, R-5 (reproduced the 404 skip-link bug), R-6, R-7 (computed contrast), R-8, R-12, R-13, R-15, R-16; <b>corrected</b> R-9 (one typing cycle instead of a pause button) and R-11 (only the text/javascript part); <b>rejected</b> R-2 (birth year is not a private identifier; full DOB omitted), ring-text translation (decorative graphic) and R-14 (over-engineering; "missing files" claim was already outdated). Details: docs/07_ai_workflow_review.md.</p>` },
  { n: 7, phase: "Review of translations", prompt: trAgent.text, promptBy: "Claude Code → translation sub-agent (Claude Opus 5.5)", ts: trAgent.ts,
    respText: agentReport("a110d4aca421776ca"),
    eval: `<p>Applied all "must fix" items (Italian article for KBTU in ~12 keys, Kazakh case endings, Russian punctuation and calques, untranslated "rd" suffix) and most style items. As a native Kazakh/Russian speaker I still re-read all texts before submission; automated translation only assisted.</p>` },
  { n: 8, phase: "Refactoring after review + privacy fix", prompt: "Both review reports (exchanges 6 and 7) were returned to the agent; later the author approved the force-push:\n\n" + (forcePush ? forcePush.text : ""), promptBy: "Sub-agent reports + author's approval → Claude Code", ts: "2026-12-04T17:18:16",
    resp: between("2026-12-04T17:18:16", end),
    eval: `<p><b>Used:</b> fixes for the accepted findings, privacy clean-up of the repository and its history, extended tests (TC-15 now scans the whole repository, TC-09 the 404 page). <b>Problem:</b> the first force-push attempt was blocked by the tool's safety classifier until I explicitly approved it — a useful safeguard. <b>Verification:</b> full suite 20/20, <code>git log -p | grep</code> for private values → 0.</p>` },
];

const css = `
@page { size: A4; margin: 16mm 14mm; }
body { font: 10.5pt/1.45 "Helvetica Neue", Arial, sans-serif; color: #14161f; }
h1 { font-size: 22pt; margin: 0 0 4px; } h2 { font-size: 14pt; margin: 26px 0 6px; padding-top: 8px; border-top: 3px solid #d9a441; page-break-before: always; }
h2.first { page-break-before: auto; }
.meta { color: #555; } table { border-collapse: collapse; width: 100%; margin: 10px 0; font-size: 9.5pt; }
td, th { border: 1px solid #ccc; padding: 5px 7px; vertical-align: top; text-align: left; } th { background: #f3efe6; }
.box { border: 1px solid #ccc; border-radius: 6px; padding: 8px 10px; margin: 8px 0; }
.prompt { background: #fff8e6; border-color: #e7c47a; } .resp { background: #f7f9fb; } .eval { background: #eef8f1; border-color: #9fd3b0; }
pre { white-space: pre-wrap; word-wrap: break-word; font: 8.6pt/1.35 Menlo, Consolas, monospace; margin: 2px 0 6px; }
.lbl { display: block; font: 600 8pt/1.2 Arial, sans-serif; color: #8a6114; text-transform: uppercase; letter-spacing: .05em; margin-top: 4px; }
.ai-tool pre { color: #334; } .user pre { background: #fff3cd; }
.cover { height: 250mm; display: flex; flex-direction: column; justify-content: center; }`;

const summary = EX.map((e) => `<tr><td>${e.n}</td><td>${e.phase}</td><td>${esc(e.promptBy)}</td><td>${t(e.ts.endsWith("Z") ? e.ts : e.ts + "Z")}</td></tr>`).join("");
const body = EX.map((e, i) => `
<h2${i === 0 ? ' class="first"' : ""}>Exchange ${e.n} — ${e.phase}</h2>
<p class="meta">Prompt by: ${esc(e.promptBy)} · Tool: Claude Code desktop app · Model: Claude Opus 5.5 (claude-opus-5-5) · Date: 4 December 2026, ${t(e.ts.endsWith("Z") ? e.ts : e.ts + "Z")}</p>
<div class="box prompt"><span class="lbl">Exact prompt</span><pre>${esc(e.prompt)}</pre></div>
<div class="box resp"><span class="lbl">Complete response (verbatim from the session log${e.resp ? "; messages and every tool action in order — file contents are preserved in the Git commits" : ""})</span>
${e.respText ? `<pre>${esc(e.respText)}</pre>` : responseBlock(e.resp.filter((r) => r.text !== e.prompt))}</div>
<div class="box eval"><span class="lbl">My evaluation</span>${e.eval}</div>`).join("\n");

writeFileSync(outPath, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>03 AI Evidence — Smailov Yussuf — TSIS #01</title><style>${css}</style></head><body>
<section class="cover">
<p class="meta">Software Engineering · TSIS #01 · KBTU SITE</p>
<h1>03 — AI Evidence</h1>
<p style="font-size:13pt">Smailov Yussuf · Information Systems, 3rd year</p>
<p class="meta">Vibe-coding platform: <b>Claude Code</b> (Anthropic) desktop app · Model: <b>Claude Opus 5.5</b> · Sub-agents: Claude Opus 5.5 (code review, translation review) · Session date: 4 December 2026</p>
<p>This document preserves <b>${EX.length} meaningful AI exchanges</b> covering planning, implementation, testing, debugging, refactoring and review. Prompts and responses are copied verbatim from the exported Claude Code session transcript (tools/report/extract_transcript.py). Tool actions are listed in order; long tool inputs are shortened, and every file the AI wrote is preserved in full in the Git history (github.com/YussufSmailov/personal-website).</p>
<table><tr><th>#</th><th>Phase</th><th>Prompt by</th><th>Time</th></tr>${summary}</table>
<p class="meta">AI-use record per exchange: tool and date, prompt, output used, problems found, changes made and verification are given in each "My evaluation" box. Privacy note: exchange 1 contains personal details from the author's brief that are intentionally <i>not</i> published on the website; this document is for the course staff only.</p>
</section>
${body}
</body></html>`);
console.log("written", outPath, EX.map((e) => `${e.n}:${e.resp ? e.resp.length : "agent"}`).join(" "));
