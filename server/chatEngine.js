// Orac Systems Intelligent Knowledge & Chat Engine
// Built on tokenized scoring and intent matching (inspired by MediVital architecture)
// with optional LLM augmentation and safe deterministic fallbacks.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_PATH = path.join(here, "data", "orac_knowledge.json");

const STOP_WORDS = new Set([
  "a", "an", "the", "and", "or", "in", "on", "at", "to", "for", "with", "by", "about",
  "is", "are", "was", "were", "be", "do", "does", "did", "have", "has", "had", "can",
  "could", "would", "should", "i", "we", "you", "they", "it", "our", "my", "your",
  "what", "where", "how", "when", "why", "who", "which", "there", "this", "that", "these",
  "please", "tell", "need", "want", "like", "know"
]);

const INTENT_KEYWORDS = {
  emergency: ["emergency", "urgent", "breakdown", "snapped", "failure", "burst", "stopped", "immediate", "night", "standby"],
  survey: ["survey", "audit", "inspection", "appointment", "calendar", "visit", "schedule", "book", "date", "slot"],
  quote: ["quote", "quotation", "price", "pricing", "cost", "rfq", "estimate", "tender", "bill"],
  vulcanizing: ["vulcanizing", "vulcanising", "splicing", "joint", "splice", "tear", "rip"],
  conveyor: ["conveyor", "idler", "roller", "pulley", "lagging", "belt", "troughing", "chute"],
  lining: ["lining", "rubber", "ceramic", "abrasion", "wear", "hopper", "tiles"],
  construction: ["paving", "pavers", "furniture", "concrete", "housing", "modular"],
  contact: ["contact", "phone", "email", "call", "address", "location", "harare", "bluffhill", "office"]
};

export const normalize = (text = "") =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const tokenize = (text = "") =>
  normalize(text)
    .split(" ")
    .filter((t) => t.length > 2 && !STOP_WORDS.has(t));

let cachedKnowledge = null;
let lastMtime = 0;

export function loadKnowledge() {
  try {
    const stat = fs.statSync(KNOWLEDGE_PATH);
    if (cachedKnowledge && stat.mtimeMs === lastMtime) {
      return cachedKnowledge;
    }
    const raw = fs.readFileSync(KNOWLEDGE_PATH, "utf8").replace(/^\uFEFF/, "");
    const items = JSON.parse(raw);
    cachedKnowledge = Array.isArray(items) ? items : [];
    lastMtime = stat.mtimeMs;
    return cachedKnowledge;
  } catch (err) {
    console.error("Failed to load knowledge base:", err.message);
    return [];
  }
}

export const detectCategory = (message = "") => {
  const norm = normalize(message);
  for (const [category, terms] of Object.entries(INTENT_KEYWORDS)) {
    if (terms.some((term) => norm.includes(normalize(term)))) return category;
  }
  return "general";
};

export const isEmergencyMessage = (message = "") =>
  INTENT_KEYWORDS.emergency.some((term) => normalize(message).includes(normalize(term)));

export const scoreItem = (item, message, category) => {
  const q = normalize(item.question || "");
  const a = normalize(item.answer || "");
  const c = normalize(item.category || "");
  const m = normalize(message);

  const mTokens = tokenize(m);
  const qTokens = new Set(tokenize(q));
  const aTokens = new Set(tokenize(a));

  let score = 0;
  if (!q) return score;

  // Exact phrase match
  if (q.includes(m) || m.includes(q)) score += 10;

  // Category alignment
  if (category !== "general" && c === category) score += 4;

  // Token matching
  for (const token of mTokens) {
    if (qTokens.has(token)) score += 3.5;
    else if (aTokens.has(token)) score += 1.2;
  }

  // Keywords boost
  const keywords = Array.isArray(item.keywords) ? item.keywords : [];
  for (const kw of keywords) {
    const normKw = normalize(kw);
    if (m.includes(normKw)) score += 3;
    if (mTokens.some((t) => normKw.includes(t))) score += 1.5;
  }

  return score;
};

export const countTokenOverlap = (item, message) => {
  const mTokens = tokenize(message);
  const qTokens = new Set(tokenize(item.question || ""));
  return mTokens.filter((t) => qTokens.has(t)).length;
};

export const computeConfidence = ({ bestScore, tokenOverlap, emergency }) => {
  if (emergency) {
    return { score: 0.95, label: "high", policy: "emergency-dispatch" };
  }
  const normScore = Math.min(bestScore / 14, 1);
  const normOverlap = Math.min(tokenOverlap / 3, 1);
  const score = Number((normScore * 0.7 + normOverlap * 0.3).toFixed(2));
  const label = score >= 0.65 ? "high" : score >= 0.4 ? "medium" : "low";
  return { score, label, policy: label === "low" ? "fallback" : "answer-grounded" };
};

export const buildQuickActions = (category) => {
  const common = [
    { label: "Request a Quote", action: "navigate", url: "/quote" },
    { label: "Book Site Survey", action: "navigate", url: "/survey" },
    { label: "WhatsApp Engineering", action: "whatsapp", message: "Hi Orac Systems, I need technical assistance." }
  ];

  if (category === "emergency") {
    return [
      { label: "Call Emergency Dispatch", action: "tel", value: "+263777851134" },
      { label: "Urgent Breakdown Form", action: "navigate", url: "/quote?urgent=1" },
      { label: "WhatsApp Emergency", action: "whatsapp", message: "URGENT BREAKDOWN: We require emergency field crew." }
    ];
  }
  if (category === "vulcanizing") {
    return [
      { label: "Quote Belt Vulcanizing", action: "quote", serviceId: "vulcanizing" },
      { label: "Book Belt Audit", action: "navigate", url: "/survey" },
      { label: "WhatsApp Engineer", action: "whatsapp", message: "Inquiry regarding conveyor belt vulcanizing/splicing." }
    ];
  }
  if (category === "survey") {
    return [
      { label: "Select Survey Slot", action: "navigate", url: "/survey" },
      { label: "Call Technical Team", action: "tel", value: "+263777851134" }
    ];
  }
  return common;
};

export const buildSuggestions = (currentId) => {
  const all = loadKnowledge();
  return all
    .filter((k) => k.id !== currentId)
    .slice(0, 3)
    .map((k) => k.question);
};

export const answerQuery = async (userMessage) => {
  const message = String(userMessage || "").trim();
  if (!message) {
    return {
      reply: "Hello! I am the Orac Systems technical assistant. How can we help you today with conveyor systems, wear lining, vulcanizing, or construction products?",
      confidence: { score: 1, label: "high" },
      quickActions: buildQuickActions("general"),
      suggestions: [
        "Do you offer hot vulcanizing?",
        "How do I book a site survey?",
        "Where is your workshop located?"
      ]
    };
  }

  const category = detectCategory(message);
  const emergency = isEmergencyMessage(message);
  const knowledge = loadKnowledge();

  let best = null;
  let bestScore = 0;

  for (const item of knowledge) {
    const score = scoreItem(item, message, category);
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  const tokenOverlap = best ? countTokenOverlap(best, message) : 0;
  const confidence = computeConfidence({ bestScore, tokenOverlap, emergency });

  let reply = "";
  let cta = best?.cta || null;

  if (emergency) {
    reply = `⚠️ For urgent breakdowns and conveyor stoppages, immediate response is critical. Please call our 24/7 technical hotline right now on +263 777 851 134 or submit an emergency dispatch form.`;
    cta = { label: "Call Emergency Dispatch (+263 777 851 134)", action: "tel", value: "+263777851134" };
  } else if (confidence.label !== "low" && best) {
    reply = best.answer;
  } else {
    reply = `Thank you for your enquiry. We provide comprehensive mechanical engineering, conveyor maintenance, wear protection, and construction solutions across Zimbabwe. Would you like to request an official quote, schedule an on-site survey, or speak directly with our engineering team?`;
    cta = { label: "Request an Official Quote", action: "navigate", url: "/quote" };
  }

  return {
    success: true,
    reply,
    category,
    confidence,
    cta,
    quickActions: buildQuickActions(category),
    suggestions: buildSuggestions(best?.id),
    matchedQuestion: best?.question || null
  };
};
