import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import PublicGoogleSignIn from "../components/PublicGoogleSignIn";
import SlotPicker from "../components/SlotPicker";
import { fetchSlots, isBackendSyncEnabled, submitEnquiry } from "../api";
import { formatSlotDate } from "../utils/slots";
import { formatSurveyWhatsApp, whatsappLink } from "../utils/whatsapp";
import { company } from "../data/content";
import { Send, CheckCircle, Calendar } from "lucide-react";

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
  const retry = useRef(null);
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
      const fingerprint = JSON.stringify(payload);
      if (retry.current?.fingerprint !== fingerprint) {
        retry.current = { fingerprint, key: globalThis.crypto?.randomUUID?.() };
      }
      const res = await submitEnquiry({ ...payload, idempotencyKey: retry.current.key });
      retry.current = null;
      const slot = isBackendSyncEnabled() ? res.slot : res.deliveryStatus !== "recorded_in_cms" && useSlots ? pick : null;
      setStatus({ state: "done", id: res.id, deliveryStatus: res.deliveryStatus, slot, savedForm: { ...form } });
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
    const handleSurveyWhatsApp = () => {
      const msg = formatSurveyWhatsApp({
        ref: status.id,
        company: status.savedForm?.company,
        name: status.savedForm?.name,
        phone: status.savedForm?.phone,
        siteLocation: status.savedForm?.siteLocation,
        surveyType: status.savedForm?.surveyType,
        slotDate: status.slot?.date,
        slotTime: status.slot?.time,
        preferredDate: status.savedForm?.preferredDate,
        preferredTime: status.savedForm?.preferredTime,
        message: status.savedForm?.message,
      });
      window.open(whatsappLink(msg, company.whatsapp), "_blank");
    };

    return (
      <>
        <PageBanner title="Site Survey Requested" />
        <section className="section">
          <div className="container" style={{ maxWidth: 680 }}>
            <div className="glass" style={{ padding: "40px 36px", borderRadius: 16, textAlign: "center", borderTop: "5px solid #1F3B5B" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(1, 70, 139, 0.12)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <CheckCircle size={36} />
              </div>
              
              <h2 style={{ fontSize: 26, margin: "0 0 10px", fontWeight: 700, color: "#1F3B5B" }}>
                {status.deliveryStatus === "recorded_in_cms" ? "Survey request saved on this device" : "Site survey request received"}
              </h2>
              
              <p style={{ fontSize: 16, margin: "0 0 8px" }}>
                {status.deliveryStatus === "recorded_in_cms" ? "Local reference" : "Enquiry reference"}: <strong style={{ color: "var(--color-primary)", fontSize: 18 }}>{status.id}</strong>
              </p>
              
              {status.slot && (
                <div style={{ background: "rgba(58, 134, 192, 0.08)", padding: "12px 18px", borderRadius: 8, display: "inline-flex", alignItems: "center", gap: 8, margin: "10px 0 16px" }}>
                  <Calendar size={18} color="var(--color-primary)" />
                  <span style={{ fontSize: 14.5, fontWeight: 600 }}>
                    Requested window: {formatSlotDate(status.slot.date, true)}, {status.slot.time} ({slots.tz || "Harare Time, UTC+2"})
                  </span>
                </div>
              )}
              
              <p style={{ color: "var(--color-text-muted)", fontSize: 14.5, lineHeight: 1.6, maxWidth: 540, margin: "0 auto 24px" }}>
                {status.deliveryStatus === "recorded_in_cms"
                  ? "This copy is saved in your browser and has not reached Orac Systems. Please send the request using WhatsApp below. No survey time has been held."
                  : "Orac Systems received your request. The team will review your site and scope, then confirm any survey time and crew availability."}
              </p>
              <p style={{ color: "var(--color-text-muted)", fontSize: 13.5, lineHeight: 1.6, maxWidth: 540, margin: "0 auto 24px" }}>
                This acknowledgement records a survey enquiry only. It is not a quotation, work confirmation, or contract.
              </p>
              
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={handleSurveyWhatsApp}
                  style={{
                    padding: "12px 24px",
                    fontSize: 13.5,
                    borderRadius: 100,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    fontWeight: 700,
                    background: "#25D366",
                    color: "white",
                    border: "none",
                    cursor: "pointer",
                    boxShadow: "0 2px 8px rgba(37, 211, 102, 0.25)"
                  }}
                >
                  <Send size={15} /> Transmit via WhatsApp to Scheduling Desk
                </button>
                <Link to="/services" className="btn-outline" style={{ padding: "12px 24px", fontSize: 13.5, borderRadius: 100, fontWeight: 600 }}>
                  Back to Services
                </Link>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageBanner
        title="Request a Site Survey"
        subtitle="On-site mechanical audits, Fixturlaser shaft alignment, and conveyor inspections"
        image={PAGE_IMAGES.survey}
      />
      <section className="section" style={{ background: "var(--color-bg-alt)" }}>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 48 }}>
          <div className="glass" style={{ padding: "40px 32px", borderRadius: 16, alignSelf: "start" }}>
            <h2 style={{ fontSize: 28, margin: "0 0 16px", fontWeight: 700 }}>Planned work, not breakdowns</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: 15, lineHeight: 1.6, marginBottom: 20 }}>
              {useSlots
                ? "Pick an available time to request. The team confirms the booking separately."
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
              <PublicGoogleSignIn setForm={setForm} />
              <label htmlFor="survey-name" className="enquiry-field-label">Your name <span>(required)</span>
                <input id="survey-name" className="field enquiry-field-control" name="name" autoComplete="name" value={form.name} onChange={set} required />
              </label>
              <label htmlFor="survey-company" className="enquiry-field-label">Company / organization <span>(required)</span>
                <input id="survey-company" className="field enquiry-field-control" name="company" autoComplete="organization" value={form.company} onChange={set} required />
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                <label htmlFor="survey-phone" className="enquiry-field-label">Phone number <span>(optional)</span>
                  <input id="survey-phone" className="field enquiry-field-control" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set} />
                </label>
                <label htmlFor="survey-email" className="enquiry-field-label">Work email <span>(required)</span>
                  <input id="survey-email" className="field enquiry-field-control" name="email" type="email" autoComplete="email" value={form.email} onChange={set} required />
                </label>
              </div>
              <label htmlFor="survey-site-location" className="enquiry-field-label">Site location <span>(required)</span>
                <input id="survey-site-location" className="field enquiry-field-control" name="siteLocation" value={form.siteLocation} onChange={set} required placeholder="Mine, plant or town" />
              </label>
              <label htmlFor="survey-type" className="enquiry-field-label">Type of survey <span>(required)</span>
                <select id="survey-type" className="field enquiry-field-control" name="surveyType" value={form.surveyType} onChange={set} required>
                  <option value="">Select a survey type</option>
                  {SURVEY_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>

              {slots.state === "loading" && <p style={{ color: "var(--color-text-muted)", margin: 0, fontSize: 14 }}>Checking available times...</p>}

              {useSlots ? (
                <>
                  <SlotPicker days={slots.days} value={pick} onChange={setPick} />
                  <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: 0 }}>All times are {slots.tz || "Zimbabwe time"}.</p>
                </>
              ) : (
                slots.state !== "loading" && (
                  <>
                    {slots.state === "ready" && slots.enabled && !isBackendSyncEnabled() && (
                      <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: 0 }}>No online times are free right now. Suggest one below and we will confirm it.</p>
                    )}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                      <label htmlFor="survey-preferred-date" className="enquiry-field-label">Preferred date <span>(optional)</span>
                        <input id="survey-preferred-date" className="field enquiry-field-control" name="preferredDate" type="date" min={today} value={form.preferredDate} onChange={set} />
                      </label>
                      <label htmlFor="survey-preferred-time" className="enquiry-field-label">Preferred time <span>(optional)</span>
                        <select id="survey-preferred-time" className="field enquiry-field-control" name="preferredTime" value={form.preferredTime} onChange={set}>
                          {TIMES.map((t) => <option key={t}>{t}</option>)}
                        </select>
                      </label>
                    </div>
                  </>
                )
              )}

              <label htmlFor="survey-message" className="enquiry-field-label">Survey details <span>(optional)</span>
                <textarea id="survey-message" className="field enquiry-field-control enquiry-field-message" name="message" rows={4} placeholder="Access rules, equipment, safety induction" value={form.message} onChange={set} />
              </label>
              <input name="website" value={form.website} onChange={set} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
              <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: 0 }}>Your company and email help our team respond. A survey time is confirmed separately.</p>
              {status.state === "error" && <p className="alert" style={{ borderRadius: 8 }}>{status.message}</p>}
              <button type="submit" className="btn btn-glow" disabled={status.state === "sending" || slots.state === "loading"} style={{ padding: "16px 36px", fontSize: 15, borderRadius: 100, fontWeight: 700, width: "100%" }}>
                {status.state === "sending" ? "Sending..." : useSlots ? "Request this time" : "Request survey"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
