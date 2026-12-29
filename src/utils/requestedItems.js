// The items a visitor wants priced. ORAC's client portal sends the same shape, and each item becomes one line of the
// Sales draft quotation. A visitor never sends a price.
export const UNITS = ["each", "hours", "days", "metres", "m²", "m³", "kg", "tonnes", "set", "lot", "litres", "km", "trips", "shifts", "weeks", "months", "bags", "rolls", "pairs"];
export const ITEM_LIMITS = { count: 40, description: 200, unit: 20 };

const quantityOf = (item) => (Number(item.quantity) > 0 ? Number(item.quantity) : null);

export function toRequestedItems(items) {
  return items.slice(0, ITEM_LIMITS.count).map((item) => {
    const quantity = quantityOf(item);
    const unit = String(item.unit || "").trim().slice(0, ITEM_LIMITS.unit);
    return {
      description: String(item.title || "").trim().slice(0, ITEM_LIMITS.description),
      ...(quantity ? { quantity } : {}),
      ...(unit ? { unit } : {}),
    };
  }).filter((item) => item.description);
}

// "12 each: Conveyor idler", for the enquiry text, the receipt and WhatsApp.
export function itemText(item) {
  const quantity = quantityOf(item);
  const amount = quantity ? [quantity, String(item.unit || "").trim()].filter(Boolean).join(" ") : "";
  return amount ? `${amount}: ${item.title}` : item.title;
}
