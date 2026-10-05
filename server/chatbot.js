// Question-answering for the website chat. Adapted from the MediVital chatbot design:
// detect intent, score a FAQ list against the message, accept only confident matches,
// otherwise fall back safely. It never calls an AI service and never invents answers:
// every reply comes from content.js (company facts, services) or faqs.json.

const STOP = new Set(["the", "and", "for", "you", "your", "are", "can", "does", "with", "have", "what", "which", "this", "that", "from", "about", "please", "would", "could", "need", "want", "like", "orac", "systems", "company", "offer", "offers", "provide", "provides", "service", "services", "any", "get", "how", "who", "where", "when", "why", "his", "her", "our", "has", "was", "will", "there", "they", "them", "just", "also", "any", "tell", "show", "know"]);

// Order matters: the first category with a matching phrase wins.
const INTENTS = {
  emergency: ["emergency", "urgent", "urgently", "breakdown", "broken down", "broke down", "has broken", "have broken", "stopped working", "has stopped", "shut down", "shutdown", "belt snapped", "belt broke", "belt has snapped", "plant is down", "line is down", "production stopped", "downtime"],
  quote: ["quote", "quotation", "estimate"],
  survey: ["survey", "audit", "inspection", "site visit", "book", "booking", "appointment", "schedule"],
  pricing: ["price", "prices", "pricing", "cost", "how much", "rates", "charge"],
  hours: ["working hours", "opening hours", "what time", "open on", "closing time", "weekend", "saturday", "sunday"],
  location: ["address", "located", "location", "where are you", "directions", "find you", "bluffhill"],
  contact: ["phone", "call", "number", "email", "contact", "reach you", "whatsapp"],
  industries: ["industries", "industry", "sectors", "sector", "mining", "cement", "power generation"],
  about: ["who are you", "who is orac", "about you", "about orac", "founded", "history", "vision", "mission"],
};

const normalize = (text = "") => String(text).toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();

// Light stemming so "pavers" matches "paver" and "services" matches "service".
const stem = (t) => (t.length > 6 && t.endsWith("ing") ? t.slice(0, -3) : t.length > 3 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t);
const tokenize = (text = "") => normalize(text).split(" ").filter((t) => t.length > 2 && !STOP.has(t)).map(stem);

export function detectCategory(message = "") {
  const msg = ` ${normalize(message)} `;
  for (const [category, terms] of Object.entries(INTENTS)) {
    if (terms.some((term) => msg.includes(` ${normalize(term)} `) || (term.length > 4 && msg.includes(normalize(term))))) return category;
  }
  return "general";
}

export const isEmergency = (message = "") => detectCategory(message) === "emergency";

function scoreFaq(faq, message, category, mTokens) {
  const q = normalize(faq.question);
  const m = normalize(message);
  if (!q) return 0;
  const qTokens = new Set(tokenize(q));
  const aTokens = new Set(tokenize(faq.answer || ""));
  let score = 0;
  if (m.length > 3 && (q.includes(m) || m.includes(q))) score += 8;
  if (category !== "general" && normalize(faq.category) === category) score += 3;
  for (const t of mTokens) {
    if (qTokens.has(t)) score += 3;
    else if (aTokens.has(t)) score += faq.answerWeight ?? 1; // service descriptions define the service, so they count for more
  }
  for (const k of faq.keywords || []) if (m.includes(normalize(k))) score += 2;
  return score;
}

const overlap = (faq, mTokens) => {
  const known = new Set([...tokenize(faq.question), ...(faq.keywords || []).flatMap((k) => tokenize(k))]);
  if ((faq.answerWeight ?? 1) > 1) tokenize(faq.answer || "").forEach((t) => known.add(t)); // service descriptions count too
  return mTokens.filter((t) => known.has(t)).length;
};

// Confidence = how strong the match score is, plus how much of the visitor's question the FAQ covers.
// Words found in the FAQ question/keywords count fully, words found only in its answer count half.
function coverage(faq, mTokens) {
  if (mTokens.length === 0) return 0;
  const qk = new Set([...tokenize(faq.question), ...(faq.keywords || []).flatMap((k) => tokenize(k))]);
  const ans = new Set(tokenize(faq.answer || ""));
  return mTokens.reduce((sum, t) => sum + (qk.has(t) ? 1 : ans.has(t) ? 0.5 : 0), 0) / mTokens.length;
}

function confidence(score, cov) {
  const s = Number((Math.min(score / 9, 1) * 0.5 + cov * 0.5).toFixed(2));
  return { score: s, label: s >= 0.7 ? "high" : s >= 0.4 ? "medium" : "low" };
}

const waLink = (content) => `https://wa.me/${content.company.whatsapp}?text=${encodeURIComponent("Hello Orac Systems, I have an enquiry from your website.")}`;
const telLink = (phone) => `tel:${String(phone).replace(/\s/g, "")}`;

// Build the knowledge base once from the site content plus the hand-written FAQ file.
export function buildKnowledge(content, handWritten = []) {
  const { company, services, divisions, industries, overview, caseStudies = [] } = content;
  const items = [];
  const add = (category, question, answer, keywords = [], actions = []) => items.push({ category, question, answer, keywords, actions });

  for (const f of handWritten) {
    items.push({ ...f, actions: (f.actions || []).map((a) => ({ ...a, href: a.href === "{whatsapp}" ? waLink(content) : a.href })) });
  }

  add("about", "Who is Orac Systems?", overview, ["about", "who are you", "founded", "history", "since", "when was"], [{ label: "About us", href: "/about" }]);
  add("location", "Where are you located?", `${company.name} is at ${company.address}.`, ["address", "located", "location", "where are you", "directions", "find you"], [{ label: "Contact us", href: "/contact" }]);
  add("contact", "What is your phone number?", `You can call ${company.phones.join(", ")}.`, ["phone", "call", "number", "telephone", "contact"], [{ label: `Call ${company.phones[0]}`, href: telLink(company.phones[0]) }, { label: "Contact us", href: "/contact" }]);
  add("industries", "Which industries do you serve?", `We serve ${industries.slice(0, -1).join(", ")} and ${industries.at(-1)} clients.`, ["industries", "industry", "sectors", "mining", "power", "manufacturing", "agro"], [{ label: "See industries", href: "/industries" }]);
  add("about", "What divisions do you have?", divisions.map((d) => `${d.title}: ${d.text}`).join("\n\n"), ["divisions", "division", "engineering", "construction"], [{ label: "Browse services", href: "/services" }]);
  add("services", "What services do you offer?", `Engineering: ${services.filter((s) => s.division.startsWith("Engineering")).map((s) => s.title).join("; ")}.\n\nConstruction: ${services.filter((s) => s.division.startsWith("Construction")).map((s) => s.title).join("; ")}.`, ["services", "products", "what do you do", "what do you offer", "catalogue", "catalog"], [{ label: "Browse services", href: "/services" }]);

  for (const s of services) {
    items.push({ category: "services", question: `Do you offer ${s.title}?`, answer: `Yes. ${s.text}`, keywords: [s.title], answerWeight: 2, actions: [{ label: "Request a quote", href: "/quote" }, { label: "Browse services", href: "/services" }] });
  }

  if (caseStudies.length) {
    add("about", "Which companies have you worked with?", `Our projects page includes conveyor audits for ${caseStudies.map((c) => c.client).join(" and ")}.`, ["clients", "customers", "worked with", "references", "projects", "experience"], [{ label: "See projects", href: "/projects" }]);
  }
  return items;
}

const SUGGESTIONS = ["How do I request a quote?", "What services do you offer?", "Where are you located?", "How do I request a site survey or belt audit?"];

export function answerQuestion(message, knowledge, content) {
  const text = String(message || "").trim().slice(0, 500);
  const phone = content.company.emergencyPhone;
  const category = detectCategory(text);

  if (category === "emergency") {
    return {
      source: "emergency",
      category,
      confidence: { score: 0.9, label: "high" },
      reply: `If equipment is down, calling is fastest: ${phone}. You can also send an emergency call-out request with your phone number and site location, and the team will follow up.`,
      matchedQuestion: null,
      suggestions: [],
      actions: [
        { label: `Call ${phone}`, href: telLink(phone) },
        { label: "Emergency call-out form", href: "/quote?urgent=1" },
        { label: "WhatsApp", href: waLink(content) },
      ],
    };
  }

  const mTokens = tokenize(text);
  let best = null;
  let bestScore = 0;
  for (const faq of knowledge) {
    const s = scoreFaq(faq, text, category, mTokens);
    if (s > bestScore) {
      bestScore = s;
      best = faq;
    }
  }
  const ov = best ? overlap(best, mTokens) : 0;
  const keywordHit = best ? (best.keywords || []).some((k) => normalize(text).includes(normalize(k)) && normalize(k).length > 2) : false;
  const accepted = best && bestScore >= 3 && (ov >= 1 || keywordHit);
  const conf = accepted ? confidence(bestScore, coverage(best, mTokens)) : { score: 0.2, label: "low" };

  if (!accepted || conf.label === "low") {
    return {
      source: "fallback",
      category,
      confidence: conf,
      reply: "I don't have a verified answer to that. I can take your details so the team follows up, or you can call " + content.company.phones[0] + ".",
      matchedQuestion: null,
      suggestions: SUGGESTIONS,
      actions: [{ label: "Leave my details", href: "chat:intake" }, { label: `Call ${content.company.phones[0]}`, href: telLink(content.company.phones[0]) }],
    };
  }

  return {
    source: "faq",
    category,
    confidence: conf,
    reply: best.answer,
    matchedQuestion: best.question,
    suggestions: SUGGESTIONS.filter((q) => q !== best.question).slice(0, 3),
    actions: best.actions || [],
  };
}
