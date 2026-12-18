// Preview-only release check and the WordPress/Vercel dry-run comparison. Fictional origins only; no network.
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkPreviewRelease, firstRewrite, sourceToRegExp, requestPathsFor, parseEnvText, main as releaseMain } from "../scripts/preview-public-release.mjs";
import { comparePublicReleases, capturePlan, main as compareMain } from "../scripts/preview-public-release-compare.mjs";

const FIX = new URL("../scripts/preview-public-release.fixtures/", import.meta.url);
const readFix = (name) => fs.readFileSync(new URL(name, FIX), "utf8");
const config = JSON.parse(readFix("config.json"));
const previewJson = JSON.parse(readFix("vercel.preview.json"));
const trackedJson = JSON.parse(readFix("vercel.tracked.json"));
const goodEnv = { VERCEL_ENV: "preview", VITE_ENABLE_ORAC_IOS_SYNC: "true", VITE_ORAC_IOS_API_URL: "/api/leads" };
const STAGING = "https://orac-staging-api.example.invalid";
const PROD = "https://orac-production-api.example.invalid";
const run = (over = {}) => checkPreviewRelease({ env: { ...goodEnv, ...(over.env || {}) }, config: over.config || config, previewVercelJson: "previewVercelJson" in over ? over.previewVercelJson : previewJson, trackedVercelJson: "trackedVercelJson" in over ? over.trackedVercelJson : trackedJson, dist: over.dist ?? null });
const refusedWith = (result, pattern) => { assert.equal(result.ok, false); assert.ok(result.errors.some((e) => pattern.test(e)), `expected ${pattern}, got:\n${result.errors.join("\n")}`); };

test("the staging preview shape passes: same-origin /api/leads proxied to the allowed staging API ahead of the SPA fallback", () => {
  const result = run();
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.resolved.requestPaths, ["/api/leads", "/api/public/enquiries", "/api/public/slots", "/api/public/google-profile", "/api/public/feedback"]);
});

test("the tracked vercel.json alone (SPA rewrite only) is refused for a same-origin target: index.html would answer the POST", () => {
  refusedWith(run({ previewVercelJson: null, trackedVercelJson: { rewrites: [{ source: "/(.*)", destination: "/index.html" }] } }), /\/api\/leads: the first matching rewrite .* same-site fallback/);
});

test("a proxy rewrite placed after the SPA catch-all never runs, so it is refused", () => {
  const late = { rewrites: [...previewJson.rewrites].reverse() };
  refusedWith(run({ previewVercelJson: late }), /same-site fallback/);
});

test("cross-environment configuration is refused: production target, unlisted origin, production proxy, non-preview build", () => {
  refusedWith(run({ env: { VITE_ORAC_IOS_API_URL: `${PROD}/api/leads` } }), /CROSS-ENVIRONMENT.*forbidden/);
  refusedWith(run({ env: { VITE_ORAC_IOS_API_URL: "https://elsewhere.example.invalid/api/leads" } }), /not on the staging allow-list/);
  refusedWith(run({ previewVercelJson: { rewrites: [{ source: "/api/:path*", destination: `${PROD}/api/:path*` }, { source: "/(.*)", destination: "/index.html" }] } }), /CROSS-ENVIRONMENT: rewrite .* forbidden origin/);
  refusedWith(run({ previewVercelJson: { rewrites: [{ source: "/api/:path*", destination: "https://elsewhere.example.invalid/api/:path*" }, { source: "/(.*)", destination: "/index.html" }] } }), /not on the staging allow-list/);
  refusedWith(run({ env: { VERCEL_ENV: "production" } }), /preview builds only/);
  refusedWith(run({ config: { ...config, allowedApiOrigins: [], forbiddenOrigins: [] } }), /fail closed/);
  refusedWith(run({ config: { ...config, allowedApiOrigins: [PROD] } }), /both the allowed and the forbidden list/);
});

test("a direct staging API target needs no proxy but must be https, on the allow-list, end in /leads and carry no secrets", () => {
  const direct = (url) => run({ env: { VITE_ORAC_IOS_API_URL: url }, previewVercelJson: null, trackedVercelJson: trackedJson });
  assert.deepEqual(direct(`${STAGING}/api/leads`).errors, []);
  refusedWith(direct(`${STAGING.replace("https", "http")}/api/leads`), /must use https/);
  refusedWith(direct(`${STAGING}/api/enquiries`), /must end in \/leads/);
  refusedWith(direct("https://user:secret@orac-staging-api.example.invalid/api/leads"), /credentials/);
  refusedWith(direct(`${STAGING}/api/leads?token=x`), /query string/);
  refusedWith(direct("//orac-staging-api.example.invalid/api/leads"), /relative target/);
});

test("the integrated flag must be on, and a staging proxy rewrite must never sit in the tracked vercel.json", () => {
  refusedWith(run({ env: { VITE_ENABLE_ORAC_IOS_SYNC: "false" } }), /VITE_ENABLE_ORAC_IOS_SYNC/);
  refusedWith(run({ trackedVercelJson: previewJson }), /tracked vercel\.json contains a proxy rewrite/);
});

test("a built bundle must match the configuration: no production origin, no leads URL from another build", () => {
  const dist = (...texts) => ({ files: texts.map((text, i) => ({ name: `assets/index-${i}.js`, text })) });
  assert.deepEqual(run({ dist: dist('fetch("/api/leads")') }).errors, []);
  refusedWith(run({ dist: dist(`const a="${PROD}/api/leads"`) }), /forbidden origin/);
  refusedWith(run({ dist: dist(`const a="${STAGING}/api/leads"`) }), /differs from the configured/);
  const direct = { env: { VITE_ORAC_IOS_API_URL: `${STAGING}/api/leads` }, previewVercelJson: null };
  assert.deepEqual(run({ ...direct, dist: dist(`x="${STAGING}/api/leads"`) }).errors, []);
  refusedWith(run({ ...direct, dist: dist('x="/api/leads"') }), /rebuild with this environment/);
});

test("rewrite matching follows Vercel's first-match order for the paths the site calls", () => {
  assert.ok(sourceToRegExp("/api/:path*").test("/api/public/slots") && sourceToRegExp("/api/:path*").test("/api"));
  assert.ok(!sourceToRegExp("/api/leads").test("/api/leads/extra"));
  assert.ok(sourceToRegExp("/(.*)").test("/") && sourceToRegExp("/(.*)").test("/api/leads"));
  assert.equal(firstRewrite(previewJson, "/api/public/feedback").source, "/api/public/:path*");
  assert.equal(firstRewrite(previewJson, "/quote").source, "/(.*)");
  assert.deepEqual(requestPathsFor("/v2/leads/")[1], "/v2/public/enquiries");
  assert.deepEqual(parseEnvText("# c\nexport VITE_X=\"a\"\nVERCEL_ENV=preview\r\n"), { VITE_X: "a", VERCEL_ENV: "preview" });
});

test("both commands are offline: they refuse to run a network call and exit with the documented codes", (t) => {
  t.mock.method(globalThis, "fetch", () => { throw new Error("network call attempted"); });
  const quiet = { log() {} };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "orac-release-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const f = (name) => fileURLToPath(new URL(name, FIX));
  const base = ["--config", f("config.json"), "--tracked-vercel-json", f("vercel.tracked.json")];
  assert.equal(releaseMain([...base, "--env-file", f("preview.env"), "--preview-vercel-json", f("vercel.preview.json")], {}, quiet), 0);
  assert.equal(releaseMain([...base, "--env-file", f("preview-production-target.env"), "--preview-vercel-json", f("vercel.preview.json")], {}, quiet), 1);
  assert.equal(releaseMain([...base, "--env-file", f("preview.env")], {}, quiet), 1, "no preview rewrites supplied: tracked SPA-only file is refused");
  assert.throws(() => releaseMain(["--env-file", f("preview.env")], {}, quiet), /--config/);
  const wp = f("wordpress.manifest.json"); const vc = f("vercel.manifest.json");
  assert.equal(compareMain(["--wordpress", wp, "--vercel", vc], quiet), 0, "a dry run reports and exits 0");
  assert.equal(compareMain(["--wordpress", wp, "--vercel", vc, "--strict"], quiet), 1, "--strict fails on blocking differences");
  assert.equal(compareMain(["--capture-plan", "--origin", "https://www.orac-public-site.example.invalid", "--paths", "/", "/quote"], quiet), 0);
});

test("the WordPress/Vercel comparison separates blocking gaps from review items and new pages", () => {
  const wp = { pages: [{ path: "/", status: 200, title: "Home" }, { path: "/contact/", status: 200, enquiryTarget: "POST /wp-json/x" }, { path: "/old", status: 200 }, { path: "/gone", status: 404 }, { path: "/moved", status: 200, finalPath: "/a" }] };
  const vc = { pages: [{ path: "/", status: 200, title: "  home " }, { path: "/contact", status: 200 }, { path: "/gone", status: 404 }, { path: "/moved", status: 200, finalPath: "/b" }, { path: "/new", status: 200 }] };
  const r = comparePublicReleases(wp, vc);
  assert.deepEqual(r.matching.sort(), ["/", "/gone"]);
  assert.equal(r.blocking.length, 3);
  assert.ok(r.blocking.some((l) => l.startsWith("/old:")) && r.blocking.some((l) => l.startsWith("/contact:")) && r.blocking.some((l) => l.startsWith("/moved:")));
  assert.deepEqual(r.onlyVercel, ["/new: new on Vercel (200); not on WordPress."]);
  assert.match(capturePlan({ origin: "https://x.example.invalid/ignored", paths: ["/a/"] })[0], /^curl -sS .*https:\/\/x\.example\.invalid\/a$/);
  assert.ok(capturePlan({ origin: "https://x.example.invalid", paths: ["/"] }).every((c) => !/-X\s*POST|--data|-d\s/.test(c)), "the capture plan is GET only");
});
