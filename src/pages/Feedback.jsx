import { useRef, useState } from "react";
import { submitPublicFeedback } from "../api";

const EMPTY = { rating_stars: 0, comments: "", website: "" };
const field = { width: "100%", boxSizing: "border-box", padding: "14px 16px", fontSize: 16, borderRadius: 12, border: "1px solid var(--color-border)" };

// Anonymous guest feedback, opened from the QR code. Only a rating and an optional comment are
// collected. Mobile first: one column, 16px inputs (no iOS zoom), 48px rating targets. One
// Idempotency-Key per form session is reused on every retry and replaced only after ORAC
// acknowledges, so a retry cannot save the feedback twice.
export default function Feedback() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ state: "idle" });
  const keyRef = useRef(globalThis.crypto?.randomUUID?.() || null);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    if (status.state === "sending") return;
    if (!form.rating_stars) {
      setStatus({ state: "error", message: "Please choose a rating from 1 to 5." });
      return;
    }
    setStatus({ state: "sending" });
    try {
      const res = await submitPublicFeedback({ ...form, idempotencyKey: keyRef.current });
      keyRef.current = globalThis.crypto?.randomUUID?.() || null;
      setForm(EMPTY);
      setStatus({ state: "done", reference: res.reference });
    } catch (err) {
      setStatus({ state: "error", message: err.message });
    }
  }

  if (status.state === "done") {
    return (
      <section className="section" style={{ padding: "48px 0" }}>
        <div className="container" style={{ maxWidth: 560 }}>
          <h1 style={{ fontSize: 28 }}>Thank you</h1>
          <p>Your feedback was received. Reference: <strong>{status.reference}</strong>.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="section" style={{ padding: "32px 0" }}>
      <div className="container" style={{ maxWidth: 560 }}>
        <h1 style={{ fontSize: 28, margin: "0 0 8px" }}>Tell us how we did</h1>
        <p style={{ margin: "0 0 24px" }}>This is anonymous. Please do not include your name or contact details.</p>
        <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 600, marginBottom: 8 }}>Your rating *</legend>
            <div style={{ display: "flex", gap: 8 }} role="radiogroup" aria-label="Rating from 1 to 5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={form.rating_stars === n}
                  aria-label={`${n} out of 5`} onClick={() => setForm({ ...form, rating_stars: n })}
                  style={{ minWidth: 48, minHeight: 48, fontSize: 20, borderRadius: 12, cursor: "pointer",
                    border: "1px solid var(--color-border)", fontWeight: form.rating_stars === n ? 700 : 400 }}>
                  {n}
                </button>
              ))}
            </div>
          </fieldset>
          <label>Comments (optional)
            <textarea name="comments" rows={5} maxLength={1000} value={form.comments} onChange={set} style={field} />
          </label>
          <input name="website" value={form.website} onChange={set} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
          {status.state === "error" && <p className="alert" role="alert">{status.message}</p>}
          <button type="submit" className="btn btn-glow" disabled={status.state === "sending"} style={{ minHeight: 52, fontSize: 16, borderRadius: 100, fontWeight: 700 }}>
            {status.state === "sending" ? "Sending..." : "Send feedback"}
          </button>
        </form>
      </div>
    </section>
  );
}
