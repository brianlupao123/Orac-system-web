import test from "node:test";
import assert from "node:assert/strict";
import { submitEnquiry } from "../src/api.js";
import { itemText, toRequestedItems } from "../src/utils/requestedItems.js";

const items = [
  { id: "a", title: "Conveyor idler", quantity: "12", unit: "each" },
  { id: "b", title: "Belt splice" },
  { id: "c", title: "Gear oil", quantity: "2", unit: "drums" },
];

test("each item is sent with its quantity and unit, and never with a price", () => {
  assert.deepEqual(toRequestedItems([...items, { id: "d", title: " ", quantity: "3" }, { id: "e", title: "Bolt", quantity: "-1", price: 5 }]), [
    { description: "Conveyor idler", quantity: 12, unit: "each" }, { description: "Belt splice" }, { description: "Gear oil", quantity: 2, unit: "drums" }, { description: "Bolt" },
  ]);
  assert.equal(toRequestedItems(Array(50).fill({ title: "x" })).length, 40);
});

test("the enquiry text carries the quantities too, so no detail is lost", () => {
  assert.deepEqual(items.map(itemText), ["12 each: Conveyor idler", "Belt splice", "2 drums: Gear oil"]);
});

test("the enquiry sent to ORAC includes the items only when there are some", async (t) => {
  const before = { sync: process.env.VITE_ENABLE_ORAC_IOS_SYNC, url: process.env.VITE_ORAC_IOS_API_URL };
  process.env.VITE_ENABLE_ORAC_IOS_SYNC = "true";
  process.env.VITE_ORAC_IOS_API_URL = "https://orac.example.invalid/api/leads";
  t.after(() => {
    for (const [name, value] of [["VITE_ENABLE_ORAC_IOS_SYNC", before.sync], ["VITE_ORAC_IOS_API_URL", before.url]]) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  });
  const sent = [];
  t.mock.method(globalThis, "fetch", async (_url, options) => { sent.push(JSON.parse(options.body)); return Response.json({ success: true, data: { id: "lead-1" } }); });
  const enquiry = { contact_name: "Test", company_name: "Fictional Mine", email: "t@example.invalid", service_need: "Idlers" };
  await submitEnquiry({ ...enquiry, requested_items: toRequestedItems(items) });
  await submitEnquiry(enquiry);
  assert.equal(sent[0].requested_items.length, 3);
  assert.equal(Object.hasOwn(sent[1], "requested_items"), false);
});
