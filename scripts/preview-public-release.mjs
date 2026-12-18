#!/usr/bin/env node
// Preview-only release check for the public website. OFFLINE and read-only: it reads local files and environment
// values, never makes a network request, never deploys, and never touches WordPress, DNS or Vercel aliases.
//
//   node scripts/preview-public-release.mjs --config scripts/preview-public-release.fixtures/config.json \
//        --env-file <preview env file> [--preview-vercel-json <file>] [--tracked-vercel-json vercel.json] [--dist dist]
//
// It refuses (exit 1) when the configuration could send a preview build to a different environment than intended:
//   - VERCEL_ENV says anything other than "preview", or the API target is on the forbidden (production) list;
//   - an absolute API origin that is not on the explicit staging allow-list (fail closed);
//   - a same-origin target (/api/leads) that the preview's vercel.json does not proxy to an allowed staging origin
//     before the SPA catch-all (the catch-all would answer with index.html, which the form reports as "unconfirmed");
//   - a proxy rewrite to a forbidden or unlisted origin, or any proxy rewrite committed in the tracked vercel.json
//     (the staging rewrite must never reach the production site);
//   - a built bundle (--dist) that embeds a forbidden origin or a different leads URL than the configured one.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const PUBLIC_RESOURCES = ["enquiries", "slots", "google-profile", "feedback"]; // src/api.js integratedBookingUrl()
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function originOf(value) {
  try { const u = new URL(value); return u.origin === "null" ? null : u.origin; } catch { return null; }
}
const normOrigin = (v) => originOf(v) ?? String(v).replace(/\/+$/, "");

export function parseEnvText(text) {
  const out = {};
  for (const line of String(text).split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (!m || m[1].startsWith("#")) continue;
    out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
  return out;
}

// Minimal Vercel source matcher: literal paths, (.*), :name, :name*, :name+ (what this site's vercel.json can use).
export function sourceToRegExp(source) {
  let re = "";
  for (let i = 0; i < source.length;) {
    const rest = source.slice(i);
    let m;
    if ((m = /^\(\.\*\)/.exec(rest))) { re += ".*"; i += m[0].length; }
    else if ((m = /^:[A-Za-z_][A-Za-z0-9_]*([*+?]?)/.exec(rest))) { re += m[1] === "*" ? "(?:.*)" : m[1] === "+" ? "(?:.+)" : m[1] === "?" ? "(?:[^/]*)" : "(?:[^/]+)"; i += m[0].length; }
    else { re += source[i].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); i += 1; }
  }
  return new RegExp(`^${re.replace(/\/\(\?:\.\*\)$/, "(?:/.*)?")}$`);
}

export function firstRewrite(vercelJson, requestPath) {
  for (const rule of vercelJson?.rewrites ?? []) {
    if (typeof rule?.source === "string" && sourceToRegExp(rule.source).test(requestPath)) return rule;
  }
  return null;
}

const isAbsolute = (value) => /^[a-z][a-z0-9+.-]*:/i.test(String(value));

export function requestPathsFor(leadsPath) {
  const base = leadsPath.replace(/\/leads\/?$/, "/public/");
  return [leadsPath.replace(/\/$/, ""), ...PUBLIC_RESOURCES.map((r) => base + r)];
}

export function checkPreviewRelease({ env = {}, previewVercelJson = null, trackedVercelJson = null, config = {}, dist = null } = {}) {
  const errors = []; const notes = [];
  const allowed = new Set((config.allowedApiOrigins ?? []).map(normOrigin));
  const forbidden = new Set((config.forbiddenOrigins ?? []).map(normOrigin));
  const previews = new Set((config.previewOrigins ?? []).map(normOrigin));
  if (!allowed.size) errors.push("config.allowedApiOrigins is empty: name the staging API origin(s) this preview may use (fail closed).");
  if (!forbidden.size) errors.push("config.forbiddenOrigins is empty: list the production API and public-site origins this preview must never use.");
  for (const o of allowed) if (forbidden.has(o)) errors.push(`${o} is on both the allowed and the forbidden list.`);

  // 1. Preview only.
  if (env.VERCEL_ENV !== undefined && env.VERCEL_ENV !== "") {
    if (env.VERCEL_ENV !== "preview") errors.push(`VERCEL_ENV is "${env.VERCEL_ENV}". This check is for preview builds only; it will not bless a ${env.VERCEL_ENV} release.`);
  } else notes.push("VERCEL_ENV is not set (local run); treating this as a preview rehearsal.");

  // 2. The integrated flag must be on, otherwise forms post to /api/enquiries, which a static Vercel site does not serve.
  if (env.VITE_ENABLE_ORAC_IOS_SYNC !== "true") errors.push('VITE_ENABLE_ORAC_IOS_SYNC must be exactly "true" for the integrated enquiry path; with it off the form posts to /api/enquiries, which this static site does not serve.');

  // 3. The API target.
  const target = env.VITE_ORAC_IOS_API_URL;
  let leadsPath = "/api/leads"; let sameOrigin = true; let targetOrigin = null;
  if (!target) {
    notes.push("VITE_ORAC_IOS_API_URL is not set; the code falls back to the same-origin /api/leads.");
  } else if (!isAbsolute(target)) {
    if (!/^\/(?!\/)[\w./-]*\/leads\/?$/.test(target)) errors.push(`VITE_ORAC_IOS_API_URL "${target}" is a relative target but not a same-origin path ending in /leads.`);
    else leadsPath = target;
  } else {
    let url;
    try { url = new URL(target); } catch { url = null; }
    if (!url) errors.push("VITE_ORAC_IOS_API_URL is not a valid URL.");
    else {
      targetOrigin = url.origin; sameOrigin = previews.has(url.origin); leadsPath = url.pathname;
      const shown = `${url.origin}${url.pathname}`;
      if (url.username || url.password) errors.push("VITE_ORAC_IOS_API_URL must not contain credentials.");
      if (url.search || url.hash) errors.push("VITE_ORAC_IOS_API_URL must not carry a query string or fragment.");
      if (url.protocol !== "https:" && !(url.protocol === "http:" && LOCAL_HOSTS.has(url.hostname))) errors.push(`VITE_ORAC_IOS_API_URL ${shown} must use https (http only for localhost).`);
      if (!/\/leads\/?$/.test(url.pathname)) errors.push(`VITE_ORAC_IOS_API_URL ${shown} must end in /leads (src/api.js derives the /public/* URLs from it).`);
      if (forbidden.has(url.origin)) errors.push(`CROSS-ENVIRONMENT: ${shown} is on the forbidden (production/public) list.`);
      else if (!sameOrigin && !allowed.has(url.origin)) errors.push(`${shown} is not on the staging allow-list (allowedApiOrigins) nor a listed preview origin.`);
      if (sameOrigin && previews.size) notes.push(`${url.origin} is a listed preview origin: treated as same-origin and proxied.`);
    }
  }

  // 4. Proxy rewrites in the preview's vercel.json.
  const preview = previewVercelJson ?? trackedVercelJson;
  for (const rule of preview?.rewrites ?? []) {
    if (isAbsolute(rule?.destination)) {
      const o = originOf(rule.destination);
      if (!o) errors.push(`Rewrite ${rule.source} has an unreadable destination.`);
      else if (forbidden.has(o)) errors.push(`CROSS-ENVIRONMENT: rewrite ${rule.source} proxies to forbidden origin ${o}.`);
      else if (!allowed.has(o)) errors.push(`Rewrite ${rule.source} proxies to ${o}, which is not on the staging allow-list.`);
    }
  }
  if (sameOrigin) {
    for (const p of requestPathsFor(leadsPath)) {
      const rule = firstRewrite(preview, p);
      if (!rule) errors.push(`${p}: no rewrite matches, so Vercel answers the browser's POST without reaching ORAC.`);
      else if (!isAbsolute(rule.destination)) errors.push(`${p}: the first matching rewrite (${rule.source}) is a same-site fallback (${rule.destination}), so index.html answers instead of ORAC. Put the staging proxy rewrite before it.`);
    }
  } else if (targetOrigin) notes.push(`Browser calls ${targetOrigin} directly: no proxy needed. The API's CORS allow-list for the preview origin is NOT checked here (needs the staging API).`);

  // 5. The tracked (production-bound) vercel.json must hold no proxy rewrite.
  for (const rule of trackedVercelJson?.rewrites ?? []) {
    if (isAbsolute(rule?.destination)) errors.push(`The tracked vercel.json contains a proxy rewrite (${rule.source} -> ${originOf(rule.destination) ?? "?"}). Staging proxy rewrites belong only in the preview configuration.`);
  }

  // 6. A built bundle must match the configuration.
  if (dist) {
    const urls = new Set();
    for (const file of dist.files) {
      for (const o of forbidden) if (file.text.includes(o)) errors.push(`dist/${file.name} embeds forbidden origin ${o}.`);
      for (const m of file.text.matchAll(/https?:\/\/[^"'`\s\\)]+\/leads\/?/g)) urls.add(m[0]);
    }
    for (const u of urls) {
      if (target && u.replace(/\/$/, "") !== target.replace(/\/$/, "")) errors.push(`dist embeds ${u}, which differs from the configured VITE_ORAC_IOS_API_URL: the bundle was built for another environment.`);
      else if (!target) errors.push(`dist embeds ${u} but no VITE_ORAC_IOS_API_URL is configured.`);
    }
    if (target && isAbsolute(target) && !dist.files.some((f) => f.text.includes(target.replace(/\/$/, "")))) errors.push("dist does not contain the configured API URL: rebuild with this environment before releasing.");
    notes.push(`Scanned ${dist.files.length} built file(s).`);
  }

  return { ok: errors.length === 0, errors, notes, resolved: { target: target || "/api/leads (default)", sameOrigin, requestPaths: requestPathsFor(leadsPath) } };
}

function readJson(file) { return JSON.parse(fs.readFileSync(file, "utf8")); }
function readDist(dir) {
  const files = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(?:js|mjs|html|css)$/.test(entry.name) && fs.statSync(full).size < 20 * 1024 * 1024) files.push({ name: path.relative(dir, full).split(path.sep).join("/"), text: fs.readFileSync(full, "utf8") });
    }
  };
  walk(dir);
  return { files };
}

export function main(argv = process.argv.slice(2), env = process.env, out = console) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (!argv[i].startsWith("--")) throw new Error(`Unexpected argument ${argv[i]}`);
    const name = argv[i].slice(2);
    args[name] = name === "json" ? true : argv[++i];
  }
  const known = new Set(["config", "env-file", "preview-vercel-json", "tracked-vercel-json", "dist", "json"]);
  for (const k of Object.keys(args)) if (!known.has(k)) throw new Error(`Unknown option --${k}`);
  if (!args.config) throw new Error("--config <file> is required (allowed staging origins, forbidden production origins).");
  const useEnv = { ...Object.fromEntries(Object.entries(env).filter(([k]) => /^(?:VITE_ENABLE_ORAC_IOS_SYNC|VITE_ORAC_IOS_API_URL|VERCEL_ENV)$/.test(k))) };
  if (args["env-file"]) Object.assign(useEnv, Object.fromEntries(Object.entries(parseEnvText(fs.readFileSync(args["env-file"], "utf8"))).filter(([k]) => /^(?:VITE_ENABLE_ORAC_IOS_SYNC|VITE_ORAC_IOS_API_URL|VERCEL_ENV)$/.test(k))));
  const trackedPath = args["tracked-vercel-json"] ?? "vercel.json";
  const result = checkPreviewRelease({
    env: useEnv,
    config: readJson(args.config),
    trackedVercelJson: fs.existsSync(trackedPath) ? readJson(trackedPath) : null,
    previewVercelJson: args["preview-vercel-json"] ? readJson(args["preview-vercel-json"]) : null,
    dist: args.dist ? readDist(args.dist) : null,
  });
  if (args.json) out.log(JSON.stringify(result, null, 2));
  else {
    out.log(`Preview release check: ${result.ok ? "PASS" : "REFUSED"}`);
    out.log(`  API target : ${result.resolved.target}`);
    out.log(`  checked    : ${result.resolved.requestPaths.join(", ")}`);
    for (const n of result.notes) out.log(`  note       : ${n}`);
    for (const e of result.errors) out.log(`  REFUSED    : ${e}`);
    out.log("  This check made no network request and changed nothing.");
  }
  return result.ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.exit(main()); } catch (error) { console.error(`Stopped: ${error.message}`); process.exit(2); }
}
