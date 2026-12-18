#!/usr/bin/env node
// Dry-run comparison of the public WordPress site and the Vercel release. They are separate systems: this release does
// not change WordPress, DNS or any Vercel alias. OFFLINE: it compares two JSON manifests the operator captured, and can
// print read-only GET commands for capturing them. It never makes a request itself.
//
//   node scripts/preview-public-release-compare.mjs --wordpress wp.json --vercel vercel.json [--strict]
//   node scripts/preview-public-release-compare.mjs --capture-plan --origin https://site.example --paths / /contact /quote
//
// Manifest: { "label", "origin", "capturedAt", "pages": [ { "path", "status", "title", "finalPath",
//   "enquiryTarget": "POST /api/leads" } ] }   (everything but path and status is optional; only fields present in both
//   manifests are compared). enquiryTarget is where that page's enquiry form sends the visitor's details.
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const normPath = (p) => { const x = String(p || "/").split(/[?#]/)[0].replace(/\/+$/, ""); return x === "" ? "/" : x; };
const same = (a, b) => String(a ?? "").trim().replace(/\s+/g, " ").toLowerCase() === String(b ?? "").trim().replace(/\s+/g, " ").toLowerCase();

export function comparePublicReleases(wp, vercel) {
  const index = (m) => new Map((m.pages ?? []).map((p) => [normPath(p.path), p]));
  const a = index(wp); const b = index(vercel);
  const blocking = []; const review = []; const matching = [];
  for (const [p, page] of a) {
    const other = b.get(p);
    if (!other) { blocking.push(`${p}: on WordPress (${page.status}) but missing from the Vercel release. Needs a redirect or a page before any cut-over.`); continue; }
    const diffs = [];
    if (page.status !== other.status) diffs.push(`status WordPress ${page.status} vs Vercel ${other.status}`);
    if (page.finalPath !== undefined && other.finalPath !== undefined && normPath(page.finalPath) !== normPath(other.finalPath)) diffs.push(`redirects to ${normPath(page.finalPath)} vs ${normPath(other.finalPath)}`);
    const kinds = []; let flagged = diffs.length > 0;
    if (diffs.length) blocking.push(`${p}: ${diffs.join("; ")}`);
    if (page.title !== undefined && other.title !== undefined && !same(page.title, other.title)) kinds.push(`title "${page.title}" vs "${other.title}"`);
    if (page.enquiryTarget !== undefined || other.enquiryTarget !== undefined) {
      if (!same(page.enquiryTarget, other.enquiryTarget)) {
        if (page.enquiryTarget && !other.enquiryTarget) { flagged = true; blocking.push(`${p}: WordPress takes enquiries here (${page.enquiryTarget}); the Vercel page has no enquiry target recorded.`); }
        else kinds.push(`enquiry goes to "${page.enquiryTarget ?? "none"}" (WordPress) vs "${other.enquiryTarget ?? "none"}" (Vercel): confirm both reach the same Sales queue`);
      }
    }
    if (kinds.length) review.push(`${p}: ${kinds.join("; ")}`);
    if (!flagged && !kinds.length) matching.push(p);
  }
  const onlyVercel = [...b.keys()].filter((p) => !a.has(p)).map((p) => `${p}: new on Vercel (${b.get(p).status}); not on WordPress.`);
  return { blocking, review, onlyVercel, matching, counts: { wordpress: a.size, vercel: b.size } };
}

export function capturePlan({ origin, paths }) {
  const base = new URL(origin).origin;
  return paths.map((p) => `curl -sS -o /dev/null -L --max-redirs 5 -w '${normPath(p)} %{http_code} %{url_effective}\\n' ${base}${normPath(p)}`);
}

export const BOUNDARY = [
  "This release changes only the Vercel website build. It does not change live WordPress, DNS, Vercel aliases or the production domain.",
  "The staging proxy rewrite exists only in the preview configuration. Do not copy it into the tracked vercel.json.",
  "WordPress and Vercel keep separate enquiry paths until the company decides the cut-over. Compare them, do not merge them.",
  "No enquiry is sent by this comparison. Do not send test enquiries to the production site.",
];

function readJson(f) { return JSON.parse(fs.readFileSync(f, "utf8")); }

export function main(argv = process.argv.slice(2), out = console) {
  const args = { paths: [] }; let key = null;
  for (const token of argv) {
    if (token.startsWith("--")) { key = token.slice(2); if (key === "strict" || key === "capture-plan") { args[key] = true; key = null; } else if (key === "paths") args.paths = []; else args[key] = undefined; }
    else if (key === "paths") args.paths.push(token);
    else if (key) { args[key] = token; key = null; }
    else throw new Error(`Unexpected argument ${token}`);
  }
  if (args["capture-plan"]) {
    if (!args.origin || !args.paths.length) throw new Error("--capture-plan needs --origin <https://site> and --paths <path>...");
    out.log("Read-only capture plan (GET only; run each against the WordPress origin and the Vercel preview origin separately):");
    for (const line of capturePlan({ origin: args.origin, paths: args.paths })) out.log("  " + line);
    return 0;
  }
  if (!args.wordpress || !args.vercel) throw new Error("--wordpress <manifest.json> and --vercel <manifest.json> are required.");
  const wp = readJson(args.wordpress); const vc = readJson(args.vercel);
  const r = comparePublicReleases(wp, vc);
  out.log(`Dry-run comparison: ${wp.label ?? "wordpress"} (${r.counts.wordpress} pages) vs ${vc.label ?? "vercel"} (${r.counts.vercel} pages)`);
  out.log(`  same: ${r.matching.length}   blocking: ${r.blocking.length}   review: ${r.review.length}   new on Vercel: ${r.onlyVercel.length}`);
  for (const [title, list] of [["BLOCKING (resolve before any cut-over)", r.blocking], ["REVIEW", r.review], ["NEW ON VERCEL", r.onlyVercel]]) {
    if (list.length) { out.log(`\n${title}`); for (const l of list) out.log("  - " + l); }
  }
  out.log("\nBOUNDARY");
  for (const l of BOUNDARY) out.log("  - " + l);
  out.log("\nMade no network request and changed nothing.");
  return args.strict && r.blocking.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.exit(main()); } catch (error) { console.error(`Stopped: ${error.message}`); process.exit(2); }
}
