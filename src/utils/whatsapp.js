import { company } from "../data/content.js";

/**
 * Generates an official WhatsApp click-to-chat link.
 * Defaults to the primary Orac Systems technical sales & operations desk.
 */
export function whatsappLink(text, customNumber = null) {
  const target = customNumber || company.whatsapp || "263789020622";
  const cleanNumber = target.replace(/[^0-9]/g, "");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
}

/**
 * Formats a Technical Enquiry message
 * for direct dispatch to the Orac Systems technical sales and engineering desk.
 */
export function formatRfqWhatsApp({
  ref = "OS-ENQ-PENDING",
  company: clientCompany = "Not specified",
  name = "Client Representative",
  phone = "",
  siteLocation = "Harare / Regional Site",
  category = "General SMPP & Conveyor Engineering",
  items = [],
  message = "",
  urgent = false,
} = {}) {
  const parts = [
    "*ORAC SYSTEMS (PVT) LTD — TECHNICAL ENQUIRY*",
    "=========================================",
    `*Reference:* ${ref}`,
    `*Client Organization:* ${clientCompany}`,
    `*Contact Person:* ${name}${phone ? ` (${phone})` : ""}`,
    `*Mine / Site Location:* ${siteLocation}`,
    `*Priority Status:* ${urgent ? "🚨 CRITICAL / URGENT BREAKDOWN" : "STANDARD SLA (24h Turnaround)"}`,
    `*Primary Category:* ${category}`,
  ];

  if (Array.isArray(items) && items.length > 0) {
    parts.push("");
    parts.push("*Reported Scope of Capabilities & Services:*");
    items.forEach((item, idx) => {
      const itemTitle = typeof item === "string" ? item : item.title || item.name || "Technical Scope Item";
      parts.push(`  ${idx + 1}. ${itemTitle}`);
    });
  }

  if (message && message.trim()) {
    parts.push("");
    parts.push(`*Technical Scope Notes:* ${message.trim()}`);
  }

  parts.push("=========================================");
  parts.push("Submitted via Orac Systems Digital Operations Portal (oracsystems.co.zw).");
  parts.push("Please acknowledge receipt and route to Technical Sales & Engineering.");

  return parts.join("\n");
}

/**
 * Formats a 24/7 Rapid Emergency Breakdown alert
 * for immediate mobilization of on-call technicians to mine sites.
 */
export function formatEmergencyWhatsApp({
  siteLocation = "Active Mine / Industrial Plant",
  contactName = "Site Engineer",
  phone = "",
  equipmentTag = "Conveyor Belt / Plant Component",
  breakdownDetails = "Emergency breakdown requiring on-site vulcanizing or mechanical intervention.",
} = {}) {
  const parts = [
    "*🚨 ORAC SYSTEMS — 24/7 RAPID BREAKDOWN MOBILIZATION*",
    "=========================================",
    "*PRIORITY LEVEL:* CRITICAL OPERATIONAL STOPPAGE",
    `*Site / Mine Location:* ${siteLocation}`,
    `*On-Site Contact:* ${contactName}${phone ? ` (${phone})` : ""}`,
    `*Equipment / Tag ID:* ${equipmentTag}`,
    `*Breakdown Nature:* ${breakdownDetails}`,
    "=========================================",
    "Immediate emergency team mobilization requested from Harare Base or nearest Regional Depot (Bulawayo/Zvishavane/Selous/Ngezi).",
  ];
  return parts.join("\n");
}

/**
 * Formats a Site Survey & Inspection booking notification.
 */
export function formatSurveyWhatsApp({
  ref = "OS-SRV-PENDING",
  company: clientCompany = "Not specified",
  name = "Client Representative",
  phone = "",
  siteLocation = "Mine Site / Facility",
  surveyType = "Conveyor Belt & Structural Audit",
  slotDate = "",
  slotTime = "",
  preferredDate = "",
  preferredTime = "Any time",
  message = "",
} = {}) {
  const timing = slotDate && slotTime 
    ? `${slotDate} at ${slotTime}`
    : preferredDate ? `${preferredDate} (${preferredTime})` : "As soon as engineers are available";

  const parts = [
    "*ORAC SYSTEMS — TECHNICAL SITE SURVEY BOOKING*",
    "=========================================",
    `*Reference:* ${ref}`,
    `*Organization:* ${clientCompany}`,
    `*Representative:* ${name}${phone ? ` (${phone})` : ""}`,
    `*Target Location:* ${siteLocation}`,
    `*Inspection Focus:* ${surveyType}`,
    `*Requested Schedule:* ${timing}`,
  ];

  if (message && message.trim()) {
    parts.push(`*Site Audit Notes:* ${message.trim()}`);
  }

  parts.push("=========================================");
  parts.push("Submitted via Orac Systems Portal. Please confirm technical crew availability.");

  return parts.join("\n");
}
