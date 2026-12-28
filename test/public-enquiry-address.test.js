import test from "node:test";
import assert from "node:assert/strict";
import { fetchSlots, submitEnquiry, submitPublicFeedback } from "../src/api.js";

const API = "https://orac.example.invalid/api";
const enquiry = {
  company_name: "Fictional Mine",
  contact_name: "Test Contact",
  email: "test@example.invalid",
  service_need: "Inspect a conveyor",
};

// Sends one of each public form with the given hosting setting and returns the addresses that were called.
async function addressesFor(t, setting) {
  const names = ["VITE_ENABLE_ORAC_IOS_SYNC", "VITE_ORAC_IOS_API_URL"];
  const before = names.map((name) => process.env[name]);
  const calls = [];
  const mock = t.mock.method(globalThis, "fetch", async (url, options = {}) => {
    calls.push(`${options.method || "GET"} ${url}`);
    if (String(url).includes("/slots")) return Response.json({ success: true, data: { enabled: false, days: [] } });
    return Response.json({ success: true, data: { id: "lead-1", reference: "REF-1" } });
  });
  process.env.VITE_ENABLE_ORAC_IOS_SYNC = "true";
  process.env.VITE_ORAC_IOS_API_URL = setting;
  try {
    const quote = await submitEnquiry({ ...enquiry, idempotencyKey: "address-quote" });
    const survey = await submitEnquiry({ ...enquiry, name: "Test Contact", type: "survey", idempotencyKey: "address-survey" });
    await submitPublicFeedback({ rating_stars: 5, idempotencyKey: "address-feedback" });
    await fetchSlots(3);
    assert.equal(quote.isDelivered && survey.isDelivered, true);
    return calls;
  } finally {
    mock.mock.restore();
    names.forEach((name, i) => { if (before[i] === undefined) delete process.env[name]; else process.env[name] = before[i]; });
  }
}

const expected = [
  `POST ${API}/leads`,
  `POST ${API}/public/enquiries`,
  `POST ${API}/public/feedback`,
  `GET ${API}/public/slots?days=3`,
];

for (const [label, setting] of [
  ["the full address", `${API}/leads`],
  ["the live setting, which stops at /api", API],
  ["a trailing slash after /api", `${API}/`],
  ["a trailing slash after /leads", `${API}/leads/`],
  ["spaces and a line break from pasting", ` ${API}\n`],
]) {
  test(`every form reaches the right ORAC address with ${label}`, async (t) => {
    assert.deepEqual(await addressesFor(t, setting), expected);
  });
}

test("an address ORAC does not use is refused before any visitor details are sent", async (t) => {
  const before = { sync: process.env.VITE_ENABLE_ORAC_IOS_SYNC, url: process.env.VITE_ORAC_IOS_API_URL };
  t.after(() => {
    for (const [name, value] of [["VITE_ENABLE_ORAC_IOS_SYNC", before.sync], ["VITE_ORAC_IOS_API_URL", before.url]]) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  });
  const fetchMock = t.mock.method(globalThis, "fetch", async () => Response.json({ success: true, data: { id: "lead-1", reference: "REF-1" } }));
  process.env.VITE_ENABLE_ORAC_IOS_SYNC = "true";
  for (const setting of ["https://orac.example.invalid", "https://orac.example.invalid/portal", "https://orac.example.invalid/myapi"]) {
    process.env.VITE_ORAC_IOS_API_URL = setting;
    for (const send of [
      () => submitEnquiry({ ...enquiry, idempotencyKey: "refused-quote" }),
      () => submitEnquiry({ ...enquiry, name: "Test Contact", type: "survey", idempotencyKey: "refused-survey" }),
      () => submitPublicFeedback({ rating_stars: 5, idempotencyKey: "refused-feedback" }),
    ]) await assert.rejects(send, /booking connection is unavailable/, setting);
  }
  assert.equal(fetchMock.mock.callCount(), 0);
});
