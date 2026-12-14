import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatRfqWhatsApp } from "../src/utils/whatsapp.js";
import { generateQuotePdf } from "../src/utils/generateQuotePdf.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

test("WhatsApp Enquiry formatting preserves items and removes tender/dossier wording", () => {
  const payload = {
    ref: "OS-ENQ-2026-123456",
    company: "Zimplats Holdings",
    name: "Tinashe Sithole",
    phone: "+263 777 123 456",
    siteLocation: "Ngezi Concentrator",
    category: "Conveyor Systems & TRU-TRAC",
    items: [
      { id: "1", title: "Conveyor Pulley Lagging - Ceramic 1200mm" },
      { id: "2", title: "TRU-TRAC Dual Return Tracker" },
      { id: "3", title: "Impact Bed Skirting System" }
    ],
    message: "Immediate site inspection requested for Chute 2 feed line.",
    urgent: false
  };

  const message = formatRfqWhatsApp(payload);

  // Assert required header and details
  assert.match(message, /\*ORAC SYSTEMS \(PVT\) LTD — TECHNICAL ENQUIRY\*/);
  assert.match(message, /OS-ENQ-2026-123456/);
  assert.match(message, /Zimplats Holdings/);
  assert.match(message, /Ngezi Concentrator/);
  assert.match(message, /Conveyor Pulley Lagging - Ceramic 1200mm/);
  assert.match(message, /TRU-TRAC Dual Return Tracker/);
  assert.match(message, /Impact Bed Skirting System/);
  assert.match(message, /Immediate site inspection requested for Chute 2 feed line\./);
  assert.match(message, /Technical Sales & Engineering/);

  // Assert NO forbidden tender/dossier terms
  assert.doesNotMatch(message, /OFFICIAL RFQ TRANSMISSION/i);
  assert.doesNotMatch(message, /RFQ Dossier/i);
  assert.doesNotMatch(message, /Lead Estimating Engineer/i);
  assert.doesNotMatch(message, /Tender/i);
  assert.doesNotMatch(message, /\b(price|vat|tax|discount|invoice|usd)\b/i);
});

test("Public PDF intake receipt template satisfies all non-binding requirements", () => {
  const pdfSourcePath = path.join(rootDir, "src", "utils", "generateQuotePdf.js");
  const source = fs.readFileSync(pdfSourcePath, "utf-8");

  // 1. Title verification
  assert.ok(
    source.includes("Enquiry &amp; Technical Intake Receipt (Non-Binding)") ||
    source.includes("Enquiry & Technical Intake Receipt (Non-Binding)"),
    "PDF must include exact title 'Enquiry & Technical Intake Receipt (Non-Binding)'"
  );

  // 2. Exact mandatory disclaimer
  const exactDisclaimer = "This receipt confirms that Orac Systems received your technical enquiry. It is not a quotation, price offer, invoice, purchase order, contract, or approval. Final scope, pricing, tax treatment, timing, and commercial terms are subject to review by Orac Systems Sales and Engineering.";
  assert.ok(source.includes(exactDisclaimer), "PDF must contain the exact mandated disclaimer");

  // 3. Watermark / notice banner
  assert.ok(
    source.includes("ACKNOWLEDGEMENT RECEIPT ONLY — NOT A COMMERCIAL OFFER"),
    "PDF must display 'ACKNOWLEDGEMENT RECEIPT ONLY — NOT A COMMERCIAL OFFER'"
  );

  // 4. Non-binding intake status labels
  assert.ok(source.includes("CLIENT ENQUIRY LODGEMENT"), "Badge must say CLIENT ENQUIRY LODGEMENT");
  assert.ok(source.includes("Logged for Technical Review"), "Scope rows must state Logged for Technical Review");
  assert.ok(source.includes("Customer Scope Notes &amp; Technical Directives:") || source.includes("Customer Scope Notes & Technical Directives:"));

  // 5. Zero commercial / tender / approval elements (testing HTML outside the mandated disclaimer)
  const sourceWithoutDisclaimer = source.replace(exactDisclaimer, "");

  const forbiddenPatterns = [
    /\bformal tender\b/i,
    /\btender dossier\b/i,
    /\bestimation directorate\b/i,
    /\bclearance stamp\b/i,
    /\bcorporate clearance\b/i,
    /\bauthorized engineering sign-off\b/i,
    /\bcommercial sign-off\b/i,
    /\bvat\b/i,
    /\btax\b/i,
    /\bgrand total\b/i,
    /\bunit price\b/i,
    /\bunit rate\b/i,
    /\bdiscount\b/i,
    /\$\s*\d/,
    /\b(USD|ZWL|ZiG)\s*\d/i
  ];

  for (const pattern of forbiddenPatterns) {
    assert.doesNotMatch(sourceWithoutDisclaimer, pattern, `PDF source must not contain forbidden pattern: ${pattern}`);
  }
});

test("Intake receipt requires an accepted reference and prints only supplied client details", async () => {
  await assert.rejects(generateQuotePdf({ form: { name: "Fictional Contact" } }), /server-accepted enquiry reference/);

  const priorWindow = globalThis.window;
  const priorFetch = globalThis.fetch;
  let written = "";
  globalThis.fetch = async () => ({ ok: true, arrayBuffer: async () => Uint8Array.from([137, 80, 78, 71]).buffer });
  globalThis.window = {
    location: { origin: "http://127.0.0.1:5185" },
    open: () => ({ document: { open() {}, write(html) { written = html; }, close() {} } }),
  };
  try {
    await generateQuotePdf({ referenceId: "FICTIONAL-ENQ-1", form: { name: "Fictional Contact", company: "Fictional Mine Ltd", message: "Inspect conveyor tracker" } });
  } finally {
    globalThis.window = priorWindow;
    globalThis.fetch = priorFetch;
  }
  assert.match(written, /FICTIONAL-ENQ-1/);
  assert.match(written, /data:image\/png;base64,/);
  assert.match(written, /Fictional Mine Ltd/);
  assert.match(written, /Inspect conveyor tracker/);
  assert.match(written, /Site Location:<\/span> <strong[^>]*>Not specified<\/strong>/);
  assert.match(written, /Reported Scope of Capabilities &amp; Services \(0\)/);
  assert.doesNotMatch(written, /Harare Workshop \/ Regional Site|Direct Industrial Procurement|Est\. 2004/);
});

test("Quote.jsx preserves selected products and distinguishes accepted from local-only enquiries", () => {
  const quotePagePath = path.join(rootDir, "src", "pages", "Quote.jsx");
  const source = fs.readFileSync(quotePagePath, "utf-8");

  // 1. Renamed user-facing actions
  assert.ok(source.includes("Download intake receipt (non-binding)"), "Accepted enquiry offers a non-binding receipt");
  assert.ok(source.includes("Send Technical Enquiry"), "Submit button must be 'Send Technical Enquiry'");
  assert.ok(source.includes("Contact Sales"), "Success view must offer 'Contact Sales' action");
  assert.ok(source.includes("Open WhatsApp to send"), "WhatsApp action must make clear that the visitor still sends the message");

  // 2. State preservation fix
  assert.ok(
    source.includes("savedItems: submittedItems"),
    "Selected items must be preserved in state before context is cleared"
  );
  assert.ok(
    source.includes("const activeItems = status.savedItems || items;"),
    "Post-submit view must read preserved items instead of empty context"
  );

  // 3. Non-binding post-submit copy
  assert.ok(source.includes('deliveryStatus: res.deliveryStatus'), "Submission result must carry delivery status");
  assert.ok(source.includes('status.deliveryStatus === "recorded_in_cms"'), "Local browser copy must be distinguished from server acceptance");
  assert.ok(source.includes('!savedLocally && <button'), "Intake receipt must require server acceptance");

  // 4. Exact mandatory disclaimer
  assert.ok(source.includes('This local copy does not confirm delivery to Orac Systems.'), "Local-only notice must not imply delivery");
  assert.ok(source.includes('It is not a quotation, price offer, invoice, purchase order, contract, or approval.'), "Success copy must remain non-binding");

  // 5. Purged tender / quote language
  assert.doesNotMatch(source, /Official RFQ Dossier Registered/i);
  assert.doesNotMatch(source, /Estimation Dossier/i);
  assert.doesNotMatch(source, /Request Formal Quote/i);
  assert.doesNotMatch(source, /Download Official PDF RFQ/i);
  assert.doesNotMatch(source, /Download PDF RFQ/i);
});

test("contact and quotation forms clearly distinguish local copies from received enquiries", () => {
  const contactSource = fs.readFileSync(path.join(rootDir, "src", "pages", "Contact.jsx"), "utf-8");
  const quoteSource = fs.readFileSync(path.join(rootDir, "src", "pages", "Quote.jsx"), "utf-8");

  assert.ok(contactSource.includes('savedLocally ? "Not sent to Orac Systems" : "Enquiry received"'));
  assert.ok(contactSource.includes("Orac Systems cannot see it, and it will not be sent automatically."));
  assert.ok(contactSource.includes("Open WhatsApp to send"));
  assert.ok(contactSource.includes("savedLocally ? <AlertTriangle size={20}"));
  assert.ok(quoteSource.includes('savedLocally ? "Not sent — local copy only" : "Technical enquiry received"'));
  assert.ok(quoteSource.includes("Sales cannot see it, and it will not be sent automatically."));
  assert.ok(quoteSource.includes('title={savedLocally ? "Not sent to Orac Systems" : "Technical enquiry submitted"}'));
  assert.ok(quoteSource.includes("Open WhatsApp to send"));
  assert.ok(quoteSource.includes("{savedLocally ? <AlertTriangle size={38} /> : <CheckCircle size={38} />}"));
});

test("honeypot form submissions do not clear user data or show false success", () => {
  const contactSource = fs.readFileSync(path.join(rootDir, "src", "pages", "Contact.jsx"), "utf-8");
  const quoteSource = fs.readFileSync(path.join(rootDir, "src", "pages", "Quote.jsx"), "utf-8");

  assert.ok(contactSource.includes('setStatus({ state: "error", message: "We couldn\'t submit this message. Please try again." });'));
  assert.ok(quoteSource.includes('setStatus({ state: "error", message: "We couldn\'t submit this enquiry. Please try again." });'));
  assert.ok(contactSource.includes('setForm((current) => ({ ...current, website: "" }));'));
  assert.ok(quoteSource.includes('setForm((current) => ({ ...current, website: "" }));'));
  assert.doesNotMatch(contactSource, /lead_bot_trap_ack/);
  assert.doesNotMatch(quoteSource, /enq_bot_trap_ack/);
});
