import test from "node:test";
import assert from "node:assert/strict";
import { buildMessages, createMailer } from "../mailer.js";

const base = { id: "abcdef12-0000", createdAt: "2026-10-01T08:00:00Z", type: "quote", name: "Tendai", phone: "0777", email: "t@x.co", items: ["Sandblasting"], message: "Need it by Friday" };

test("staff email contains the key details", () => {
  const { staff } = buildMessages(base);
  assert.match(staff.subject, /Quote request from Tendai/);
  assert.match(staff.text, /Reference: ABCDEF12/);
  assert.match(staff.text, /Items: Sandblasting/);
  assert.equal(staff.replyTo, "t@x.co");
});

test("emergencies are flagged URGENT in the subject", () => {
  const { staff } = buildMessages({ ...base, type: "emergency" });
  assert.match(staff.subject, /^URGENT: EMERGENCY call-out/);
});

test("header injection via the name is neutralised", () => {
  const { staff, customer } = buildMessages({ ...base, name: "Bob\r\nBcc: attacker@evil.com" });
  assert.ok(!/[\r\n]/.test(staff.subject));
  assert.ok(!customer.text.split("\n")[0].includes("\r"));
});

test("no customer acknowledgement without an email or when disabled", () => {
  assert.equal(buildMessages({ ...base, email: "" }).customer, null);
  assert.equal(buildMessages(base, { acknowledge: false }).customer, null);
});

test("mailer is a safe no-op when SMTP is not configured", async () => {
  const m = await createMailer({}, { error() {} });
  assert.equal(m.enabled, false);
  assert.deepEqual(await m.notify(base), { sent: false });
});
