import test from "node:test";
import assert from "node:assert/strict";
import { createAuth } from "../auth.js";

test("correct password yields a token that verifies", () => {
  const a = createAuth({ password: "s3cret", secret: "k" });
  const t = a.login("s3cret");
  assert.ok(t);
  assert.equal(a.verify(t), true);
});

test("wrong or missing password is rejected", () => {
  const a = createAuth({ password: "s3cret", secret: "k" });
  assert.equal(a.login("nope"), null);
  assert.equal(a.login(undefined), null);
});

test("tampered, malformed and foreign tokens fail", () => {
  const a = createAuth({ password: "p", secret: "k" });
  const other = createAuth({ password: "p", secret: "different" });
  const t = a.login("p");
  const [payload, sig] = t.split(".");
  const forged = Buffer.from(JSON.stringify({ exp: Date.now() + 1e12 })).toString("base64url");
  assert.equal(a.verify(`${forged}.${sig}`), false);
  assert.equal(a.verify(`${payload}.x${sig}`), false);
  assert.equal(a.verify(t + ".extra"), false);
  assert.equal(a.verify("garbage"), false);
  assert.equal(a.verify(undefined), false);
  assert.equal(a.verify(other.login("p")), false);
});

test("tokens expire", () => {
  let now = 1_000_000;
  const a = createAuth({ password: "p", secret: "k", ttlMs: 1000, now: () => now });
  const t = a.login("p");
  assert.equal(a.verify(t), true);
  now += 1001;
  assert.equal(a.verify(t), false);
});

test("admin is disabled when no password is configured", () => {
  const a = createAuth({});
  assert.equal(a.enabled, false);
  assert.equal(a.login("anything"), null);
  assert.equal(a.verify("x.y"), false);
});
