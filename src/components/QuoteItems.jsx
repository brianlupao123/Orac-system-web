import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuote } from "../context/QuoteContext";
import { ITEM_LIMITS, UNITS } from "../utils/requestedItems";

const OTHER = "__other__";

function UnitChoice({ item, onChange }) {
  const [typing, setTyping] = useState(false);
  const other = typing || Boolean(item.unit && !UNITS.includes(item.unit));
  return (
    <>
      <select className="field quote-item-unit" aria-label={`Unit for ${item.title}`} value={other ? OTHER : item.unit || ""} onChange={(e) => {
        setTyping(e.target.value === OTHER);
        onChange(e.target.value === OTHER ? "" : e.target.value);
      }}>
        <option value="">Unit</option>
        {UNITS.map((unit) => <option key={unit}>{unit}</option>)}
        <option value={OTHER}>Other (type it)</option>
      </select>
      {other && <input className="field quote-item-unit" aria-label={`Type the unit for ${item.title}`} placeholder="Type the unit" maxLength={ITEM_LIMITS.unit} value={item.unit || ""} onChange={(e) => { setTyping(true); onChange(e.target.value); }} />}
    </>
  );
}

// The visitor's list: chosen services, plus anything they type because it is not on the site.
export default function QuoteItems() {
  const { items, update, remove, addTyped } = useQuote();
  const [typed, setTyped] = useState("");
  const full = items.length >= ITEM_LIMITS.count;

  function addItem() {
    if (!typed.trim() || full) return;
    addTyped(typed.trim());
    setTyped("");
  }

  return (
    <div className="quote-items">
      {items.length === 0 && (
        <p className="quote-items-help">
          Nothing added yet. <Link to="/services">Browse our services</Link>, or type each item you need below.
        </p>
      )}
      {items.map((item) => (
        <div key={item.id} className="quote-item">
          <div className="quote-item-name">
            <span>{item.title}</span>
            <button type="button" onClick={() => remove(item.id)} aria-label={`Remove ${item.title}`}>Remove</button>
          </div>
          <div className="quote-item-amount">
            <input className="field quote-item-quantity" type="number" min="0" step="any" inputMode="decimal" placeholder="How many" aria-label={`How many: ${item.title}`} value={item.quantity || ""} onChange={(e) => update(item.id, { quantity: e.target.value })} />
            <UnitChoice item={item} onChange={(unit) => update(item.id, { unit })} />
          </div>
        </div>
      ))}
      <label htmlFor="quote-other-item" className="enquiry-field-label">Not on our site? Add it here
        <input id="quote-other-item" className="field enquiry-field-control" value={typed} maxLength={ITEM_LIMITS.description} disabled={full} placeholder="e.g. Conveyor idler 127 mm"
          onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addItem(); } }} />
      </label>
      <button type="button" className="btn-outline quote-item-add" onClick={addItem} disabled={!typed.trim() || full}>Add item</button>
      {full && <p className="quote-items-help" role="status">You can list up to {ITEM_LIMITS.count} items. Describe the rest in the form.</p>}
    </div>
  );
}
