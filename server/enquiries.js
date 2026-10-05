// Validation + storage for every enquiry type.
// Storage is a JSON file with atomic writes and a one-step backup: fine for a demo or a
// small team. When volume grows, replace the four storage functions with a database.
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
// Resolved lazily so tests and .env can set ENQUIRIES_FILE before first use.
const dataFile = () => process.env.ENQUIRIES_FILE || path.join(here, "data", "enquiries.json");

export const TYPES = ["quote", "emergency", "contact", "survey", "chat"];
export const STATUSES = ["new", "contacted", "quoted", "won", "lost"];
export const SLOT_STATUSES = ["requested", "confirmed", "cancelled"];
const ACTIVE = new Set(["requested", "confirmed"]); // statuses that hold a slot

const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function validate(body) {
  if (!body || typeof body !== "object") return { errors: ["Invalid request."] };

  const errors = [];
  const type = TYPES.includes(body.type) ? body.type : null;
  if (!type) errors.push("Unknown request type.");

  const name = clean(body.name, 120);
  const company = clean(body.company, 160);
  const email = clean(body.email, 160);
  const phone = clean(body.phone, 40);
  const siteLocation = clean(body.siteLocation, 200);
  const message = clean(body.message, 4000);
  const page = clean(body.page, 200);
  const surveyType = clean(body.surveyType, 80);
  const preferredDate = clean(body.preferredDate, 10);
  const preferredTime = clean(body.preferredTime, 40);
  const slotDate = clean(body.slotDate, 10);
  const slotTime = clean(body.slotTime, 5);
  const items = Array.isArray(body.items) ? body.items.slice(0, 30).map((i) => clean(i, 200)).filter(Boolean) : [];

  if (!name) errors.push("Name is required.");
  if (!email && !phone) errors.push("Please provide an email or a phone number.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("The email address looks invalid.");
  if (type === "contact" && !message) errors.push("Please write a message.");
  if (type === "quote" && items.length === 0 && !message) {
    errors.push("Add at least one item to your quote list or describe what you need.");
  }
  if (preferredDate && !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) errors.push("The preferred date is not valid.");
  if (slotDate || slotTime) {
    if (type !== "survey") errors.push("Time slots can only be booked for site surveys.");
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(slotDate) || !/^\d{2}:\d{2}$/.test(slotTime)) errors.push("Please choose a date and a time.");
  }
  if (type === "survey") {
    if (!siteLocation) errors.push("Please tell us the site location.");
    if (!surveyType) errors.push("Please choose the type of survey.");
  }
  if (type === "chat" && !message) errors.push("Please describe what you need.");
  if (type === "emergency") {
    if (!phone) errors.push("A phone number is required for emergency call-outs.");
    if (!siteLocation) errors.push("Please tell us the site location.");
  }

  if (errors.length) return { errors };
  return {
    errors: [],
    record: {
      type, name, company, email, phone, siteLocation, message, items, page, surveyType,
      // a booked slot also fills the "preferred" fields so older views and exports still make sense
      preferredDate: slotDate || preferredDate,
      preferredTime: slotTime || preferredTime,
      slotDate,
      slotTime,
      slotStatus: slotDate ? "requested" : "",
    },
  };
}

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(dataFile(), "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err; // corrupt file: fail loudly rather than silently overwrite it
  }
}

async function writeAll(list) {
  const file = dataFile();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.copyFile(file, `${file}.bak`).catch(() => {}); // keep the previous version
  const tmp = `${file}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(list, null, 2));
  await fs.rename(tmp, file); // atomic replace: a crash never leaves a half-written file
}

// Serialise every read-modify-write so simultaneous requests cannot overwrite each other.
let chain = Promise.resolve();
function locked(fn) {
  const run = chain.then(fn);
  chain = run.catch(() => {});
  return run;
}

export const saveEnquiry = (record) =>
  locked(async () => {
    const list = await readAll();
    list.push(record);
    await writeAll(list);
    return record;
  });

// Check-then-save as ONE locked step, so two people can never both take the last slot.
// `check(list)` returns a problem string, or null when it is fine to save.
export const saveChecked = (record, check) =>
  locked(async () => {
    const list = await readAll();
    const problem = check(list);
    if (problem) return { ok: false, problem };
    list.push(record);
    await writeAll(list);
    return { ok: true, record };
  });

export const updateEnquiry = (id, { status, notes, slotStatus }, { capacity = 1 } = {}) =>
  locked(async () => {
    const list = await readAll();
    const item = list.find((e) => e.id === id);
    if (!item) return null;
    if (status !== undefined) {
      if (!STATUSES.includes(status)) throw Object.assign(new Error("Invalid status."), { code: "BAD_INPUT" });
      item.status = status;
    }
    if (notes !== undefined) item.notes = clean(notes, 2000);
    if (slotStatus !== undefined) {
      if (!item.slotDate) throw Object.assign(new Error("This enquiry has no booked slot."), { code: "BAD_INPUT" });
      if (!SLOT_STATUSES.includes(slotStatus)) throw Object.assign(new Error("Invalid slot status."), { code: "BAD_INPUT" });
      // Re-activating a cancelled slot must not exceed capacity if someone else has since taken it.
      if (ACTIVE.has(slotStatus) && !ACTIVE.has(item.slotStatus)) {
        const others = list.filter((e) => e.id !== id && e.slotDate === item.slotDate && e.slotTime === item.slotTime && ACTIVE.has(e.slotStatus)).length;
        if (others >= capacity) throw Object.assign(new Error("That slot has been taken by another request."), { code: "BAD_INPUT" });
      }
      item.slotStatus = slotStatus;
    }
    item.updatedAt = new Date().toISOString();
    await writeAll(list);
    return item;
  });

export const listEnquiries = readAll;

const COLUMNS = ["createdAt", "id", "type", "status", "name", "company", "phone", "email", "siteLocation", "surveyType", "preferredDate", "preferredTime", "slotDate", "slotTime", "slotStatus", "items", "message", "notes", "page"];

// Spreadsheet-safe CSV: quotes escaped, and cells starting with = + - @ are neutralised
// so a hostile "name" cannot run as a formula when staff open the file in Excel.
export function toCsv(list) {
  const cell = (v) => {
    let s = Array.isArray(v) ? v.join("; ") : String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [COLUMNS.join(","), ...list.map((e) => COLUMNS.map((c) => cell(e[c])).join(","))].join("\r\n");
}
