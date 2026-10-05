// Remembers questions the bot could NOT answer, so staff can improve the FAQ.
// Only unanswered questions are stored (never answered ones), truncated, newest last, capped.
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const file = () => process.env.CHAT_GAPS_FILE || path.join(here, "data", "chat-gaps.json");
const CAP = 500;

let chain = Promise.resolve();
const locked = (fn) => {
  const run = chain.then(fn);
  chain = run.catch(() => {});
  return run;
};

async function read() {
  try {
    return JSON.parse(await fs.readFile(file(), "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

export const recordGap = (message, category) =>
  locked(async () => {
    const list = await read();
    list.push({ at: new Date().toISOString(), category, message: String(message).slice(0, 300) });
    await fs.mkdir(path.dirname(file()), { recursive: true });
    await fs.writeFile(file(), JSON.stringify(list.slice(-CAP), null, 2));
  });

export const listGaps = read;
