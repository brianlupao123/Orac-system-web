import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import SlotPicker from "../components/SlotPicker";
import { fetchSlots, submitEnquiry } from "../api";
import { formatSlotDate } from "../utils/slots";

const SURVEY_TYPES = [
  "Conveyor belt audit",
  "Plant / site survey",
  "Wear lining inspection",
  "Shaft alignment assessment",
  "Construction site survey",
  "Paving / precast site measure",
  "Crane & rigging assessment",
  "Transport / equipment hire enquiry",
  "Other",
];
const TIMES = ["Any time", "Morning", "Afternoon"];
const EMPTY = { name: "", company: "", phone: "", email: "", siteLocation: "", surveyType: "", preferredDate: "", preferredTime: "Any time", message: "", website: "" };

// Two modes, chosen by what staff have set up in /admin:
//  - Online slots ON and free times exist: the visitor picks a real slot, which is held at once and confirmed by staff.
//  - Otherwise: the visitor suggests a date and the team confirms it by hand.
export default function Survey() {
  const [form, setForm] = useState(EMPTY);
  const [pick, setPick] = useState({ date: "", time: "" });
  const [slots, setSlots] = useState({ state: "loading", days: [] });
  const [status, setStatus] = useState({ state: "idle" });
  const today = new Date().toISOString().slice(0, 10);

  const loadSlots = useCallback(async () => {
    try {
      const data = await fetchSlots(21);
      setSlots({ state: "ready", enabled: data.enabled, days: data.days || [], tz: data.timezone });
    } catch {
      setSlots({ state: "error", days: [] }); // fall back to the request-a-time form
    }
  }, []);
  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const usable = slots.days.filter((d) => d.slots.some((s) => s.available));
  const useSlots = slots.state === "ready" && slots.enabled && usable.length > 0;
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    if (useSlots && !(pick.date && pick.time)) {
      setStatus({ state: "error", message: "Please choose a day and a time." });
      return;
    }
    setStatus({ state: "sending" });
    try {
      const payload = useSlots
        ? { ...form, type: "survey", preferredDate: "", preferredTime: "", slotDate: pick.date, slotTime: pick.time }
        : { ...form, type: "survey" };
      const res = await submitEnquiry(payload);
      setStatus({ state: "done", id: res.id, slot: useSlots ? pick : null });
      setForm(EMPTY);
      setPick({ date: "", time: "" });
    } catch (err) {
      if (err.slotTaken) {
        setPick({ date: "", time: "" });
        loadSlots(); // show the fresh list of free times
      }
      setStatus({ state: "error", message: err.message });
    }
  }

  if (status.state === "done") {
    return (
      <>
        <PageBanner title="Survey Requested" />
        <section className="section">
          <div className="container" style={{ maxWidth: 640 }}>
            <h2>Thank you. We have your request.</h2>
            <p>
              Reference: <strong>{status.id}</strong>
            </p>
            {status.slot && (
              <p>
                Requested time: <strong>{formatSlotDate(status.slot.date, true)}, {status.slot.time}</strong> ({slots.tz || "Zimbabwe time"})
              </p>
            )}
            <p style={{ color: "var(--color-text-muted)" }}>
              {status.slot
                ? "That time is being held for you. The team will confirm it, and you will be told if anything changes."
                : "We will contact you to confirm a date. Your preferred time is a request, not a confirmed booking."}
            </p>
            <Link to="/services" className="btn">
              Back to services
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageBanner pageId="survey" title="Request a Site Survey" />
      <section className="section" style={{ background: "var(--color-bg-alt)" }}>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 48 }}>
          <div className="glass" style={{ padding: "40px 32px", borderRadius: 16, alignSelf: "start" }}>
            <h2 style={{ fontSize: 28, margin: "0 0 16px", fontWeight: 700 }}>Planned work, not breakdowns</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: 15, lineHeight: 1.6, marginBottom: 20 }}>
              {useSlots
                ? "Pick a free time and it is held for you straight away. The team then confirms it."
                : "Use this form for surveys and audits you can schedule. Suggest a date and we will confirm it."}
            </p>
            <p style={{ color: "var(--color-text-muted)", fontSize: 15, lineHeight: 1.6, margin: 0 }}>
              Equipment down right now?{" "}
              <Link to="/quote?urgent=1" style={{ color: "var(--color-primary)", fontWeight: 700 }}>
                Send an emergency call-out instead
              </Link>
              .
            </p>
          </div>

          <div className="glass" style={{ padding: "40px 32px", borderRadius: 16 }}>
            <h3 style={{ fontSize: 22, margin: "0 0 24px", fontWeight: 700 }}>Survey Details</h3>
            <form onSubmit={onSubmit} style={{ display: "grid", gap: 16 }}>
              <input className="field" name="name" placeholder="Your name *" value={form.name} onChange={set} required style={{ borderRadius: 100, padding: "14px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }} />
              <input className="field" name="company" placeholder="Company" value={form.company} onChange={set} style={{ borderRadius: 100, padding: "14px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }} />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                <input className="field" name="phone" placeholder="Phone number" value={form.phone} onChange={set} style={{ borderRadius: 100, padding: "14px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }} />
                <input className="field" name="email" type="email" placeholder="Email" value={form.email} onChange={set} style={{ borderRadius: 100, padding: "14px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }} />
              </div>
              <input className="field" name="siteLocation" placeholder="Site location (mine, plant, town) *" value={form.siteLocation} onChange={set} required style={{ borderRadius: 100, padding: "14px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }} />
              <select className="field" name="surveyType" value={form.surveyType} onChange={set} required style={{ borderRadius: 100, padding: "14px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }}>
                <option value="">Type of survey *</option>
                {SURVEY_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>

              {slots.state === "loading" && <p style={{ color: "var(--color-text-muted)", margin: 0, fontSize: 14 }}>Checking available times...</p>}

              {useSlots ? (
                <>
                  <SlotPicker days={slots.days} value={pick} onChange={setPick} />
                  <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: 0 }}>All times are {slots.tz || "Zimbabwe time"}.</p>
                </>
              ) : (
                slots.state !== "loading" && (
                  <>
                    {slots.state === "ready" && slots.enabled && (
                      <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: 0 }}>No online times are free right now. Suggest one below and we will confirm it.</p>
                    )}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                      <input className="field" name="preferredDate" type="date" min={today} value={form.preferredDate} onChange={set} aria-label="Preferred date" style={{ borderRadius: 100, padding: "14px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }} />
                      <select className="field" name="preferredTime" value={form.preferredTime} onChange={set} aria-label="Preferred time" style={{ borderRadius: 100, padding: "14px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }}>
                        {TIMES.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                  </>
                )
              )}

              <textarea className="field" name="message" rows={4} placeholder="Anything we should know: access rules, equipment, safety induction" value={form.message} onChange={set} style={{ borderRadius: 16, padding: "16px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)", resize: "vertical" }} />
              <input name="website" value={form.website} onChange={set} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
              <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: 0 }}>Please give a phone number or an email so we can confirm.</p>
              {status.state === "error" && <p className="alert" style={{ borderRadius: 8 }}>{status.message}</p>}
              <button type="submit" className="btn btn-glow" disabled={status.state === "sending" || slots.state === "loading"} style={{ padding: "16px 36px", fontSize: 15, borderRadius: 100, fontWeight: 700, width: "100%" }}>
                {status.state === "sending" ? "Sending..." : useSlots ? "Book this time" : "Request survey"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
