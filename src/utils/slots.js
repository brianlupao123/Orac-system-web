// "2026-10-09" -> "Fri 9 Oct". Parsed as UTC so the visitor's own time zone can never shift the day.
export function formatSlotDate(date, long = false) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    weekday: long ? "long" : "short",
    day: "numeric",
    month: long ? "long" : "short",
    year: long ? "numeric" : undefined,
    timeZone: "UTC",
  });
}
