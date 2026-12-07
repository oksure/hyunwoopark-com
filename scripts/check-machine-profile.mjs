// Post-build check: /llms.txt, /llms-full.txt and the JSON-LD graph match src/data.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const data = (f) => JSON.parse(read(`src/data/${f}.json`)).items;
const fail = (msg) => { console.error(`machine-profile: ${msg}`); process.exitCode = 1; };

const pubs = data("pubs");
const procs = data("procs").filter((x) => x.cvSelected);
const tags = (x) => (Array.isArray(x.top) ? x.top : x.top ? [x.top] : []);
const utdFt = pubs.filter((x) => tags(x).some((t) => t === "utd24" || t === "ft50")).length;

// Prerendered output: `next build` leaves it in .next/server/app/<route>.<ext>. On Vercel, Next 16.5+
// runs Vercel's build adapter (NEXT_ENABLE_ADAPTER=1), which moves it to
// .next/output/functions/<route>.prerender-fallback.<ext> before postbuild runs.
const APP = ".next/server/app", ADAPTED = ".next/output/functions";
const has = (p) => existsSync(new URL(`../${p}`, import.meta.url));
const built = (route, ext) => {
  const p = [`${APP}/${route}.${ext}`, `${ADAPTED}/${route}.prerender-fallback.${ext}`].find(has);
  if (!p) { fail(`no build output for /${route} in ${APP} or ${ADAPTED}`); return ""; }
  return read(p);
};
const llms = built("llms.txt", "body");
const full = built("llms-full.txt", "body");
const home = built("index", "html");

if (!llms.includes(`${pubs.length} journal articles (${utdFt} in UTD24/FT50 journals) and ${procs.length} selected conference contributions`))
  fail("llms.txt record line does not match pubs.json/procs.json");
for (const x of [...pubs, ...procs]) if (!full.includes(`[${x.label}] `)) fail(`llms-full.txt is missing ${x.label}`);
if (/\bI study\b|\bMy research\b/.test(llms + full)) fail("first-person text in machine profile");
if (/—|·/.test(llms + full)) fail("em dash or middle dot in machine profile");
if (/\bundefined\b|\bnull\b|NaN/.test(llms + full)) fail("machine profile contains undefined, null or NaN");
// DOIs: bare, and never a publisher page suffix such as /abstract.
for (const m of full.matchAll(/DOI: (\S+?)\.?$/gm)) {
  const d = m[1];
  if (!/^10\.\d{4,9}\/\S+$/.test(d) || /\/(abstract|full|pdf|epdf)$/i.test(d)) fail(`malformed DOI in llms-full.txt: ${d}`);
}
// Title and doctorate in the outputs must match the records.
const exps = data("exps"), edus = data("edus");
const jobTitle = exps[0].details[0].split(",")[0].trim();
const [, phd, phdYear] = edus[0].details[0].match(/^(Ph\.D\. in [^(,]+?)\s*(?:\([^)]*\))?,\s*(\d{4})$/) ?? [];
const doctorate = `${phd}, ${edus[0].institution.split(",")[0]} (${phdYear})`;
if (!phd) fail(`edus.json first degree "${edus[0].details[0]}" is not a Ph.D. line`);
if (!llms.includes(`is a ${jobTitle} at`) || !llms.includes(`- ${doctorate}\n`)) fail(`llms.txt title or doctorate differs from the records (${jobTitle}; ${doctorate})`);

const ld = home.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
if (!ld) fail("no JSON-LD on the home page");
else {
  const graph = JSON.parse(ld[1])["@graph"] ?? [];
  const articles = graph.filter((n) => n["@type"] === "ScholarlyArticle").length;
  if (articles !== pubs.length + procs.length) fail(`JSON-LD has ${articles} articles, expected ${pubs.length + procs.length}`);
  const person = graph.find((n) => n["@type"] === "Person");
  if (!person) fail("JSON-LD Person missing");
  else if (person.jobTitle !== jobTitle || person.hasCredential?.name !== doctorate) fail("JSON-LD Person title or degree differs from the records");
}
// Personal mobile numbers must never be published (HP 2026-11-23): every built page, the machine profile and the Korean CV PDF.
const SEP = "[-.\\s\\u2010-\\u2015\\u2212)]{0,3}";
const MOBILE = new RegExp(`(?<!\\d)(?:\\+?82${SEP}(?:\\(?0\\)?${SEP})?|0)1[016789]${SEP}\\d{3,4}${SEP}\\d{4}(?!\\d)`);
const html = (dir) => readdirSync(new URL(`../${dir}`, import.meta.url), { recursive: true }).filter((f) => f.endsWith(".html")).map((f) => `${dir}/${f}`);
const builtHtml = [APP, ADAPTED].filter(has).flatMap(html);
if (builtHtml.length < 3) fail(`only ${builtHtml.length} built HTML pages found, so the phone check did not cover the site`);
for (const p of [...builtHtml, ...html("public")]) if (MOBILE.test(read(p))) fail(`${p} contains a mobile phone number`);
if (MOBILE.test(llms + full)) fail("machine profile contains a mobile phone number");
const cvPdf = new URL("../public/assets/cv_kr.pdf", import.meta.url).pathname;
let pdfText = null;
try { pdfText = execFileSync("pdftotext", ["-layout", cvPdf, "-"], { encoding: "utf8" }); }
catch (e) { if (e.code !== "ENOENT") fail(`pdftotext could not read public/assets/cv_kr.pdf: ${e.message}`); }
if (pdfText === null) {
  if (process.env.GITHUB_ACTIONS) fail("pdftotext is missing, so public/assets/cv_kr.pdf was not checked for a mobile number");
  else console.warn("machine-profile: pdftotext not found, skipped the Korean CV PDF phone check (CI runs it)");
} else if (!/\b(19|20)\d{2}\b/.test(pdfText)) fail("public/assets/cv_kr.pdf text layer has no digits, so the phone check cannot run");
else if (MOBILE.test(pdfText)) fail("public/assets/cv_kr.pdf contains a mobile phone number");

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
