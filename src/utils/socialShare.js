/**
 * ORAC SYSTEMS — ENTERPRISE SOCIAL SHARING & MARKETING UTILITIES
 * Designed for B2B industrial engagement, procurement forwarding, and social outreach.
 * Works seamlessly in standalone React, Vite, and WordPress iframe/embed contexts.
 */

const FALLBACK_SITE_URL = "https://oracsystems.co.zw";

/**
 * Resolves the canonical public URL for sharing, ensuring full absolute URLs with UTM tracking.
 */
export function getShareableUrl(path = "", hash = "", utmMedium = "social") {
  let origin = FALLBACK_SITE_URL;
  if (typeof window !== "undefined" && window.location && window.location.origin) {
    // If not running on localhost, use actual origin; otherwise keep fallback or local origin
    origin = window.location.origin.includes("localhost") ? FALLBACK_SITE_URL : window.location.origin;
  }
  
  // Anything after "#" must stay at the very end of the address, or the link no longer opens the right card.
  const [pagePath, pathHash = ""] = path.split("#");
  const cleanPath = pagePath.startsWith("/") ? pagePath : `/${pagePath}`;
  const anchor = (hash || pathHash).replace(/^#/, "");
  const cleanHash = anchor ? `#${anchor}` : "";
  const utm = `utm_source=social_share&utm_medium=${encodeURIComponent(utmMedium)}&utm_campaign=orac_b2b_marketing`;
  
  const separator = cleanPath.includes("?") ? "&" : "?";
  return `${origin}${cleanPath}${separator}${utm}${cleanHash}`;
}

/**
 * Copies text or link to the clipboard with robust multi-engine fallback (navigator + execCommand)
 * Crucial when running inside WordPress iframe or non-secure contexts.
 */
export async function copyToClipboard(text) {
  if (typeof window === "undefined") return false;

  // Modern Async Clipboard API
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.warn("navigator.clipboard failed, attempting fallback:", err);
    }
  }

  // Fallback: execCommand('copy') via textarea
  try {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand("copy");
    document.body.removeChild(textArea);
    return successful;
  } catch (err) {
    console.error("Clipboard copy failed entirely:", err);
    return false;
  }
}

/**
 * LinkedIn Share (Primary B2B channel for mining & engineering directors)
 */
export function shareToLinkedIn({ url, title, summary }) {
  const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
  window.open(shareUrl, "_blank", "noopener,noreferrer,width=650,height=600");
}

/**
 * WhatsApp Share (Essential for Southern Africa procurement and site engineering teams)
 */
export function shareToWhatsApp({ url, title, summary, client }) {
  const headline = title ? `*${title}*` : "*Orac Systems Zimbabwe | Engineering & Infrastructure*";
  const clientTag = client ? `\n🏢 Client / Contract: ${client}` : "";
  const summaryText = summary ? `\n\n${summary}` : "";
  const message = `⚙️ ${headline}${clientTag}${summaryText}\n\n🔗 Read more:\n${url}`;
  
  const shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  window.open(shareUrl, "_blank", "noopener,noreferrer");
}

/**
 * Twitter / X Share
 */
export function shareToTwitter({ url, title }) {
  const text = `${title} — Proven industrial & mining engineering delivery by Orac Systems Zimbabwe.`;
  const hashtags = "MiningZimbabwe,EngineeringExcellence,OracSystems,HeavyIndustry";
  const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}&hashtags=${hashtags}`;
  window.open(shareUrl, "_blank", "noopener,noreferrer,width=650,height=500");
}

/**
 * Facebook Share
 */
export function shareToFacebook({ url }) {
  const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  window.open(shareUrl, "_blank", "noopener,noreferrer,width=650,height=500");
}

/**
 * Procurement / Executive Forward via Email (Pre-fills corporate mailto)
 */
export function shareViaEmail({ title, summary, client, url }) {
  const subject = `Engineering Project Brief: ${title} [Orac Systems Handon Enterprises]`;
  const body = `Dear Colleague / Procurement Committee,\n\nPlease review the following industrial case study and engineering capability brief from Orac Systems (Handon Enterprises Pvt Ltd):\n\nProject: ${title}\nClient/Site: ${client || "Industrial Client"}\n\nSummary:\n${summary}\n\nFull details:\n${url}\n\nRegards,\nShared from the Orac Systems website`;
  
  const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = mailtoUrl;
}

/**
 * Native Mobile Share API
 */
export async function triggerNativeShare({ title, text, url }) {
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({
        title: title || "Orac Systems — Heavy Industrial Engineering",
        text: text || "Proven turnkey engineering and infrastructure projects.",
        url: url,
      });
      return true;
    } catch (err) {
      if (err.name !== "AbortError") {
        console.warn("Native share error:", err);
      }
      return false;
    }
  }
  return false;
}
