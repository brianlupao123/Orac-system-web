import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "orac-"));
process.env.ENQUIRIES_FILE = path.join(dir, "enq.json");
const { validate, saveEnquiry, updateEnquiry, listEnquiries, toCsv } = await import("../enquiries.js");

const good = { type: "quote", name: "Tendai", phone: "0777", items: ["Hot & Cold Vulcanizing"] };

test("validation accepts good input and trims", () => {
  const { errors, record } = validate({ ...good, name: "  Tendai  " });
  assert.deepEqual(errors, []);
  assert.equal(record.name, "Tendai");
});

test("validation rules per type", () => {
  assert.match(validate({}).errors.join(), /Unknown request type/);
  assert.match(validate({ type: "quote", name: "A", phone: "1" }).errors.join(), /Add at least one item/);
  assert.match(validate({ type: "emergency", name: "A", phone: "1" }).errors.join(), /site location/);
  assert.match(validate({ type: "emergency", name: "A", email: "a@b.co", siteLocation: "X" }).errors.join(), /phone number is required/);
  assert.match(validate({ type: "survey", name: "A", phone: "1", siteLocation: "X" }).errors.join(), /type of survey/);
  assert.match(validate({ type: "survey", name: "A", phone: "1", siteLocation: "X", surveyType: "Audit", preferredDate: "soon" }).errors.join(), /date/);
  assert.match(validate({ type: "chat", name: "A", phone: "1" }).errors.join(), /describe/);
  assert.match(validate({ type: "contact", name: "A", email: "bad", message: "x" }).errors.join(), /invalid/);
});

test("overlong input is truncated, non-strings ignored", () => {
  const { record } = validate({ ...good, message: "x".repeat(9000), company: 42 });
  assert.equal(record.message.length, 4000);
  assert.equal(record.company, "");
});

test("simultaneous saves are all kept, file is valid JSON, backup exists", async () => {
  await Promise.all(Array.from({ length: 20 }, (_, i) => saveEnquiry({ id: `id-${i}`, ...validate(good).record })));
  assert.equal((await listEnquiries()).length, 20);
  JSON.parse(fs.readFileSync(process.env.ENQUIRIES_FILE, "utf8"));
  assert.ok(fs.existsSync(`${process.env.ENQUIRIES_FILE}.bak`));
  assert.ok(!fs.existsSync(`${process.env.ENQUIRIES_FILE}.tmp`));
});

test("update changes status and notes, rejects bad status, 404s unknown id", async () => {
  const u = await updateEnquiry("id-3", { status: "contacted", notes: "Called, site visit Friday" });
  assert.equal(u.status, "contacted");
  assert.equal(u.notes, "Called, site visit Friday");
  assert.ok(u.updatedAt);
  await assert.rejects(() => updateEnquiry("id-3", { status: "banana" }), /Invalid status/);
  assert.equal(await updateEnquiry("missing", { status: "won" }), null);
  assert.equal((await listEnquiries()).find((e) => e.id === "id-3").status, "contacted");
});

test("CSV escapes quotes and neutralises spreadsheet formulas", () => {
  const csv = toCsv([{ id: "1", name: '=HYPERLINK("http://evil")', message: 'said "hi", left', items: ["a", "b"] }]);
  const row = csv.split("\r\n")[1];
  assert.match(row, /"'=HYPERLINK\(""http:\/\/evil""\)"/);
  assert.match(row, /"said ""hi"", left"/);
  assert.match(row, /"a; b"/);
  assert.equal(csv.split("\r\n")[0].startsWith('"createdAt"') || csv.startsWith("createdAt"), true);
});
