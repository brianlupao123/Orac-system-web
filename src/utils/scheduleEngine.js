/**
 * ORAC SYSTEMS — CLIENT-SIDE SITE SURVEY SCHEDULING ENGINE
 * Pure scheduling logic adapted for Harare/Bulawayo industrial site surveys (UTC+2).
 * Works offline, in-browser, on Vercel Edge, and inside WordPress without backend dependencies.
 */

export const DEFAULT_ORAC_SCHEDULE = {
  enabled: true, // Activated by default for Zimbabwean industrial clients
  utcOffsetMinutes: 120, // Africa/Harare (UTC+2, no DST)
  days: [1, 2, 3, 4, 5], // Monday through Friday
  start: "08:00",
  end: "16:00",
  slotMinutes: 60,
  capacity: 2, // Orac has 2 field survey crews mobilizable simultaneously
  breaks: [{ start: "12:00", end: "13:00" }], // Standard mid-day break
  leadHours: 24, // Requires 24h notice for logistical clearance & gate induction
  horizonDays: 30, // Book up to 30 days ahead
  blockedDates: [], // National holidays or plant shutdowns
};

export const ACTIVE_SLOT = new Set(["requested", "confirmed", "new", "contacted"]);

const pad = (n) => String(n).padStart(2, "0");

export function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s ?? ""));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? dt : null;
}

const fmt = (dt) => `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
export const weekday = (s) => (parseDate(s) ? parseDate(s).getUTCDay() : null);

export const addDays = (s, n) => {
  const d = parseDate(s);
  if (!d) return s;
  d.setUTCDate(d.getUTCDate() + n);
  return fmt(d);
};

const dayNumber = (s) => (parseDate(s) ? Math.floor(parseDate(s).getTime() / 86400000) : 0);

export function toMinutes(hhmm) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(hhmm ?? ""));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

export const fromMinutes = (n) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;

export function localNow(schedule, nowMs = Date.now()) {
  const d = new Date(nowMs + (schedule.utcOffsetMinutes || 120) * 60000);
  return { date: fmt(d), minutes: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

export function slotTimes(schedule) {
  const out = [];
  const a = toMinutes(schedule.start);
  const b = toMinutes(schedule.end);
  if (a === null || b === null) return out;
  const slotMin = Number(schedule.slotMinutes) || 60;
  for (let t = a; t + slotMin <= b; t += slotMin) {
    const inBreak = (schedule.breaks || []).some(
      (br) => t < toMinutes(br.end) && t + slotMin > toMinutes(br.start)
    );
    if (!inBreak) out.push(fromMinutes(t));
  }
  return out;
}

export function checkSlot(schedule, date, time, bookings = [], nowMs = Date.now()) {
  if (!schedule.enabled) return { ok: false, reason: "Online site survey booking is currently suspended." };
  if (!parseDate(date)) return { ok: false, reason: "The specified date is invalid." };
  if (!schedule.days.includes(weekday(date))) return { ok: false, reason: "Surveys are conducted on business days only (Mon–Fri)." };
  if ((schedule.blockedDates || []).includes(date)) return { ok: false, reason: "Selected date is a public holiday or maintenance shutdown." };
  if (!slotTimes(schedule).includes(time)) return { ok: false, reason: "Requested time slot is outside standard survey hours." };

  const now = localNow(schedule, nowMs);
  const slotAt = dayNumber(date) * 1440 + toMinutes(time);
  const earliest = dayNumber(now.date) * 1440 + now.minutes + (schedule.leadHours || 24) * 60;
  if (slotAt < earliest) return { ok: false, reason: "Site mobilization requires at least 24 hours advance notice." };
  if (date > addDays(now.date, schedule.horizonDays || 30)) return { ok: false, reason: "Bookings can only be scheduled up to 30 days in advance." };

  const taken = bookings.filter(
    (b) => (b.slotDate === date || b.preferredDate === date) &&
           (b.slotTime === time || b.preferredTime === time) &&
           (b.status ? b.status !== "lost" && b.status !== "cancelled" : true)
  ).length;

  if (taken >= (schedule.capacity || 2)) return { ok: false, reason: "All survey teams are already allocated for this time window." };
  return { ok: true };
}

export function calculateAvailability(schedule, fromDate, days = 21, bookings = [], nowMs = Date.now()) {
  if (!schedule.enabled) return [];
  const today = localNow(schedule, nowMs).date;
  const start = parseDate(fromDate) && fromDate > today ? fromDate : today;
  const count = Math.max(1, Math.min(60, Number(days) || 21, (schedule.horizonDays || 30) + 1));
  const times = slotTimes(schedule);
  const out = [];

  for (let i = 0; i < count; i++) {
    const date = addDays(start, i);
    if (!schedule.days.includes(weekday(date)) || (schedule.blockedDates || []).includes(date)) continue;
    out.push({
      date,
      slots: times.map((time) => ({
        time,
        available: checkSlot(schedule, date, time, bookings, nowMs).ok,
      })),
    });
  }
  return out;
}
