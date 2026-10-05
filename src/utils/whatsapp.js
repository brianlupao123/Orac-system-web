import { company } from "../data/content";

// Plain click-to-chat link. No dependency needed.
export function whatsappLink(text) {
  return `https://wa.me/${company.whatsapp}?text=${encodeURIComponent(text)}`;
}
