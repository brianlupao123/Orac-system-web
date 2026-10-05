// Stores the working-hours schedule staff edit in /admin. Atomic writes, same approach as enquiries.js.
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_SCHEDULE, normalizeSchedule } from "./schedule.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const file = () => process.env.SCHEDULE_FILE || path.join(here, "data", "schedule.json");

export async function getSchedule() {
  try {
    const raw = JSON.parse(await fs.readFile(file(), "utf8"));
    return normalizeSchedule(raw).schedule;
  } catch (err) {
    if (err.code === "ENOENT") return { ...DEFAULT_SCHEDULE };
    throw err;
  }
}

export async function saveSchedule(schedule) {
  await fs.mkdir(path.dirname(file()), { recursive: true });
  const tmp = `${file()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(schedule, null, 2));
  await fs.rename(tmp, file());
  return schedule;
}
