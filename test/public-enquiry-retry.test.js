// A public enquiry is confirmed only when ORAC saved it, a retry after a lost reply never saves it twice, and a
// failure tells the visitor what to do. Fictional data; fetch is replaced by a small in-memory ORAC that keeps
// Idempotency-Keys the way orac-backend/src/idempotency.js does.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { submitEnquiry, ENQUIRY_UNCONFIRMED_MESSAGE, ENQUIRY_RATE_LIMITED_MESSAGE } from "../src/api.js";
import { nextRetryKey } from "../src/utils/enquiryRetryKey.js";

const KEY = "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed";
const enquiry = {
  contact_name: "Rudo Fictional-Buyer", company_name: "Fictional Mining Co (Rehearsal)", email: "rehearsal.buyer@example.invalid",
  phone: "", service_need: "Fictional rehearsal: quote conveyor idlers", mine_site: "", urgency: "standard", type: "contact"
};

function useIntegratedSite(t) {
  const previous = { sync: process.env.VITE_ENABLE_ORAC_IOS_SYNC, url: process.env.VITE_ORAC_IOS_API_URL };
  process.env.VITE_ENABLE_ORAC_IOS_SYNC = "true";
  process.env.VITE_ORAC_IOS_API_URL = "https://orac.example.invalid/api/leads";
  t.after(() => {
    for (const [name, value] of [["VITE_ENABLE_ORAC_IOS_SYNC", previous.sync], ["VITE_ORAC_IOS_API_URL", previous.url]]) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  });
}

// Minimal ORAC: saves a lead per new key, replays the original for a known key.
function fakeOrac() {
  const keys = new Map(); const leads = []; const seenKeys = [];
  return {
    leads, seenKeys,
    save(options) {
      const key = options.headers["Idempotency-Key"]; seenKeys.push(key);
      if (keys.has(key)) return { replay: true, body: { ...keys.get(key), idempotent_replay: true } };
      const lead = { id: `lead_fict_${leads.length + 1}`, ...JSON.parse(options.body), status: "New" };
      leads.push(lead); const body = { success: true, data: lead }; keys.set(key, body);
      return { replay: false, body };
    }
  };
}

test("a reply lost after ORAC saved is 'not confirmed'; the retry with the same key returns the original, saved once", async (t) => {
  useIntegratedSite(t);
  const orac = fakeOrac();
  let call = 0;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    call += 1;
    const { body } = orac.save(options);
    if (call === 1) throw new TypeError("Failed to fetch"); // saved, then the connection dropped
    return Response.json(body);
  });
  await assert.rejects(submitEnquiry({ ...enquiry, idempotencyKey: KEY }), (err) => err.code === "ENQUIRY_UNCONFIRMED" && err.message === ENQUIRY_UNCONFIRMED_MESSAGE);
  const retried = await submitEnquiry({ ...enquiry, idempotencyKey: KEY });
  assert.equal(retried.id, "lead_fict_1");
  assert.equal(retried.idempotent_replay, true);
  assert.deepEqual([orac.leads.length, orac.seenKeys], [1, [KEY, KEY]]);
});

test("a reply cut part-way (headers arrived, body broken) is 'not confirmed', never 'failed with status 200'", async (t) => {
  useIntegratedSite(t);
  t.mock.method(globalThis, "fetch", async () => new Response('{"success":true,"data":{"id":"lead_fi', { status: 200, headers: { "Content-Type": "application/json" } }));
  await assert.rejects(submitEnquiry({ ...enquiry, idempotencyKey: KEY }), (err) => err.code === "ENQUIRY_UNCONFIRMED" && !/status 200/.test(err.message));
});

test("a stalled request gives up after the timeout and says so; it is never shown as received", async (t) => {
  useIntegratedSite(t);
  let aborted = false;
  t.mock.method(globalThis, "fetch", (url, options) => new Promise((resolve, reject) => {
    options.signal.addEventListener("abort", () => { aborted = true; reject(new DOMException("The operation was aborted.", "AbortError")); });
  }));
  const started = Date.now();
  await assert.rejects(submitEnquiry({ ...enquiry, idempotencyKey: KEY }, { timeoutMs: 50 }), (err) => err.code === "ENQUIRY_UNCONFIRMED");
  assert.ok(aborted, "the request is cancelled");
  assert.ok(Date.now() - started < 2000);
  // The survey booking path uses the same timeout.
  await assert.rejects(submitEnquiry({ type: "survey", name: "Rudo Fictional-Buyer", email: "rehearsal.buyer@example.invalid", idempotencyKey: KEY }, { timeoutMs: 50 }),
    (err) => err.code === "ENQUIRY_UNCONFIRMED");
});

test("server errors are 'not confirmed', rate limits say wait, and a refused form shows ORAC's own reason", async (t) => {
  useIntegratedSite(t);
  let reply;
  t.mock.method(globalThis, "fetch", async () => reply());
  for (const status of [500, 502, 503, 504]) {
    reply = () => Response.json({ success: false, message: "Internal server error" }, { status });
    await assert.rejects(submitEnquiry({ ...enquiry, idempotencyKey: KEY }), (err) => err.code === "ENQUIRY_UNCONFIRMED", `status ${status}`);
  }
  reply = () => Response.json({ success: false, message: "Too many requests" }, { status: 429 });
  await assert.rejects(submitEnquiry({ ...enquiry, idempotencyKey: KEY }), { message: ENQUIRY_RATE_LIMITED_MESSAGE });
  reply = () => Response.json({ success: false, message: "email: Invalid email" }, { status: 400 });
  await assert.rejects(submitEnquiry({ ...enquiry, idempotencyKey: KEY }), (err) => err.message === "email: Invalid email" && err.code !== "ENQUIRY_UNCONFIRMED");
  reply = () => Response.json({ success: true, data: {} }, { status: 200 });
  await assert.rejects(submitEnquiry({ ...enquiry, idempotencyKey: KEY }), (err) => err.code === "ENQUIRY_UNCONFIRMED", "a 200 without a saved reference is not a receipt");
});

test("one key per enquiry: the same details keep their key, changed details get a new one", () => {
  let n = 0; const make = () => `key-${++n}`;
  const first = nextRetryKey(null, enquiry, make);
  assert.equal(nextRetryKey(first, { ...enquiry }, make), first, "a retry with unchanged details reuses the key");
  const changed = nextRetryKey(first, { ...enquiry, service_need: "A different request" }, make);
  assert.notEqual(changed.key, first.key);
  assert.equal(nextRetryKey({ fingerprint: first.fingerprint, key: "" }, enquiry, make).key, "key-3", "an empty key is never reused");
});

test("Contact and Quote send the retry key, keep it until ORAC confirms, and drop it after success or a key conflict", () => {
  for (const page of ["Contact.jsx", "Quote.jsx"]) {
    const src = readFileSync(new URL(`../src/pages/${page}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
    assert.match(src, /retry\.current = nextRetryKey\(retry\.current, enquiry\);/, page);
    assert.match(src, /submitEnquiry\(\{ \.\.\.enquiry, idempotencyKey: retry\.current\.key \}\)/, page);
    assert.match(src, /idempotencyKey: retry\.current\.key \}\);\n\s+retry\.current = null;/, `${page}: cleared only after success`);
    assert.match(src, /if \(err\.code === "IDEMPOTENCY_KEY_CONFLICT"\) retry\.current = null;/, page);
    assert.match(src, /className="alert" role="alert"/, `${page}: the failure is announced`);
  }
});

// ── Reload safety (patch 04) ──────────────────────────────────────────────────────────────────────────────────────
// The key used to live only in a React ref, so a reload after a lost reply started a NEW enquiry and ORAC saved it twice.
import * as retryKeys from "../src/utils/enquiryRetryKey.js";

class MemoryStorage {
  constructor() { this.map = new Map(); }
  get length() { return this.map.size; }
  key(i) { return [...this.map.keys()][i] ?? null; }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(k, String(v)); }
  removeItem(k) { this.map.delete(k); }
  retryRecords() { return [...this.map].filter(([k]) => k.startsWith("orac.enquiry.retry.")); }
}

function useTabStorage(t, storage = new MemoryStorage()) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  Object.defineProperty(globalThis, "sessionStorage", { value: storage, configurable: true, writable: true });
  t.after(() => { if (previous) Object.defineProperty(globalThis, "sessionStorage", previous); else delete globalThis.sessionStorage; });
  return storage;
}

// A fresh page: no React ref, no module state. Only sessionStorage survives a reload.
const freshPage = (n) => { let i = 0; return (payload) => retryKeys.nextRetryKey(null, payload, () => `page${n}-key-${++i}-aaaa`); };

// ORAC that also refuses a known key reused with different details (HTTP 409), as orac-backend/src/idempotency.js does.
function strictOrac() {
  const orac = fakeOrac(); const bodies = new Map();
  return Object.assign(orac, {
    handle(options) {
      const key = options.headers["Idempotency-Key"];
      if (bodies.has(key) && bodies.get(key) !== options.body) return { status: 409, body: { success: false, message: "Idempotency-Key reused with a different request" } };
      bodies.set(key, options.body);
      return { status: 200, body: orac.save(options).body };
    }
  });
}

test("a reply lost after ORAC saved, then a page reload: the retry reuses the key and ORAC holds one enquiry", async (t) => {
  useIntegratedSite(t); const storage = useTabStorage(t);
  const orac = strictOrac(); let call = 0;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const { status, body } = orac.handle(options); call += 1;
    if (call === 1) throw new TypeError("Failed to fetch"); // saved, then the connection dropped
    return Response.json(body, { status });
  });
  const before = freshPage(1)(enquiry);
  await assert.rejects(submitEnquiry({ ...enquiry, idempotencyKey: before.key }), (err) => err.code === "ENQUIRY_UNCONFIRMED");
  assert.equal(storage.retryRecords().length, 1, "the key is kept while ORAC has not confirmed");

  const after = freshPage(2)({ ...enquiry }); // reload: visitor types the same details again
  assert.equal(after.key, before.key, "same details after a reload reuse the key");
  const receipt = await submitEnquiry({ ...enquiry, idempotencyKey: after.key });
  assert.equal(receipt.id, "lead_fict_1");
  assert.equal(receipt.idempotent_replay, true);
  assert.equal(orac.leads.length, 1, "ORAC saved the enquiry once");
  assert.deepEqual(orac.seenKeys, [before.key, before.key]);
  assert.equal(storage.retryRecords().length, 0, "a confirmed receipt drops the stored key");
  assert.notEqual(freshPage(3)(enquiry).key, before.key, "a new, deliberate enquiry with the same details gets its own key");
});

test("changed details rotate the key, before and after a reload; a stale key is refused by ORAC and then dropped", async (t) => {
  useIntegratedSite(t); const storage = useTabStorage(t);
  const orac = strictOrac();
  t.mock.method(globalThis, "fetch", async (url, options) => { const { status, body } = orac.handle(options); return Response.json(body, { status }); });
  const first = freshPage(1)(enquiry);
  const edited = { ...enquiry, service_need: "Fictional rehearsal: quote conveyor idlers AND pulleys" };
  const second = freshPage(2)(edited);
  assert.notEqual(second.key, first.key, "different details are a different enquiry");
  assert.equal(retryKeys.nextRetryKey(first, { ...enquiry, phone: "+263 77 000 0000" }, () => "unused-key-000").key, "unused-key-000", "in the same page too");
  assert.equal(freshPage(3)(enquiry).key, first.key, "the first details still map to their own key after a reload");

  // Reusing the first key for edited details is a 409: the key is dropped and the next try uses a new one.
  await submitEnquiry({ ...enquiry, idempotencyKey: first.key });
  await assert.rejects(submitEnquiry({ ...edited, idempotencyKey: first.key }), (err) => err.code === "IDEMPOTENCY_KEY_CONFLICT");
  assert.equal(orac.leads.length, 1, "the conflicting request saved nothing");
  const staleSlot = storage.retryRecords().filter(([, v]) => v.includes(first.key));
  assert.equal(staleSlot.length, 0, "the conflicting key is no longer stored");
});

test("stored keys expire before ORAC forgets them, ignore tampering, store no visitor details, and stay bounded", () => {
  const storage = new MemoryStorage(); let n = 0; const make = () => `bound-key-${++n}-aaaa`; let clock = 1_000_000;
  const opts = () => ({ storage, now: () => clock });
  const first = retryKeys.nextRetryKey(null, enquiry, make, opts());
  assert.equal(retryKeys.nextRetryKey(null, enquiry, make, opts()).key, first.key);
  const dump = JSON.stringify([...storage.map]);
  for (const detail of ["Rudo", "example.invalid", "conveyor", "Fictional Mining"]) assert.ok(!dump.includes(detail), `${detail} is not stored`);
  clock += retryKeys.RETRY_KEY_TTL_MS - 1;
  assert.equal(retryKeys.nextRetryKey(null, enquiry, make, opts()).key, first.key, "still valid just inside the window");
  clock += 2;
  assert.notEqual(retryKeys.nextRetryKey(null, enquiry, make, opts()).key, first.key, "expired: a new key");
  assert.ok(retryKeys.RETRY_KEY_TTL_MS < 24 * 60 * 60 * 1000);
  const [slot] = [...storage.map.keys()];
  storage.setItem(slot, JSON.stringify({ v: 1, key: "bad key\r\nX-Injected: 1", at: clock }));
  assert.ok(!/\s/.test(retryKeys.nextRetryKey(null, enquiry, make, opts()).key), "a tampered record is ignored");
  for (let i = 0; i < 12; i += 1) retryKeys.nextRetryKey(null, { ...enquiry, phone: `+263000000${i}` }, make, opts());
  assert.ok(storage.map.size <= 5, "no more than five pending enquiries are kept");
});

test("blocked or broken storage falls back to the in-page key and never throws", () => {
  const broken = { get length() { throw new Error("SecurityError"); }, key() { throw new Error("x"); }, getItem() { throw new Error("x"); }, setItem() { throw new Error("QuotaExceeded"); }, removeItem() { throw new Error("x"); } };
  let n = 0; const make = () => `mem-key-${++n}-aaaa`;
  const first = retryKeys.nextRetryKey(null, enquiry, make, { storage: broken });
  assert.equal(retryKeys.nextRetryKey(first, enquiry, make, { storage: broken }), first, "same details in the same page still reuse the key");
  assert.doesNotThrow(() => retryKeys.forgetRetryKey(first.key, { storage: broken }));
  assert.equal(retryKeys.nextRetryKey(null, enquiry, make, { storage: null }).key, "mem-key-2-aaaa");
});

test("public chat retries the same details and acknowledges only a confirmed response", () => {
  const chat = readFileSync(new URL("../src/components/ChatWidget.jsx", import.meta.url), "utf8");
  assert.ok(chat.includes("if (isBackendSyncEnabled()) retry.current = nextRetryKey(retry.current, enquiry)"));
  assert.ok(chat.includes("await submitEnquiry({ ...enquiry, idempotencyKey: retry.current?.key })"));
  assert.ok(chat.includes("onClick={() => sendIntake(need, answers)}"));
  assert.ok(chat.includes('if (err.code === "IDEMPOTENCY_KEY_CONFLICT") retry.current = null'));
  assert.match(chat, /if \(!intake \|\| sending\.current\) return;\s*sending\.current = true/);
  assert.match(chat, /phase === "error" && retry\.current/);
  assert.match(chat, /demo_server_accepted/);
  assert.doesNotMatch(chat, /recorded_in_cms/);
});
