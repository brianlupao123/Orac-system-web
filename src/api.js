import { saveEnquiry as saveToCms, getClientAvailability } from "./data/cmsStore.js";

// ── INTEGRATED API ────────────────────────────────────────────────────────
// Connects to either:
// 1. Standalone Demo Server / WordPress Ingress (/api/enquiries, local CMS fallback) by default.
// 2. ORAC-IOS Backend (/api/leads) when VITE_ENABLE_ORAC_IOS_SYNC="true" is set.
// ────────────────────────────────────────────────────────────────────────

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

// UX IMPROVEMENT ONLY:
// Client-side debounce flag prevents accidental rapid repeat clicks from human users.
// NOTE: This provides ZERO server-side protection against automated tools, replay attacks,
// or concurrent sessions, as the backend lacks rate limiting and duplicate detection.
let isSubmitting = false;

// How long the website waits for ORAC to confirm an enquiry before telling the visitor it is unconfirmed.
export const ENQUIRY_TIMEOUT_MS = 20000;

// Shown whenever the website cannot tell whether ORAC saved the enquiry (timeout, dropped connection, unreadable or
// server-error reply). The form keeps the visitor's details and the same Idempotency-Key, so pressing Submit again
// returns the original enquiry if it did arrive, and saves it once if it did not.
export const ENQUIRY_UNCONFIRMED_MESSAGE =
  "We could not confirm that Orac Systems received your enquiry. Your details are still in the form. " +
  "Please press Submit again: if it already arrived, it will not be recorded twice. " +
  "If this keeps happening, call or WhatsApp us.";

export const ENQUIRY_RATE_LIMITED_MESSAGE =
  "Too many enquiries were sent from this connection. Please wait a few minutes and try again, or call or WhatsApp us.";

function unconfirmed(cause) {
  return Object.assign(new Error(ENQUIRY_UNCONFIRMED_MESSAGE), { code: "ENQUIRY_UNCONFIRMED", cause });
}

// POST JSON and read the reply, giving up after timeoutMs. A network failure, a timeout or a reply that cannot be
// read all mean "not confirmed": they never count as received.
async function postJsonWithTimeout(url, { headers, body }, timeoutMs = ENQUIRY_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { method: "POST", headers, body, signal: controller.signal });
    let data;
    try { data = await res.json(); } catch (cause) { data = undefined; if (res.ok) throw unconfirmed(cause); }
    return { res, data: data || {} };
  } catch (cause) {
    if (cause?.code === "ENQUIRY_UNCONFIRMED") throw cause;
    throw unconfirmed(cause);
  } finally {
    clearTimeout(timer);
  }
}

// Feature Flag: Off by default. Requires explicit enable flag.
// An API URL alone MUST NOT activate integration. VITE_ENABLE_ORAC_IOS_SYNC must equal "true".
export function isBackendSyncEnabled() {
  if (typeof import.meta !== "undefined" && import.meta.env) {
    return import.meta.env.VITE_ENABLE_ORAC_IOS_SYNC === "true";
  }
  if (typeof process !== "undefined" && process.env) {
    return process.env.VITE_ENABLE_ORAC_IOS_SYNC === "true";
  }
  return false;
}

// Single helper used by public website forms (quote, emergency call-out, contact, survey).
function integratedBookingUrl(resource) {
  const leadUrl = import.meta.env?.VITE_ORAC_IOS_API_URL ||
    (typeof process !== "undefined" && process.env?.VITE_ORAC_IOS_API_URL) || "/api/leads";
  if (!/\/leads\/?$/.test(leadUrl)) throw new Error("The ORAC website booking connection is unavailable.");
  return leadUrl.replace(/\/leads\/?$/, "/public/" + resource);
}

export async function fetchPublicGoogleProfile(credential, signal) {
  const response = await fetch(integratedBookingUrl("google-profile"), {
    method: "POST",
    credentials: "omit",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
    signal
  });
  if (!response.ok) throw new Error("Google sign-in failed.");
  const result = await response.json();
  if (result.success !== true || typeof result.data?.name !== "string" || !result.data?.email
    || typeof result.data.email !== "string") {
    throw new Error("Google profile is unavailable.");
  }
  return { name: result.data.name, email: result.data.email };
}

async function submitIntegratedSurvey(form, timeoutMs) {
  const key = form.idempotencyKey || globalThis.crypto?.randomUUID?.();
  if (!key) throw new Error("A secure submission session is required. Please reload the page.");
  const { res: response, data: body } = await postJsonWithTimeout(integratedBookingUrl("enquiries"), {
    headers: { "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify({
      type: "survey", name: form.name, company: form.company, email: form.email, phone: form.phone,
      siteLocation: form.siteLocation, surveyType: form.surveyType, message: form.message,
      preferredDate: form.preferredDate, preferredTime: form.preferredTime,
      slotDate: form.slotDate, slotTime: form.slotTime, website: form.website
    })
  }, timeoutMs);
  if (response.status >= 500) throw unconfirmed();
  if (response.status === 429) throw new Error(ENQUIRY_RATE_LIMITED_MESSAGE);
  if (!response.ok || body.success !== true || !body.data?.reference) {
    throw Object.assign(new Error(body.message || "ORAC did not acknowledge the survey request."), {
      slotTaken: response.status === 409 && body.slot_taken === true
    });
  }
  const slot = body.data.slot;
  if (form.slotDate && (slot?.date !== form.slotDate || slot?.time !== form.slotTime ||
      !["requested", "confirmed"].includes(slot?.status))) {
    throw new Error("ORAC did not acknowledge the selected time. Keep this form open and retry before selecting another time.");
  }
  return { id: body.data.reference, isDelivered: true, isDemo: false, deliveryStatus: "received_by_orac", slot };
}

// Anonymous guest feedback (QR page): a 1-5 rating and an optional comment, nothing else.
// Sends ONLY to the ORAC public API. There is deliberately no browser-only fallback: the form
// must never say "received" unless ORAC accepted it. Pass the same idempotencyKey on a retry
// so a lost response cannot save the feedback twice.
export async function submitPublicFeedback(form = {}, signal) {
  const key = form.idempotencyKey || globalThis.crypto?.randomUUID?.();
  if (!key) throw new Error("A secure submission session is required. Please reload the page.");
  const response = await fetch(integratedBookingUrl("feedback"), {
    method: "POST",
    credentials: "omit",
    cache: "no-store",
    headers: { "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify({ rating_stars: form.rating_stars, comments: form.comments, website: form.website }),
    signal
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.success !== true || typeof body.data?.reference !== "string" || !body.data.reference) {
    throw new Error(response.status === 429
      ? "Too many submissions. Please try again later."
      : (body.message || "ORAC did not acknowledge your feedback. Please try again."));
  }
  return { reference: body.data.reference };
}

export async function submitEnquiry(form = {}, { timeoutMs = ENQUIRY_TIMEOUT_MS } = {}) {
  // UX IMPROVEMENT ONLY:
  // Honeypot check for naive form-filling bots. If populated, we simulate acknowledgement client-side.
  // NOTE: This provides ZERO server-side security. Any direct HTTP request to the API bypasses this.
  if (form.website) {
    console.warn("[UX Honeypot] Honeypot triggered. Silently returning synthetic bot trap acknowledgement.");
    return {
      id: "lead_bot_trap_ack",
      isDelivered: false,
      isDemo: true,
      deliveryStatus: "bot_trap_ack"
    };
  }

  // Client-side debounce check (UX improvement only)
  if (isSubmitting) {
    throw new Error("A submission is already in progress. Please wait a moment.");
  }

  isSubmitting = true;

  try {
    const contactName = (form.contact_name || form.name || "").trim();
    const companyName = (form.company_name || form.company || "").trim();
    const email = (form.email || "").trim();
    const phone = (form.phone || "").trim();
    const mineSite = (form.mine_site || form.siteLocation || "").trim();

    // Build service_need by concatenating context without fabricating data
    let serviceNeed = form.service_need;
    if (!serviceNeed) {
      const parts = [];
      const isUrgent = Boolean(form.urgent || form.urgency === "urgent" || form.type === "emergency");
      if (isUrgent) parts.push("URGENT: Active Breakdown");
      if (form.serviceCategory) parts.push(`Category: ${form.serviceCategory}`);
      if (Array.isArray(form.items) && form.items.length > 0) {
        parts.push(`Items: ${form.items.join(", ")}`);
      }
      if (form.surveyType) parts.push(`Survey: ${form.surveyType}`);
      if (form.slotDate) parts.push(`Slot: ${form.slotDate} ${form.slotTime || ""}`.trim());
      if (form.preferredDate) parts.push(`Preferred: ${form.preferredDate} (${form.preferredTime || "Any time"})`);
      if (form.message?.trim()) parts.push(form.message.trim());

      serviceNeed = parts.filter(Boolean).join(" | ") || "General Enquiry";
    }

    const urgency = (form.urgency === "urgent" || form.urgent || form.type === "emergency")
      ? "urgent"
      : "standard";

    // ────────────────────────────────────────────────────────────────────────
    // BRANCH A: ORAC-IOS Backend Ingress (Active ONLY when feature flag is explicitly "true")
    // ────────────────────────────────────────────────────────────────────────
    if (isBackendSyncEnabled()) {
      if (form.type === "survey") return await submitIntegratedSurvey(form, timeoutMs);
      // Honest contact data validation: no fabricated emails or company names.
      if (!companyName) {
        throw new Error("Company or organization name is required.");
      }
      if (!contactName) {
        throw new Error("Contact name is required.");
      }
      if (!email) {
        throw new Error("A valid email address is required. (Phone-only submissions require an agreed backend contract).");
      }

      const payload = {
        company_name: companyName,
        contact_name: contactName,
        email,
        service_need: serviceNeed,
        phone,
        mine_site: mineSite,
        urgency,
      };

      const apiBase = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_ORAC_IOS_API_URL)
        || (typeof process !== "undefined" && process.env && process.env.VITE_ORAC_IOS_API_URL)
        || "/api/leads";

      // F01 Public Lead Retry Safety:
      // Reuse caller-supplied idempotency key for intentional retries, or generate fresh RFC 4122 UUID v4.
      const idempotencyKey = form.idempotencyKey
        || (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : null);

      const headers = { "Content-Type": "application/json" };
      if (idempotencyKey) {
        headers["Idempotency-Key"] = idempotencyKey;
      }

      const { res, data } = await postJsonWithTimeout(apiBase, { headers, body: JSON.stringify(payload) }, timeoutMs);

      // Explicit HTTP 409 conflict detection for changed payload submitted under an active key
      if (res.status === 409) {
        const conflictErr = new Error(data.message || "This enquiry submission key conflicts with a previously submitted payload. Please submit as a new enquiry.");
        conflictErr.code = "IDEMPOTENCY_KEY_CONFLICT";
        conflictErr.status = 409;
        throw conflictErr;
      }

      if (res.status === 429) throw new Error(ENQUIRY_RATE_LIMITED_MESSAGE);
      // A server or gateway error may come after ORAC saved the enquiry, so it is "not confirmed", never "failed".
      if (res.status >= 500) throw unconfirmed();
      const leadId = data.data?.id || data.id;
      if (!res.ok) {
        // 4xx: ORAC refused these details (for example an invalid email) and saved nothing. Show its reason.
        throw new Error(data.message || data.error || "Orac Systems could not accept these details. Please check the form and try again.");
      }
      if (data.success !== true || typeof leadId !== "string" || !leadId.trim()) throw unconfirmed();

      return {
        id: leadId,
        isDelivered: true,
        isDemo: false,
        deliveryStatus: "delivered_to_backend",
        idempotent_replay: Boolean(data.idempotent_replay || res.headers?.get?.("Idempotency-Replayed") === "true"),
        idempotencyKey,
      };
    }

    // ────────────────────────────────────────────────────────────────────────
    // BRANCH B: Standalone Demo Server / Local Ingress (DEFAULT — Flag OFF)
    // ────────────────────────────────────────────────────────────────────────
    const demoPayload = {
      name: contactName,
      company: companyName,
      email,
      phone,
      siteLocation: mineSite,
      serviceCategory: form.serviceCategory || "",
      items: form.items || [],
      message: serviceNeed,
      type: form.type || (urgency === "urgent" ? "emergency" : "quote"),
      page: typeof window !== "undefined" ? window.location.pathname : "/contact"
    };

    let res = null;
    try {
      res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(demoPayload),
      });
    } catch (e) {
      // Demo server network unreachable
    }

    if (res && res.ok) {
      const data = await res.json().catch(() => ({}));
      if (data.ok === true && typeof data.id === "string" && data.id.trim() && data.id !== "OK") {
        return {
          id: data.id,
          isDelivered: true,
          isDemo: false,
          deliveryStatus: "demo_server_accepted"
        };
      }
    }

    // ────────────────────────────────────────────────────────────────────────
    // BRANCH C: Browser-only recovery copy
    // This localStorage record is available only in this visitor's browser. It is not delivered
    // to ORAC staff, cannot be treated as a submitted enquiry, and must be labelled undelivered.
    // In Node.js testing environments, reject honestly when no receiving service accepted.
    // ────────────────────────────────────────────────────────────────────────
    if (typeof window !== "undefined") {
      const stored = saveToCms(demoPayload);
      return {
        id: stored.id,
        isDelivered: false,
        isDemo: false,
        deliveryStatus: "recorded_in_cms",
        record: stored
      };
    }

    // Never show delivery success in headless/test environments when no receiving service accepted the request.
    throw new Error("Submission unavailable: No receiving service accepted this request. Live backend sync is disabled and the standalone demo server is not reachable on /api/enquiries.");

  } finally {
    // Release debounce lock after network roundtrip or exception
    isSubmitting = false;
  }
}

// Survey time slots that can be booked online (served by demo server with CMS store fallback).
export async function fetchSlots(days = 21) {
  if (isBackendSyncEnabled()) {
    const response = await fetch(`${integratedBookingUrl("slots")}?days=${encodeURIComponent(days)}`);
    const body = await response.json();
    if (!response.ok || body.success !== true || !Array.isArray(body.data?.days)) {
      throw new Error("ORAC survey availability could not be verified.");
    }
    return body.data;
  }
  let res = null;
  try {
    res = await fetch(`/api/slots?days=${days}`);
  } catch (e) {
    // Demo server network unreachable
  }

  if (res && res.ok) {
    const data = await res.json().catch(() => null);
    if (data && data.days) return data;
  }

  // Graceful fallback to client CMS schedule store when running on Vercel Edge or WordPress static!
  if (typeof window !== "undefined") {
    return getClientAvailability(days);
  }

  return { enabled: false, days: [] };
}

// ── LOCAL FAQ FIXTURES (synced with server/faqs.json) ─────────────────
const FAQS = [
  {
    question: "Hello / Greetings",
    answer: "Hello there! I'm the Orac Systems assistant. I can help you find information about our engineering, construction, and logistics services, or guide you to request a quote or survey.",
    keywords: ["hi", "hello", "hey", "greetings", "good morning", "good afternoon", "good evening", "how are you", "what's up", "help"],
    actions: [{ label: "Browse Services", href: "/services" }, { label: "Contact Us", href: "/contact" }],
    suggestions: ["How do I request a quote?", "What services do you offer?"],
  },
  {
    question: "How do I request a quote?",
    answer: "Add the services you need to your quote list on the Services page, or describe the job on the quote form. Include your site location and a phone number so the team can respond. Nothing is paid online: the team follows up with you directly.",
    keywords: ["quote", "quotation", "estimate", "request a quote", "get a quote"],
    actions: [{ label: "Request a quote", href: "/quote" }, { label: "Browse services", href: "/services" }],
    suggestions: ["How much do your services cost?", "Can I order online?"],
  },
  {
    question: "How much do your services cost?",
    answer: "Prices depend on the job (site, size, materials and timing), so the team quotes each request. I don't have a fixed price list and won't guess a figure. Send a quote request and they will come back to you.",
    keywords: ["price", "prices", "cost", "how much", "rates", "charge", "pricing", "expensive", "cheap"],
    actions: [{ label: "Request a quote", href: "/quote" }],
    suggestions: ["How do I request a quote?"],
  },
  {
    question: "How do I request a site survey or belt audit?",
    answer: "Use the site survey page: choose the type of survey, give the site location and pick a time (or suggest one). The team confirms every survey with you.",
    keywords: ["survey", "audit", "inspection", "site visit", "book", "booking", "appointment", "schedule"],
    actions: [{ label: "Request a site survey", href: "/survey" }],
    suggestions: ["What are your working hours?"],
  },
  {
    question: "Can I order or pay online?",
    answer: "Not directly. Build a quote list for the products and services you want, and the team confirms details and pricing with you.",
    keywords: ["order", "buy", "purchase", "checkout", "cart", "pay", "payment", "shop"],
    actions: [{ label: "Request a quote", href: "/quote" }],
    suggestions: [],
  },
  {
    question: "What are your working hours?",
    answer: "I don't have confirmed opening hours on file. Please call +263 242 310 086 or email sales@oracsystems.co.zw and the team will confirm.",
    keywords: ["working hours", "opening hours", "open on", "what time", "closing", "weekend", "saturday", "sunday"],
    actions: [{ label: "Contact us", href: "/contact" }],
    suggestions: ["Can I contact you on WhatsApp?"],
  },
  {
    question: "Can I contact you on WhatsApp?",
    answer: "Yes. Use the WhatsApp option on this site and it opens a chat with Orac Systems.",
    keywords: ["whatsapp", "message you", "chat with you", "text you"],
    actions: [],
    suggestions: ["How quickly will you reply?"],
  },
  {
    question: "How quickly will you reply?",
    answer: "I can't promise a response time. The team follows up using the contact details you give. If equipment is down, please call +263 777 851 134 so you can be helped faster.",
    keywords: ["reply", "respond", "response", "how long", "how soon", "turnaround", "get back"],
    actions: [{ label: "Emergency call-out", href: "/quote?urgent=1" }],
    suggestions: [],
  },
  {
    question: "Who is Orac Systems?",
    answer: "Handon Enterprises (Pvt) Ltd, trading as Orac Systems, is a 100% Zimbabwean-owned engineering, construction, and logistics company founded in May 2003. We have three operating divisions: Engineering, Construction, and Transport & Logistics. Head office is in Bluffhill Industrial Park, Harare.",
    keywords: ["who are you", "about orac", "orac systems", "company", "what do you do", "handon", "background", "history"],
    actions: [{ label: "About us", href: "/about" }],
    suggestions: ["What are your main divisions?", "Where are your branches?"],
  },
  {
    question: "What are your main divisions?",
    answer: "We have three: (1) Engineering Division – SMPP projects, precision machining, conveyors, wear lining, shaft alignment and TRU-TRAC products. (2) Construction Division – Orac Pavers, Ready-Mix Concrete, steel fixing, civil works, and Hwesa modular homes. (3) Transport & Logistics Division – heavy haulage, yellow equipment hire, mobile cranes and rigging.",
    keywords: ["division", "divisions", "departments", "sections", "pillars", "structure"],
    actions: [{ label: "View all divisions", href: "/services" }],
    suggestions: ["What engineering services do you offer?", "Do you offer construction?"],
  },
  {
    question: "What engineering services do you offer?",
    answer: "Our Engineering Division provides: SMPP projects, precision machining on our 1200mm lathe, CNC plasma cutting, conveyor belt manufacture & splicing, hot/cold vulcanizing up to 1500mm, alumina ceramic and rubber wear lining, Fixturlaser shaft alignment, dynamic fan balancing, sandblasting, and we are the official Zimbabwe distributor for TRU-TRAC conveyor products.",
    keywords: ["engineering", "smpp", "fabrication", "machining", "conveyor", "vulcanizing", "splicing", "lathe", "laser alignment", "fan balancing", "sandblasting", "wear lining", "ceramic", "rubber lining", "idler", "pulley"],
    actions: [{ label: "Engineering services", href: "/services?div=Engineering+Division" }],
    suggestions: ["Do you sell TRU-TRAC products?"],
  },
  {
    question: "Do you sell TRU-TRAC products?",
    answer: "Yes. Orac Systems is the official distributor in Zimbabwe for Tru-Trac Rollers (Pty) Ltd of South Africa. We supply and install belt trackers, primary and secondary scrapers, V-plow cleaners, impact beds, and side-skirt sealing systems.",
    keywords: ["tru-trac", "trutrac", "tru trac", "belt tracker", "tracker", "scraper", "belt cleaner", "impact bed", "skirt"],
    actions: [{ label: "TRU-TRAC products", href: "/services?div=Engineering+Division" }],
    suggestions: ["What engineering services do you offer?"],
  },
  {
    question: "What construction services do you offer?",
    answer: "Our Construction Division includes: Orac Pavers & Precast Products (25+ paving styles including 3D geometric pavers), Concrete Batching (Ready-Mix 15–50+ MPa), Steel Fixing & Reinforcement, Civil Works (bulk earthworks, roads, drainage), and Hwesa Homes (precast modular housing).",
    keywords: ["construction", "paver", "pavers", "3d paver", "concrete", "batching", "ready mix", "rebar", "steel fixing", "reinforcement", "civil works", "earthworks", "road", "hwesa", "homes", "housing", "modular", "precast"],
    actions: [{ label: "Construction services", href: "/services?div=Construction+Division" }],
    suggestions: ["Do you offer transport or crane hire?"],
  },
  {
    question: "Do you offer transport or crane hire?",
    answer: "Yes. Our Transport & Logistics Division has flatbed and lowbed trailers for heavy & abnormal loads, yellow earthmoving equipment for hire, and mobile cranes with certified rigging crews for plant installations.",
    keywords: ["transport", "logistics", "haulage", "truck", "crane", "mobile crane", "lowbed", "flatbed", "abnormal load", "equipment hire", "jcb", "excavator", "forklift", "rigging", "lifting"],
    actions: [{ label: "Transport services", href: "/services?div=Transport+%26+Logistics+Division" }],
    suggestions: ["Where are your branches?"],
  },
  {
    question: "Where are your offices or branches?",
    answer: "Head Office: 32E Kenmark Crescent, Bluffhill Industrial Park, Harare (Tel: +263 242 310 086). Pavers Hub: 86 Lorraine Drive, Bluffhill. Regional branches: Bulawayo, Zvishavane, Selous, and Ngezi. Email: sales@oracsystems.co.zw or pavers@oracsystems.co.zw.",
    keywords: ["where are you", "location", "address", "office", "branch", "branches", "harare", "bulawayo", "zvishavane", "selous", "ngezi", "find you"],
    actions: [{ label: "All branch contacts", href: "/contact" }],
    suggestions: ["Can I contact you on WhatsApp?"],
  },
  {
    question: "What major projects have you completed?",
    answer: "Major contracts: Zimplats (Tailings Pipeline, Manyame Pump Station, Bimha Mine Silo, Mupani Upgrade, Smelter Expansion); Metallon Gold (Shamva Mine Crushing Plant); AFMINE (Underground Ore Loading Station); ZPC (Coal Conveyor Overhaul); Freda Rebecca (Tailings Pipework & Rubber Lining); Arcturus Mine (Full Plant Commissioning).",
    keywords: ["projects", "clients", "track record", "portfolio", "zimplats", "metallon", "freda rebecca", "zpc", "mimosa", "arcturus", "afmine", "shamva"],
    actions: [{ label: "View projects", href: "/projects" }],
    suggestions: ["Who is Orac Systems?"],
  },
  {
    question: "Can you help with an emergency breakdown?",
    answer: "Yes. We provide 24/7 rapid-response field teams for emergency breakdowns including conveyor belt failures, shaft misalignment, and critical plant repair. Call +263 777 851 134 immediately for urgent assistance.",
    keywords: ["emergency", "breakdown", "urgent", "down", "broken", "failed", "24/7", "after hours", "call out", "callout"],
    actions: [{ label: "Emergency form", href: "/quote?urgent=1" }],
    suggestions: ["How quickly will you reply?"],
  },
];

const NO_ANSWER = {
  reply: "I'm not sure about that. I can only answer questions about Orac's services using approved information. Would you like to leave your details so the team can help?",
  actions: [{ label: "Leave my details", href: "chat:intake" }, { label: "Contact us", href: "/contact" }],
  suggestions: ["How do I request a quote?", "What services do you offer?", "Where are your branches?"],
};

/** MOCKED — keyword match against local FAQ fixtures, no server call */
export async function askChat(message) {
  await delay(350);
  const lower = message.toLowerCase();
  const match = FAQS.find((faq) =>
    faq.keywords.some((kw) => lower.includes(kw))
  );
  if (match) {
    return {
      reply: match.answer,
      actions: match.actions || [],
      suggestions: match.suggestions || [],
      source: "local-fixture",
    };
  }
  return { ...NO_ANSWER, source: "no-match" };
}
