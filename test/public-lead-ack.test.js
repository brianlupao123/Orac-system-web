import test from "node:test";
import assert from "node:assert/strict";
import { fetchPublicGoogleProfile, submitEnquiry } from "../src/api.js";

const enquiry = {
  company_name: "Fictional Mine",
  contact_name: "Test Contact",
  email: "test@example.invalid",
  service_need: "Inspect a conveyor",
  idempotencyKey: "test-public-lead-ack",
};

test("public Google prefill sends a credential only to the public API and returns contact fields", async (t) => {
  const previousUrl = process.env.VITE_ORAC_IOS_API_URL;
  process.env.VITE_ORAC_IOS_API_URL = "https://example.invalid/api/leads";
  t.after(() => {
    if (previousUrl === undefined) delete process.env.VITE_ORAC_IOS_API_URL;
    else process.env.VITE_ORAC_IOS_API_URL = previousUrl;
  });
  const signal = new AbortController().signal;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://example.invalid/api/public/google-profile");
    assert.equal(options.method, "POST");
    assert.equal(options.credentials, "omit");
    assert.equal(options.cache, "no-store");
    assert.equal(options.signal, signal);
    assert.deepEqual(JSON.parse(options.body), { credential: "synthetic-token" });
    return Response.json({ success: true, data: { name: "Visitor", email: "visitor@example.invalid", role: "ignore" } });
  });
  assert.deepEqual(await fetchPublicGoogleProfile("synthetic-token", signal), { name: "Visitor", email: "visitor@example.invalid" });
});

async function withResponse({ sync, body, contentType = "application/json", browser = false }, run) {
  const previous = {
    sync: process.env.VITE_ENABLE_ORAC_IOS_SYNC,
    url: process.env.VITE_ORAC_IOS_API_URL,
    fetch: globalThis.fetch,
    window: globalThis.window,
    localStorage: globalThis.localStorage,
  };
  process.env.VITE_ENABLE_ORAC_IOS_SYNC = sync ? "true" : "false";
  process.env.VITE_ORAC_IOS_API_URL = "https://example.invalid/api/leads";
  globalThis.fetch = async () => new Response(body, { status: 200, headers: { "Content-Type": contentType } });
  if (browser) {
    const values = new Map();
    globalThis.localStorage = {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    };
    globalThis.window = { location: { pathname: "/contact" }, dispatchEvent() {} };
  }
  try {
    return await run();
  } finally {
    for (const [key, value] of [["VITE_ENABLE_ORAC_IOS_SYNC", previous.sync], ["VITE_ORAC_IOS_API_URL", previous.url]]) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    for (const key of ["fetch", "window", "localStorage"]) {
      if (previous[key] === undefined) delete globalThis[key];
      else globalThis[key] = previous[key];
    }
  }
}

test("integrated lead requires an accepted response with a real reference", async () => {
  for (const body of ["<html>Site fallback</html>", JSON.stringify({ success: true }), JSON.stringify({ success: false, data: { id: "x" } })]) {
    // Never a receipt; the visitor is told it is unconfirmed and to retry (same key, so no duplicate).
    await withResponse({ sync: true, body }, () => assert.rejects(submitEnquiry(enquiry), /could not confirm that Orac Systems received your enquiry/i));
  }
  await withResponse({ sync: true, body: JSON.stringify({ success: true, data: { id: "lead-123" } }) }, async () => {
    const result = await submitEnquiry(enquiry);
    assert.equal(result.id, "lead-123");
    assert.equal(result.isDelivered, true);
  });
});

test("standalone endpoint does not accept HTML, missing IDs, or honeypot acknowledgements", async () => {
  for (const body of ["<html>Site fallback</html>", JSON.stringify({ ok: true }), JSON.stringify({ ok: true, id: "OK" })]) {
    await withResponse({ sync: false, body }, () => assert.rejects(submitEnquiry(enquiry), /No receiving service accepted/));
  }
  await withResponse({ sync: false, body: JSON.stringify({ ok: true, id: "ABC12345" }) }, async () => {
    const result = await submitEnquiry(enquiry);
    assert.equal(result.id, "ABC12345");
    assert.equal(result.isDelivered, true);
  });
});

test("browser-only saved copy is labelled undelivered", async () => {
  await withResponse({ sync: false, body: "<html>Site fallback</html>", browser: true }, async () => {
    const result = await submitEnquiry(enquiry);
    assert.equal(result.deliveryStatus, "recorded_in_cms");
    assert.equal(result.isDelivered, false);
    assert.ok(result.id);
  });
});
