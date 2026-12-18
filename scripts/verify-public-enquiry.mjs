#!/usr/bin/env node
// Local verification for the public enquiry patch. Offline: no live service, no database, no email, no deploy.
//   node scripts/verify-public-enquiry.mjs            retry/receipt/ack tests + release checks + fixture runs
//   node scripts/verify-public-enquiry.mjs --build    also runs `npm run build` (needs `npm ci` first)
//   node scripts/verify-public-enquiry.mjs --without-receipt   skip public-intake-receipt.test.js (partial checkouts only)
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const flags = new Set(process.argv.slice(2));
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(?:SMTP_|PG|DATABASE_|ORAC_|VERCEL_|FLY_|NEON_|VITE_)/i.test(k)));
Object.assign(env, { NODE_ENV: "test", COMMUNICATIONS_DRY_RUN: "true" });

const tests = ["test/public-enquiry-retry.test.js", "test/public-lead-ack.test.js", ...(flags.has("--without-receipt") ? [] : ["test/public-intake-receipt.test.js"]), "test/public-enquiry-release.test.js"];
const fixtures = "scripts/preview-public-release.fixtures/";
const release = ["scripts/preview-public-release.mjs", "--config", `${fixtures}config.json`, "--tracked-vercel-json", `${fixtures}vercel.tracked.json`];
const steps = [
  ["unit tests", ["--test", ...tests], 0],
  ["release check: staging preview shape passes", [...release, "--env-file", `${fixtures}preview.env`, "--preview-vercel-json", `${fixtures}vercel.preview.json`], 0],
  ["release check: production target is refused", [...release, "--env-file", `${fixtures}preview-production-target.env`, "--preview-vercel-json", `${fixtures}vercel.preview.json`], 1],
  ["release check: SPA-only vercel.json is refused for /api/leads", [...release, "--env-file", `${fixtures}preview.env`], 1],
  ["WordPress vs Vercel dry run", ["scripts/preview-public-release-compare.mjs", "--wordpress", `${fixtures}wordpress.manifest.json`, "--vercel", `${fixtures}vercel.manifest.json`], 0],
];
if (flags.has("--build")) steps.push(["npm run build", null, 0]);

let failed = 0;
for (const [name, args, expected] of steps) {
  process.stdout.write(`\n== ${name}\n`);
  const result = args
    ? spawnSync(process.execPath, args, { cwd: root, env, stdio: "inherit" })
    : spawnSync(process.platform === "win32" ? "npm.cmd" : "npm", ["run", "build"], { cwd: root, env: process.env, stdio: "inherit", shell: process.platform === "win32" });
  const ok = result.status === expected;
  if (!ok) failed += 1;
  console.log(`-> ${ok ? "OK" : "FAILED"} (exit ${result.status}, expected ${expected})`);
}
console.log(failed ? `\n${failed} step(s) failed.` : "\nAll local checks passed.");
process.exit(failed ? 1 : 0);
