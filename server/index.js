// Orac Systems server: public enquiry API, staff admin API, and (after `npm run build`)
// the built website. One process, one port.
import "./env.js"; // must stay first: loads .env before anything reads process.env
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import { validate, saveEnquiry, saveChecked, updateEnquiry, listEnquiries, toCsv, STATUSES } from "./enquiries.js";
import { checkSlot, availability, normalizeSchedule, localNow } from "./schedule.js";
import { getSchedule, saveSchedule } from "./schedule-store.js";
import { createAuth } from "./auth.js";
import { createMailer } from "./mailer.js";
import * as content from "../src/data/content.js";
import { buildKnowledge, answerQuestion } from "./chatbot.js";
import { recordGap, listGaps } from "./chatlog.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, "..", "dist");
const PORT = process.env.PORT || 4000;

const auth = createAuth({ password: process.env.ADMIN_PASSWORD, secret: process.env.SESSION_SECRET });
const mailer = await createMailer();
// The chat answers from the site's own content (src/data/content.js) plus server/faqs.json.
const knowledge = buildKnowledge(content, JSON.parse(fs.readFileSync(path.join(here, "faqs.json"), "utf8")));

const app = express();
if (process.env.TRUST_PROXY) app.set("trust proxy", 1); // set when behind Nginx/Render/etc. so rate limits see real IPs
app.disable("x-powered-by");
app.use(cors({ origin: process.env.CORS_ORIGIN || true }));
app.use(express.json({ limit: "50kb" }));
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  });
  // Block framing everywhere EXCEPT the embed routes
  if (!req.path.startsWith("/embed")) {
    res.set("X-Frame-Options", "DENY");
  }
  next();
});

// ---- tiny in-memory rate limiter -------------------------------------------------
const buckets = new Map();
function limited(name, ip, max, windowMs) {
  const key = `${name}:${ip}`;
  const now = Date.now();
  const recent = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  buckets.set(key, recent);
  return recent.length > max;
}
setInterval(() => {
  const cutoff = Date.now() - 60 * 60 * 1000;
  for (const [k, v] of buckets) if (v.every((t) => t < cutoff)) buckets.delete(k);
}, 10 * 60 * 1000).unref();

// ---- public API ------------------------------------------------------------------
app.get("/api/health", (_req, res) => res.json({ ok: true, email: mailer.enabled, admin: auth.enabled }));

app.post("/api/enquiries", async (req, res) => {
  if (limited("enquiry", req.ip, 10, 60 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many requests. Please try again later or call us." });
  }
  if (req.body && req.body.website) return res.json({ ok: true, id: "OK" }); // honeypot

  const { errors, record } = validate(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(" ") });

  const saved = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: "new", notes: "", ...record };
  try {
    if (saved.slotDate) {
      // Check the slot and save the booking as ONE locked step, so the last slot can never be double-booked.
      const schedule = await getSchedule();
      const result = await saveChecked(saved, (list) => {
        const c = checkSlot(schedule, saved.slotDate, saved.slotTime, list, Date.now());
        return c.ok ? null : c.reason;
      });
      if (!result.ok) return res.status(409).json({ error: `${result.problem} Please choose another time.`, slotTaken: true });
    } else {
      await saveEnquiry(saved);
    }
  } catch (err) {
    console.error("Could not save enquiry:", err);
    return res.status(500).json({ error: "Could not save your request. Please call us instead." });
  }

  console.log(`[${saved.type.toUpperCase()}] ${saved.name} (${saved.phone || saved.email})`);
  mailer.notify(saved).catch((err) => console.error("notify error:", err)); // do not make the visitor wait
  res.json({ ok: true, id: saved.id.slice(0, 8).toUpperCase() });
});

// Public: which survey slots can be booked. Reveals only available/unavailable, never who booked.
app.get("/api/slots", async (req, res) => {
  const schedule = await getSchedule();
  if (!schedule.enabled) return res.json({ enabled: false, days: [] });
  const bookings = (await listEnquiries()).filter((e) => e.slotDate);
  const days = availability(schedule, String(req.query.from || ""), req.query.days, bookings, Date.now());
  res.json({ enabled: true, slotMinutes: schedule.slotMinutes, timezone: "Zimbabwe time (UTC+2)", today: localNow(schedule).date, days });
});

// ---- Intelligent Chat API --------------------------------------------------------
app.post("/api/chat", (req, res) => {
  if (limited("chat", req.ip, 60, 60 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many questions. Please call us or try again later." });
  }
  const message = req.body && req.body.message;
  if (typeof message !== "string" || !message.trim() || message.length > 500) {
    return res.status(400).json({ error: "Please type a question (up to 500 characters)." });
  }
  const result = answerQuestion(message, knowledge, content);
  // Remember only what the bot could not answer, so staff can improve the FAQ.
  if (result.source === "fallback") recordGap(message, result.category).catch((err) => console.error("chat gap log failed:", err.message));
  res.json(result);
});

// ---- staff API (password protected) ----------------------------------------------
function requireAdmin(req, res, next) {
  const token = (req.get("authorization") || "").replace(/^Bearer /i, "");
  if (!auth.verify(token)) return res.status(401).json({ error: "Please sign in again." });
  next();
}

app.post("/api/admin/login", (req, res) => {
  if (!auth.enabled) return res.status(503).json({ error: "Admin is disabled. Set ADMIN_PASSWORD on the server." });
  if (limited("login", req.ip, 5, 15 * 60 * 1000)) {
    return res.status(429).json({ error: "Too many attempts. Wait 15 minutes and try again." });
  }
  const token = auth.login(req.body && req.body.password);
  if (!token) return res.status(401).json({ error: "Wrong password." });
  res.json({ token });
});

app.get("/api/admin/enquiries", requireAdmin, async (req, res) => {
  const { type, status, q } = req.query;
  const all = (await listEnquiries()).slice().reverse(); // newest first
  const needle = typeof q === "string" ? q.trim().toLowerCase() : "";
  const list = all.filter(
    (e) =>
      (!type || e.type === type) &&
      (!status || e.status === status) &&
      (!needle || [e.name, e.company, e.phone, e.email, e.siteLocation, e.message, ...(e.items || [])].join(" ").toLowerCase().includes(needle))
  );
  const counts = Object.fromEntries(STATUSES.map((s) => [s, all.filter((e) => e.status === s).length]));
  res.json({ enquiries: list, counts, total: all.length });
});

app.get("/api/admin/schedule", requireAdmin, async (_req, res) => res.json(await getSchedule()));

app.put("/api/admin/schedule", requireAdmin, async (req, res) => {
  const { schedule, errors } = normalizeSchedule(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join(" ") });
  res.json(await saveSchedule(schedule));
});

app.patch("/api/admin/enquiries/:id", requireAdmin, async (req, res) => {
  try {
    const before = (await listEnquiries()).find((e) => e.id === req.params.id);
    const schedule = await getSchedule();
    const updated = await updateEnquiry(
      req.params.id,
      { status: req.body.status, notes: req.body.notes, slotStatus: req.body.slotStatus },
      { capacity: schedule.capacity }
    );
    if (!updated) return res.status(404).json({ error: "Enquiry not found." });
    // Tell the customer when staff confirm or cancel their survey time.
    if (before && updated.slotStatus !== before.slotStatus) mailer.notifySlot(updated).catch((err) => console.error("slot email error:", err));
    res.json(updated);
  } catch (err) {
    if (err.code === "BAD_INPUT") return res.status(400).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: "Could not update the enquiry." });
  }
});

app.get("/api/admin/export.csv", requireAdmin, async (_req, res) => {
  res.set({ "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="orac-enquiries.csv"' });
  res.send(`\uFEFF${toCsv(await listEnquiries())}`); // BOM so Excel reads UTF-8 correctly
});

app.get("/api/admin/chat-gaps", requireAdmin, async (_req, res) => {
  res.json({ gaps: (await listGaps()).slice().reverse().slice(0, 100) });
});

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));

// ---- serve the built website when it exists --------------------------------------
if (fs.existsSync(path.join(dist, "index.html"))) {
  app.use("/assets", express.static(path.join(dist, "assets"), { maxAge: "1y", immutable: true }));
  app.use(express.static(dist));
  app.use((_req, res) => res.sendFile(path.join(dist, "index.html"))); // client-side routes
}

// ---- last-resort error handler ---------------------------------------------------
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON." });
  console.error(err);
  res.status(500).json({ error: "Something went wrong." });
});

app.listen(PORT, () => {
  console.log(`Orac server on http://localhost:${PORT}  (website: ${fs.existsSync(dist) ? "serving dist/" : "not built, use npm run dev"})`);
  if (!auth.enabled) console.warn("WARNING: ADMIN_PASSWORD not set. The admin dashboard is disabled.");
  else if (auth.usingEphemeralSecret) console.warn("NOTE: SESSION_SECRET not set. Staff will be signed out whenever the server restarts.");
  if (!mailer.enabled) console.warn("NOTE: Email notifications are off (set SMTP_HOST, MAIL_FROM, NOTIFY_EMAIL).");
});
