import test from "node:test";
import assert from "node:assert/strict";
import { submitPublicFeedback } from "../src/api.js";

const KEY = "3f2b8c1e-9d4a-4e6b-8a1c-5d7e9f0a1b2c";
const form = { rating_stars: 4, comments: "Synthetic comment", idempotencyKey: KEY, guest_name: "ignored", contact_email: "ignored@example.invalid" };

function withEnv(t) {
  const prev = process.env.VITE_ORAC_IOS_API_URL;
  process.env.VITE_ORAC_IOS_API_URL = "https://example.invalid/api/leads";
  t.after(() => { if (prev === undefined) delete process.env.VITE_ORAC_IOS_API_URL; else process.env.VITE_ORAC_IOS_API_URL = prev; });
}

test("guest feedback goes only to the public API, anonymous, with the idempotency key and no credentials", async (t) => {
  withEnv(t);
  t.mock.method(globalThis, "fetch", async (url, o) => {
    assert.equal(url, "https://example.invalid/api/public/feedback");
    assert.equal(o.method, "POST");
    assert.equal(o.credentials, "omit");
    assert.equal(o.headers["Idempotency-Key"], KEY);
    const sent = JSON.parse(o.body);
    // undefined properties are dropped by JSON; nothing identifying may be sent
    assert.ok(Object.keys(sent).every((k) => ["comments", "rating_stars", "website"].includes(k)), Object.keys(sent).join());
    assert.ok(!("guest_name" in sent) && !("contact_email" in sent) && !("idempotencyKey" in sent));
    assert.equal(sent.rating_stars, 4);
    return Response.json({ success: true, data: { reference: "AB12CD34" } }, { status: 201 });
  });
  assert.deepEqual(await submitPublicFeedback(form), { reference: "AB12CD34" });
});

test("a retry after a lost response reuses the same key", async (t) => {
  withEnv(t);
  const keys = [];
  let n = 0;
  t.mock.method(globalThis, "fetch", async (_u, o) => {
    keys.push(o.headers["Idempotency-Key"]);
    if (++n === 1) throw new TypeError("network lost");
    return Response.json({ success: true, data: { reference: "AB12CD34" } }, { status: 201 });
  });
  await assert.rejects(submitPublicFeedback(form));
  assert.equal((await submitPublicFeedback(form)).reference, "AB12CD34");
  assert.deepEqual(keys, [KEY, KEY]);
});

test("no acknowledgement without a real ORAC reference; no local fallback", async (t) => {
  withEnv(t);
  for (const make of [
    () => new Response("<html>fallback</html>", { status: 200, headers: { "Content-Type": "text/html" } }),
    () => Response.json({ success: true }),
    () => Response.json({ success: false, data: { reference: "X" } }),
    () => Response.json({ success: false, message: "Rating must be a whole number from 1 to 5." }, { status: 400 })
  ]) {
    t.mock.method(globalThis, "fetch", async () => make());
    await assert.rejects(submitPublicFeedback(form));
  }
  t.mock.method(globalThis, "fetch", async () => Response.json({}, { status: 429 }));
  await assert.rejects(submitPublicFeedback(form), /Too many submissions/);
});
