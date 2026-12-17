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
