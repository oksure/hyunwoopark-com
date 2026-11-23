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
if (!process.exitCode) console.log(`machine-profile OK: ${pubs.length} journal, ${utdFt} UTD24/FT50, ${procs.length} conference`);
