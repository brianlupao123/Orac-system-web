import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DEFAULT_SCHEDULE, normalizeSchedule, parseDate, weekday, slotTimes, checkSlot, availability, localNow } from "../schedule.js";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "orac-sched-"));
process.env.ENQUIRIES_FILE = path.join(dir, "enq.json");
process.env.SCHEDULE_FILE = path.join(dir, "schedule.json");
const { validate, saveChecked, updateEnquiry, listEnquiries } = await import("../enquiries.js");
const { getSchedule, saveSchedule } = await import("../schedule-store.js");

const S = { ...DEFAULT_SCHEDULE, enabled: true }; // Mon-Fri 08:00-16:00, 60 min, capacity 1, lead 24h, 30 days
// 2026-10-07 is a Wednesday. 06:00 UTC = 08:00 in Zimbabwe (UTC+2).
const WED_8AM = Date.UTC(2026, 9, 7, 6, 0);

test("weekday and date parsing do not depend on the server time zone", () => {
  assert.equal(weekday("2026-10-05"), 1); // Monday
  assert.equal(weekday("2026-10-10"), 6); // Saturday
  assert.equal(weekday("2026-10-11"), 0); // Sunday
  for (const bad of ["2026-02-31", "2026-13-01", "tomorrow", "", null, undefined, "2026-1-5"]) assert.equal(parseDate(bad), null, String(bad));
});

test("slot grid respects length and breaks, and drops slots that do not fit", () => {
  assert.deepEqual(slotTimes(S), ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"]);
  assert.ok(!slotTimes({ ...S, breaks: [{ start: "12:00", end: "13:00" }] }).includes("12:00"));
  assert.deepEqual(slotTimes({ ...S, start: "08:00", end: "09:45" }), ["08:00"]);
});

test("rules: disabled, weekends, blocked dates, off-grid times, lead time", () => {
  assert.equal(checkSlot({ ...S, enabled: false }, "2026-10-09", "10:00", [], WED_8AM).ok, false);
  assert.equal(checkSlot(S, "2026-10-10", "10:00", [], WED_8AM).reason, "That is not a working day.");
  assert.equal(checkSlot({ ...S, blockedDates: ["2026-10-09"] }, "2026-10-09", "10:00", [], WED_8AM).reason, "That date is not available.");
  assert.equal(checkSlot(S, "2026-10-09", "08:30", [], WED_8AM).reason, "That is not an available time.");
  assert.equal(checkSlot(S, "2026-10-07", "15:00", [], WED_8AM).reason, "That time is too soon to book online.");
  assert.equal(checkSlot(S, "2026-10-08", "08:00", [], WED_8AM).ok, true); // exactly 24h ahead
  assert.equal(checkSlot(S, "2026-10-09", "10:00", [], WED_8AM).ok, true);
});

test("Zimbabwe midnight: 23:30 UTC is already tomorrow in Harare", () => {
  const now = Date.UTC(2026, 9, 7, 23, 30); // = Thu 2026-10-08 01:30 local
  assert.equal(localNow(S, now).date, "2026-10-08");
  const open = { ...S, leadHours: 0 };
  assert.equal(checkSlot(open, "2026-10-07", "15:00", [], now).ok, false); // yesterday locally
  assert.equal(checkSlot(open, "2026-10-08", "08:00", [], now).ok, true);
});

test("booking horizon", () => {
  const open = { ...S, leadHours: 0, horizonDays: 30 };
  assert.equal(checkSlot(open, "2026-11-06", "10:00", [], WED_8AM).ok, true); // today + 30 (a Friday)
  assert.equal(checkSlot(open, "2026-11-09", "10:00", [], WED_8AM).reason, "That date is too far ahead.");
});

test("capacity: requested/confirmed hold a slot, cancelled releases it", () => {
  const b = (slotStatus) => ({ slotDate: "2026-10-09", slotTime: "10:00", slotStatus });
  assert.equal(checkSlot(S, "2026-10-09", "10:00", [b("requested")], WED_8AM).reason, "That time has just been taken.");
  assert.equal(checkSlot(S, "2026-10-09", "10:00", [b("confirmed")], WED_8AM).ok, false);
  assert.equal(checkSlot(S, "2026-10-09", "10:00", [b("cancelled")], WED_8AM).ok, true);
  assert.equal(checkSlot({ ...S, capacity: 2 }, "2026-10-09", "10:00", [b("requested")], WED_8AM).ok, true);
  assert.equal(checkSlot({ ...S, capacity: 2 }, "2026-10-09", "10:00", [b("requested"), b("confirmed")], WED_8AM).ok, false);
});

test("availability lists only working days and marks taken slots", () => {
  const days = availability(S, "2026-10-07", 7, [{ slotDate: "2026-10-09", slotTime: "10:00", slotStatus: "requested" }], WED_8AM);
  assert.ok(days.every((d) => ![0, 6].includes(weekday(d.date))), "no weekends");
  const fri = days.find((d) => d.date === "2026-10-09");
  assert.equal(fri.slots.find((s) => s.time === "10:00").available, false);
  assert.equal(fri.slots.find((s) => s.time === "11:00").available, true);
  assert.deepEqual(availability({ ...S, enabled: false }, "2026-10-07", 7, [], WED_8AM), []);
});

test("schedule validation catches bad admin input and cleans good input", () => {
  assert.match(normalizeSchedule({ start: "16:00", end: "08:00" }).errors.join(), /before the end/);
  assert.match(normalizeSchedule({ start: "8am" }).errors.join(), /times like/);
  assert.match(normalizeSchedule({ slotMinutes: 5 }).errors.join(), /Slot length/);
  assert.match(normalizeSchedule({ enabled: true, days: [] }).errors.join(), /working day/);
  assert.match(normalizeSchedule({ breaks: [{ start: "13:00", end: "12:00" }] }).errors.join(), /break/);
  const ok = normalizeSchedule({ enabled: true, days: [5, 1, 1, 9], blockedDates: ["2026-12-25", "2026-12-25", "2026-01-01"] });
  assert.deepEqual(ok.errors, []);
  assert.deepEqual(ok.schedule.days, [1, 5]);
  assert.deepEqual(ok.schedule.blockedDates, ["2026-01-01", "2026-12-25"]);
  assert.match(normalizeSchedule({ blockedDates: ["2026-02-31"] }).errors.join(), /not a valid date/);
});

test("schedule store: defaults to OFF, round-trips, survives corrupt-free reload", async () => {
  assert.equal((await getSchedule()).enabled, false);
  const { schedule } = normalizeSchedule({ ...S, slotMinutes: 90 });
  await saveSchedule(schedule);
  assert.equal((await getSchedule()).slotMinutes, 90);
  assert.ok(!fs.existsSync(`${process.env.SCHEDULE_FILE}.tmp`));
});

test("enquiry validation of slot fields", () => {
  const base = { type: "survey", name: "A", phone: "1", siteLocation: "Mine", surveyType: "Conveyor belt audit" };
  const v = validate({ ...base, slotDate: "2026-10-09", slotTime: "10:00" });
  assert.deepEqual(v.errors, []);
  assert.equal(v.record.slotStatus, "requested");
  assert.equal(v.record.preferredDate, "2026-10-09");
  assert.match(validate({ ...base, slotDate: "2026-10-09" }).errors.join(), /date and a time/);
  assert.match(validate({ ...base, slotDate: "09/10/2026", slotTime: "10:00" }).errors.join(), /date and a time/);
  assert.match(validate({ type: "quote", name: "A", phone: "1", message: "x", slotDate: "2026-10-09", slotTime: "10:00" }).errors.join(), /only be booked for site surveys/);
  assert.equal(validate(base).record.slotStatus, ""); // no slot: the request-a-time path still works
});

const attempt = (i) => {
  const { record } = validate({ type: "survey", name: `P${i}`, phone: "1", siteLocation: "X", surveyType: "Audit", slotDate: "2026-10-09", slotTime: "10:00" });
  return saveChecked({ id: `race-${i}`, status: "new", ...record }, (list) => {
    const c = checkSlot(S, record.slotDate, record.slotTime, list, WED_8AM);
    return c.ok ? null : c.reason;
  });
};

test("RACE: 25 simultaneous bookings of one slot -> exactly one wins", async () => {
  const results = await Promise.all(Array.from({ length: 25 }, (_, i) => attempt(i)));
  assert.equal(results.filter((r) => r.ok).length, 1);
  assert.equal(results.filter((r) => !r.ok).every((r) => r.problem === "That time has just been taken."), true);
  const stored = (await listEnquiries()).filter((e) => e.slotDate === "2026-10-09" && e.slotTime === "10:00");
  assert.equal(stored.length, 1);
});

test("RACE: capacity 3 with 10 simultaneous bookings -> exactly three win", async () => {
  const cap3 = { ...S, capacity: 3 };
  const results = await Promise.all(
    Array.from({ length: 10 }, (_, i) => {
      const { record } = validate({ type: "survey", name: `Q${i}`, phone: "1", siteLocation: "X", surveyType: "Audit", slotDate: "2026-10-12", slotTime: "09:00" });
      return saveChecked({ id: `cap-${i}`, status: "new", ...record }, (list) => {
        const c = checkSlot(cap3, record.slotDate, record.slotTime, list, WED_8AM);
        return c.ok ? null : c.reason;
      });
    })
  );
  assert.equal(results.filter((r) => r.ok).length, 3);
});

test("cancelling frees a slot; re-activating is refused if someone else took it", async () => {
  // race-winner holds 2026-10-09 10:00; find its id
  const holder = (await listEnquiries()).find((e) => e.slotDate === "2026-10-09" && e.slotTime === "10:00");
  const cancelled = await updateEnquiry(holder.id, { slotStatus: "cancelled" }, { capacity: 1 });
  assert.equal(cancelled.slotStatus, "cancelled");

  const rebook = await attempt(999); // someone else books the freed slot
  assert.equal(rebook.ok, true);

  await assert.rejects(() => updateEnquiry(holder.id, { slotStatus: "confirmed" }, { capacity: 1 }), /taken by another request/);
  await assert.rejects(() => updateEnquiry(holder.id, { slotStatus: "banana" }), /Invalid slot status/);
  const noSlot = (await listEnquiries()).find((e) => !e.slotDate);
  if (noSlot) await assert.rejects(() => updateEnquiry(noSlot.id, { slotStatus: "confirmed" }), /no booked slot/);
});
