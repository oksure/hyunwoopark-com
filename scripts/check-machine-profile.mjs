// Post-build check: /llms.txt, /llms-full.txt and the JSON-LD graph match src/data.
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const data = (f) => JSON.parse(read(`src/data/${f}.json`)).items;
const fail = (msg) => { console.error(`machine-profile: ${msg}`); process.exitCode = 1; };

const pubs = data("pubs");
const procs = data("procs").filter((x) => x.cvSelected);
const tags = (x) => (Array.isArray(x.top) ? x.top : x.top ? [x.top] : []);
const utdFt = pubs.filter((x) => tags(x).some((t) => t === "utd24" || t === "ft50")).length;

const llms = read(".next/server/app/llms.txt.body");
const full = read(".next/server/app/llms-full.txt.body");
const home = read(".next/server/app/index.html");

if (!llms.includes(`${pubs.length} journal articles (${utdFt} in UTD24/FT50 journals) and ${procs.length} selected conference papers`))
  fail("llms.txt record line does not match pubs.json/procs.json");
for (const x of [...pubs, ...procs]) if (!full.includes(`[${x.label}] `)) fail(`llms-full.txt is missing ${x.label}`);
if (/\bI study\b|\bMy research\b/.test(llms + full)) fail("first-person text in machine profile");
if (/—|·/.test(llms + full)) fail("em dash or middle dot in machine profile");

const ld = home.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
if (!ld) fail("no JSON-LD on the home page");
else {
  const graph = JSON.parse(ld[1])["@graph"] ?? [];
  const articles = graph.filter((n) => n["@type"] === "ScholarlyArticle").length;
  if (articles !== pubs.length + procs.length) fail(`JSON-LD has ${articles} articles, expected ${pubs.length + procs.length}`);
  if (!graph.some((n) => n["@type"] === "Person" && n.jobTitle)) fail("JSON-LD Person missing");
}
// Personal mobile numbers must never be published (HP 2026-11-23).
for (const p of ["app/bio/resume-ko/KrCvClient.tsx", "app/bio/BioClient.tsx", "app/layout.tsx"])
  if (/01[016789][-\u2011 ]?\d{3,4}[-\u2011 ]?\d{4}/.test(read(p))) fail(`${p} contains a mobile phone number`);
if (/01[016789][-\u2011 ]?\d{3,4}[-\u2011 ]?\d{4}/.test(llms + full)) fail("machine profile contains a mobile phone number");

// Korean CV publications box (/bio/resume-ko/). Citations and h-index come from Google Scholar and are not checked here.
const DOMESTIC = ["Journal of Navigation and Port Research"];
const CS_TOP = /\b(CHI|NeurIPS|ICML|KDD|AAAI|EMNLP|UIST|ICDM)\b/;
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const csTitles = new Set(
  data("procs")
    .filter((x) => ["conference", "findings", "workshop"].includes(x.recordType))
    .filter((x) => CS_TOP.test(x.proceedings) && !/extended abstracts/i.test(x.proceedings))
    .map((x) => norm(x.title)), // a workshop version and the full paper of the same work count once
);
const kr = {
  journal: pubs.length,
  international: pubs.filter((x) => !DOMESTIC.includes(x.journal)).length,
  utdFt,
  abs: pubs.filter((x) => tags(x).some((t) => t.startsWith("abs"))).length,
  cs: csTitles.size,
};
const krPage = read("app/bio/resume-ko/KrCvClient.tsx");
for (const want of [
  `num="${kr.journal}편" label="학술지 게재 논문 (국제 ${kr.international}편)"`,
  `num="${kr.utdFt}편" label="경영학 국제 탑저널 UTD24/FT50"`,
  `num="${kr.abs}편" label="유럽 경영학 탑저널 ABS 등재지"`,
  `num="${kr.cs}편" label="CS 탑컨퍼런스 (풀페이퍼+워크숍)"`,
]) if (!krPage.includes(want)) fail(`Korean CV page does not show ${want} (update the HTML source, PDF and KrCvClient.tsx)`);

if (!process.exitCode) console.log(`machine-profile OK: ${pubs.length} journal, ${utdFt} UTD24/FT50, ${procs.length} conference; Korean CV ${JSON.stringify(kr)}`);
