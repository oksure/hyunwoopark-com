// Machine-readable views of the shared records: /llms.txt, /llms-full.txt and the JSON-LD graph.
// Everything here is derived from src/data so it cannot drift from the page or the PDF CV.
import pubsData from "../data/pubs.json";
import procsData from "../data/procs.json";
import wpData from "../data/working-papers.json";
import expsData from "../data/exps.json";
import edusData from "../data/edus.json";
import awardsData from "../data/awards.json";
import servsData from "../data/servs.json";
import researchData from "../data/research.json";

export const SITE = "https://hyunwoopark.com";
export const CV_PDF = "https://zzz.sfo3.cdn.digitaloceanspaces.com/y/CV%20Hyunwoo%20Park.pdf";
const PERSON_ID = `${SITE}/#person`;

export const PROFILES: Record<string, string> = {
  "Google Scholar": "https://scholar.google.com/citations?user=AbopKDkAAAAJ",
  ORCID: "https://orcid.org/0000-0001-9818-217X",
  "Graduate School of Data Science faculty page": "https://gsds.snu.ac.kr/people-post/hyunwoo-park/",
  LinkedIn: "https://www.linkedin.com/in/hyunwoo-park-profile/",
  GitHub: "https://github.com/oksure",
  Wikidata: "https://www.wikidata.org/wiki/Q86546314",
  "Korean homepage": "https://hwpark.net",
};
// Linked from llms.txt but not a profile of the person, so not in JSON-LD sameAs.
const LAB = { "DIAL lab": "https://dial.snu.ac.kr" };

const TOPICS = [
  "human–AI interaction", "causal inference", "graph-based learning", "visual analytics",
  "enterprise AI adoption", "AI transformation (AX)", "AI-based knowledge management",
  "business analytics", "supply chain networks", "technology management",
];

type Item = Record<string, any>;
const pubs: Item[] = (pubsData as any).items;
const procs: Item[] = (procsData as any).items;
const workingPapers: Item[] = (wpData as any).items;
const exps: Item[] = (expsData as any).items;
const edus: Item[] = (edusData as any).items;
const awards: Item[] = (awardsData as any).items;
const servs: Item[] = (servsData as any).items;
const research: Item = researchData as any;

// research.json speaks in the first person; machine-readable text names the subject instead.
export const SUMMARY = String(research.intro)
  .replace(/^I study /, "Hyunwoo Park studies ")
  .replace(/\bMy research\b/g, "The research");

// Name markers (*, dagger) are kept but escaped so they do not open Markdown emphasis.
const mdEscape = (s: string) => s.replace(/\*/g, "\\*");
// Current title and doctorate come from the records (exps.json, edus.json).
const [, ROLE, SINCE] = String(exps[0].details[0]).match(/^(.*?),\s*(\d{4})\s*[–-]\s*Present$/) ?? [];
const JOB_TITLE = String(ROLE ?? "").split(",")[0].trim();
const [, PHD, PHD_YEAR] = String(edus[0].details[0]).match(/^(Ph\.D\. in [^(,]+?)\s*(?:\([^)]*\))?,\s*(\d{4})$/) ?? [];
export const DOCTORATE = `${PHD}, ${String(edus[0].institution).split(",")[0]} (${PHD_YEAR})`;
export { JOB_TITLE };
const tags = (x: Item): string[] => (Array.isArray(x.top) ? x.top : x.top ? [x.top] : []);
export const doi = (link?: string) =>
  link
    ?.match(/(?:doi\.org\/|\/doi\/(?:abs\/|full\/|pdf\/|epdf\/|book\/)?)(10\.\d{4,9}\/[^\s?#]+)/i)?.[1]
    ?.replace(/\/(?:abstract|full|pdf|epdf)$/i, "");
const doiOf = (x: Item): string | undefined => x.doi ?? doi(x.link);
const ref = (x: Item) => (doiOf(x) ? ` DOI: ${doiOf(x)}` : x.link ? ` ${x.link}` : "");
const rank = (x: Item) => {
  const t = tags(x);
  const labels = [t.includes("utd24") && "UTD24", t.includes("ft50") && "FT50"].filter(Boolean);
  return labels.length ? ` [${labels.join(", ")}]` : "";
};

function journalLine(x: Item): string {
  const vol = [x.volume && `${x.volume}`, x.number && `(${x.number})`].filter(Boolean).join("");
  const loc = x.pages ? `, ${x.pages}` : x.articleNo ? `, ${x.articleNo}` : "";
  return `- [${x.label}] ${mdEscape(x.authors)} (${x.year}). ${x.title}. *${x.journal}*${vol ? ` ${vol}` : ""}${loc}.${rank(x)}${ref(x)}`;
}

function procLine(x: Item): string {
  const status = x.status ? ` (${x.status})` : "";
  const award = x.award?.length ? ` Award: ${x.award.join(", ")}.` : "";
  return `- [${x.label}] ${mdEscape(x.authors)} (${x.year}). ${x.title}. *${x.proceedings}*${status}.${award}${ref(x)}`;
}

const selectedProcs = () => procs.filter((x) => x.cvSelected);
const grants = () => awards.filter((x) => x.type === "grant");

export function counts() {
  return {
    journal: pubs.length,
    utdFt: pubs.filter((x) => tags(x).some((t) => t === "utd24" || t === "ft50")).length,
    selectedProceedings: selectedProcs().length,
  };
}

export function llmsTxt(): string {
  const c = counts();
  return `# Hyunwoo Park

> Hyunwoo Park (박현우) is a ${JOB_TITLE} at the Graduate School of Data Science, Seoul National University. ${SUMMARY}

- Current position: ${ROLE}, Seoul National University, Seoul, South Korea (since ${SINCE})
- Research topics: ${TOPICS.join("; ")}
- Record: ${c.journal} journal articles (${c.utdFt} in UTD24/FT50 journals) and ${c.selectedProceedings} selected conference contributions
- ${DOCTORATE}
- Contact: hyunwoopark@snu.ac.kr

## Profile

- [Full CV as text](${SITE}/llms-full.txt): positions, education, all journal articles with DOIs, conference contributions, funding, awards and service
- [Homepage](${SITE}/): the same CV as a web page
- [CV (PDF)](${CV_PDF})
- [Speaker and media kit](${SITE}/bio/): short and standard biographies in English and Korean
- [Korean CV](${SITE}/bio/resume-ko/)

## Other profiles

${Object.entries({ ...PROFILES, ...LAB }).map(([k, v]) => `- [${k}](${v})`).join("\n")}
`;
}

function detailBlock(items: Item[]): string {
  return items.map((x) => `### ${x.institution}\n\n${x.details.map((d: string) => (d.startsWith("- ") ? `  ${d}` : `- ${d}`)).join("\n")}`).join("\n\n");
}

export function llmsFullTxt(): string {
  const awardLine = (x: Item) => `- ${x.title}, ${x.awarder}, ${x.year}`;
  const services = servs
    .filter((s) => s.type !== "membership")
    .map((s) => `### ${s.title}\n\n${s.details.map((d: Item) => `- ${d.category}: ${d.subdetails.join("; ")}`).join("\n")}`)
    .join("\n\n");
  return `${llmsTxt()}
## Positions

${detailBlock(exps)}

## Education

${detailBlock(edus)}

## Journal articles

Numbered as on the CV (newest first). UTD24 and FT50 marks follow the UT Dallas and Financial Times journal lists.

${pubs.map(journalLine).join("\n")}

## Selected conference contributions

${selectedProcs().map(procLine).join("\n")}

## Working papers

${workingPapers.filter((x) => x.cvSelected).map((x) => `- ${x.authors} (${x.year}). ${x.title}. ${x.status}.${x.cvNote ? ` ${x.cvNote}.` : ""}`).join("\n")}

## Research funding

${grants().map((x) => `- ${x.awarder}, ${x.title}, ${x.year}`).join("\n")}

## Awards and honors

${awards.filter((x) => x.type === "award").map(awardLine).join("\n")}

## Fellowships

${awards.filter((x) => x.type === "fellowship").map(awardLine).join("\n")}

## Professional service

${services}
`;
}

const splitAuthors = (s: string) => s.split(/,\s*/).map((a) => a.replace(/[*†‡]/g, "").trim()).filter(Boolean);

function article(x: Item, kind: "journal" | "proceedings"): Item {
  const id = doiOf(x);
  return {
    "@type": "ScholarlyArticle",
    "@id": `${SITE}/#${x.id}`,
    headline: x.title,
    name: x.title,
    datePublished: String(x.year),
    author: splitAuthors(x.authors).map((a) => (a === "Park H" ? { "@id": PERSON_ID } : { "@type": "Person", name: a })),
    isPartOf: { "@type": kind === "journal" ? "Periodical" : "PublicationEvent", name: kind === "journal" ? x.journal : x.proceedings },
    ...(x.link ? { url: x.link } : {}),
    ...(id ? { identifier: { "@type": "PropertyValue", propertyID: "DOI", value: id }, sameAs: `https://doi.org/${id}` } : {}),
  };
}

export function jsonLd(): Item {
  const person = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Hyunwoo Park",
    alternateName: ["박현우", "Hyun-Woo Park"],
    givenName: "Hyunwoo",
    familyName: "Park",
    jobTitle: JOB_TITLE,
    description: SUMMARY,
    knowsAbout: TOPICS,
    worksFor: { "@type": "Organization", name: "Seoul National University", url: "https://snu.ac.kr" },
    affiliation: { "@type": "Organization", name: "Graduate School of Data Science, Seoul National University", url: "https://gsds.snu.ac.kr" },
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Georgia Institute of Technology" },
      { "@type": "CollegeOrUniversity", name: "University of California, Berkeley" },
      { "@type": "CollegeOrUniversity", name: "Seoul National University" },
    ],
    hasCredential: { "@type": "EducationalOccupationalCredential", credentialCategory: "degree", name: DOCTORATE },
    award: awards.filter((x) => x.type === "award").map((x) => `${x.title}, ${x.awarder} (${x.year})`),
    url: SITE,
    email: "hyunwoopark@snu.ac.kr",
    image: "https://zzz.sfo3.cdn.digitaloceanspaces.com/y/Profile_HP_20231115_Standing_Square_256.png",
    identifier: { "@type": "PropertyValue", propertyID: "ORCID", value: "0000-0001-9818-217X" },
    sameAs: Object.values(PROFILES),
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "ProfilePage", "@id": `${SITE}/#page`, url: `${SITE}/`, mainEntity: { "@id": PERSON_ID } },
      person,
      ...pubs.map((x) => article(x, "journal")),
      ...selectedProcs().map((x) => article(x, "proceedings")),
    ],
  };
}
