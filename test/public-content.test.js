// Guards what the public website shows: only content ORAC can stand behind, the same for every visitor.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import * as content from "../src/data/content.js";
import { buildCapabilityBrief } from "../src/data/capabilityBrief.js";
import { getShareableUrl } from "../src/utils/socialShare.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFileSync(join(root, file), "utf8");

function filesUnder(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = join(dir, name);
    return statSync(join(root, path)).isDirectory() ? filesUnder(path) : [path];
  });
}
const sources = filesUnder("src").filter((f) => /\.(jsx?|css)$/.test(f)).map((f) => f.replaceAll("\\", "/"));

test("no invented endorsements, comments or like counts", () => {
  assert.equal(content.testimonials, undefined);
  for (const file of sources) {
    const text = read(file);
    assert.doesNotMatch(text, /testimonial/i, file);
    assert.doesNotMatch(text, /Math\.random\(\)[^\n]*\n?[^\n]*likes|likes:\s*Math/i, file);
    assert.doesNotMatch(text, /Tendai Moyo \(Plant Engineer\)|Farai Chitepo/, file);
  }
});

test("no certification or performance claims that the company profile does not contain", () => {
  const claims = /ISO 9001|NSSA certified|Zero-LTI|zero-accident|First-Pass Splice|1,500m²|100% Verified|Verified (Commercial )?(Outcome|Impact)/i;
  for (const file of [...sources, "index.html", "server/faqs.json", "server/data/orac_knowledge.json"]) {
    assert.doesNotMatch(read(file), claims, file);
  }
});

test("the founding year is the same everywhere", () => {
  assert.equal(content.company.founded, "May 2003");
  assert.doesNotMatch(read("index.html"), /2004/);
  assert.match(read("index.html"), /"foundingDate": "2003-05"/);
});

test("public pages never read the staff draft store, so every visitor sees the published content", () => {
  const allowed = new Set(["src/data/cmsStore.js", "src/components/cms/DashCMS.jsx"]);
  for (const file of sources.filter((f) => !allowed.has(f))) {
    assert.doesNotMatch(read(file), /from "[^"]*cmsStore/, file);
  }
});

test("the staff editor says it saves drafts, and keeps no WordPress password", () => {
  const editor = read("src/components/cms/DashCMS.jsx");
  assert.match(editor, /Changes here are drafts on this computer/);
  assert.doesNotMatch(editor, /published to live website|type="password"/);
  assert.doesNotMatch(read("src/data/cmsStore.js"), /Authorization|btoa\(/);
});

test("survey times come only from a booking service, never from the browser", async () => {
  const { fetchSlots } = await import("../src/api.js");
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("offline"); };
  try {
    assert.deepEqual(await fetchSlots(21), { enabled: false, days: [] });
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("every image the site uses exists in the repository", () => {
  const stillRemote = new Set();
  for (const file of sources) {
    for (const [, path] of read(file).matchAll(/["'(](\/assets\/[^"')\s]+)/g)) {
      if (path === "/assets/real-images") continue;
      assert.ok(existsSync(join(root, "public", path)), `${file}: ${path}`);
    }
    for (const [url] of read(file).matchAll(/https:\/\/oracsystems\.co\.zw\/wp-content\/[^"'`)\s]+/g)) stillRemote.add(url);
  }
  for (const url of Object.values(content.IMG)) {
    if (url.startsWith("/")) assert.ok(existsSync(join(root, "public", url)), url);
  }
  // The one photo not copied yet. Remove this line when it is.
  assert.deepEqual([...stillRemote], ["https://oracsystems.co.zw/wp-content/uploads/2025/03/pavers.jpg"]);
});

test("every industry has a picture and a description", () => {
  const page = read("src/pages/Industries.jsx");
  for (const industry of content.industries) {
    assert.equal(page.split(`"${industry}":`).length - 1, 2, industry);
    assert.ok(content.services.some((s) => s.industries.includes(industry)), industry);
  }
});

test("a project brief repeats only what the project list says", () => {
  for (const project of content.caseStudies) {
    const brief = buildCapabilityBrief(project);
    assert.equal(brief.summary, project.summary);
    assert.deepEqual(brief.scope, project.scope);
    assert.ok(brief.text.includes(project.client) && brief.text.includes(project.title));
    assert.doesNotMatch(brief.text, /undefined|false|\$\d|%/);
  }
});

test("a link shared from a card still opens that card", () => {
  const url = new URL(getShareableUrl("/projects#zpc-power-station"));
  assert.equal(url.hash, "#zpc-power-station");
  assert.equal(url.pathname, "/projects");
  assert.equal(url.searchParams.get("utm_source"), "social_share");
});

test("each page sets its own title, and customer data files stay out of the repository", () => {
  const app = read("src/App.jsx");
  for (const [, path] of app.matchAll(/<Route path="(\/[a-z]+)"/g)) assert.ok(app.includes(`"${path}": "`), path);
  assert.match(read(".gitignore"), /server\/data\/enquiries\.json\*/);
  assert.ok(relative(root, join(root, "server/data")).length > 0);
});

test("menu links to a division use the exact division names, so the services list is filtered", () => {
  const header = read("src/components/Header.jsx");
  const linked = [...header.matchAll(/\/services\?div=([^"]+)"/g)].map(([, d]) => decodeURIComponent(d));
  assert.deepEqual(linked, content.divisions.map((d) => d.title));
  assert.doesNotMatch(header, /Leadership Team|Ongoing Projects|Industry Insights|Kwekwe/);
});

test("nothing on the site pretends to accept a sign-up", () => {
  for (const file of sources) assert.doesNotMatch(read(file), /alert\("Thank you|Subscribe</, file);
});

test("phone links dial a valid number and branches are listed on the contact page", () => {
  for (const phone of [...content.company.phones, content.company.emergencyPhone, ...content.company.branches.flatMap((b) => b.phone.split(" / "))]) {
    assert.match(phone.replace(/\s/g, ""), /^\+263\d{9}$/, phone);
  }
  assert.match(read("src/pages/Contact.jsx"), /company\.branches\.map/);
});