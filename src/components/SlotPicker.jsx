import { formatSlotDate } from "../utils/slots";

// Day chips, then time buttons for the chosen day. Taken times are shown but disabled.
export default function SlotPicker({ days, value, onChange }) {
  const usable = days.filter((d) => d.slots.some((s) => s.available));
  const day = usable.find((d) => d.date === value.date);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div>
        <strong style={{ fontSize: 14 }}>1. Choose a day</strong>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
          {usable.slice(0, 21).map((d) => (
            <button
              type="button"
              key={d.date}
              aria-pressed={value.date === d.date}
              className={value.date === d.date ? "btn" : "btn-outline"}
              style={{ padding: "8px 14px", fontSize: 13 }}
              onClick={() => onChange({ date: d.date, time: "" })}
            >
              {formatSlotDate(d.date)}
            </button>
          ))}
        </div>
      </div>

      {day && (
        <div>
          <strong style={{ fontSize: 14 }}>2. Choose a time on {formatSlotDate(day.date, true)}</strong>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            {day.slots.map((s) => (
              <button
                type="button"
                key={s.time}
                disabled={!s.available}
                aria-pressed={value.time === s.time}
                className={value.time === s.time ? "btn" : "btn-outline"}
                style={{ padding: "8px 14px", fontSize: 13, opacity: s.available ? 1 : 0.4, textDecoration: s.available ? "none" : "line-through" }}
                onClick={() => onChange({ date: day.date, time: s.time })}
              >
                {s.time}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
