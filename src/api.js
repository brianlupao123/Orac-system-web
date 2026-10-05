// ── INTEGRATED API ────────────────────────────────────────────────────────
// Connects to the orac-ios-integration backend running on port 5050.
// Chat remains mocked (local fixtures) per Phase 0 rules.
// ────────────────────────────────────────────────────────────────────────

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

// Single helper used by every form (quote, emergency call-out, contact).
export async function submitEnquiry(payload) {
  const res = await fetch("/api/public/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, page: window.location.pathname }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Could not send your request. Please call us instead.");
    err.slotTaken = Boolean(data.slotTaken);
    throw err;
  }
  return data;
}

// Survey time slots that can be booked online.
export async function fetchSlots(days = 21) {
  const res = await fetch(`/api/public/slots?days=${days}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("Could not load available times.");
  return data;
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
