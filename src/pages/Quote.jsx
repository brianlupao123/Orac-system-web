import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { useQuote } from "../context/QuoteContext";
import { submitEnquiry } from "../api";
import { generateQuotePdf } from "../utils/generateQuotePdf";
import { FileDown, Printer, CheckCircle } from "lucide-react";

const EMPTY = { name: "", company: "", email: "", phone: "", siteLocation: "", serviceCategory: "", message: "", website: "" };

const CATEGORIES = [
  "SMPP / Structural Fabrication",
  "Conveyor Systems & TRU-TRAC",
  "Precision Machining",
  "Wear Lining (Ceramic / Rubber)",
  "Shaft Alignment & Fan Balancing",
  "Sandblasting & Corrosion Protection",
  "Plant Maintenance / Manpower",
  "Orac Pavers & Precast Products",
  "Ready-Mix Concrete / Batching",
  "Steel Fixing & Reinforcement",
  "Civil Works & Earthworks",
  "Hwesa Homes / Modular Housing",
  "Heavy Haulage & Transport",
  "Mobile Crane Hire & Rigging",
  "Yellow Equipment Hire",
  "Other / Multiple Services",
];

export default function Quote() {
  const [params] = useSearchParams();
  const { items, remove, clear } = useQuote();
  const [urgent, setUrgent] = useState(params.get("urgent") === "1");
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ state: "idle" }); // idle | sending | done | error

  // Keep the toggle in sync if the user follows the emergency banner while already on this page.
  useEffect(() => {
    if (params.get("urgent") === "1") setUrgent(true);
  }, [params]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setStatus({ state: "sending" });
    try {
      const res = await submitEnquiry({
        ...form,
        type: urgent ? "emergency" : "quote",
        items: items.map((i) => i.title),
      });
      const submittedForm = { ...form };
      clear();
      setForm(EMPTY);
      setStatus({ state: "done", id: res.id, savedForm: submittedForm });
    } catch (err) {
      setStatus({ state: "error", message: err.message });
    }
  }

  if (status.state === "done") {
    return (
      <>
        <PageBanner title="Request Received" />
        <section className="section">
          <div className="container" style={{ maxWidth: 680 }}>
            <div className="glass" style={{ padding: "40px 36px", borderRadius: 16, textAlign: "center" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(112, 163, 9, 0.15)", color: "#70a309", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <CheckCircle size={36} />
              </div>
              <h2 style={{ fontSize: 26, margin: "0 0 10px", fontWeight: 700 }}>Thank you. We have received your request.</h2>
              <p style={{ fontSize: 16, margin: "0 0 8px" }}>
                Official Reference: <strong style={{ color: "var(--color-primary)", fontSize: 18 }}>{status.id}</strong>
              </p>
              <p style={{ color: "var(--color-text-muted)", fontSize: 14, lineHeight: 1.6, maxWidth: 520, margin: "0 auto 24px" }}>
                Our Harare Technical Directorate has logged your scope. An engineering estimate will be generated within standard SLAs.
                {urgent && " For an active breakdown, rapid response teams are notified immediately."}
              </p>

              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => generateQuotePdf({ items, form: status.savedForm || form, urgent, referenceId: status.id })}
                  className="btn btn-glow"
                  style={{ padding: "12px 24px", fontSize: 13, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 8 }}
                >
                  <FileDown size={16} /> Download Official PDF RFQ
                </button>
                <Link to="/services" className="btn-outline" style={{ padding: "12px 24px", fontSize: 13, borderRadius: 100 }}>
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
        pageId="quote"
        title={urgent ? "Emergency Call-out" : "Request a Quote"} 
        image={PAGE_IMAGES.quote}
      />
      <section className="section" style={{ background: "var(--color-bg-alt)" }}>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 36, alignItems: "start" }}>
          <div className="glass" style={{ padding: "36px 30px", borderRadius: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
              <h2 style={{ fontSize: 24, margin: 0, fontWeight: 700 }}>Your Quote List</h2>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => generateQuotePdf({ items, form, urgent })}
                  title="Generate printable PDF of current selection"
                  style={{
                    background: "rgba(58, 134, 192, 0.1)",
                    color: "var(--color-primary)",
                    border: "1px solid rgba(58, 134, 192, 0.3)",
                    padding: "6px 14px",
                    borderRadius: 100,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    transition: "all 0.2s"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "rgba(58, 134, 192, 0.2)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "rgba(58, 134, 192, 0.1)"}
                >
                  <FileDown size={14} /> Download PDF RFQ
                </button>
              )}
            </div>
            {items.length === 0 ? (
              <p style={{ color: "var(--color-text-muted)", fontSize: 14, lineHeight: 1.6 }}>
                Nothing added yet. <Link to="/services" style={{ color: "var(--color-primary)", fontWeight: 700 }}>Browse our services</Link> to add specific capabilities or items, or simply describe what you need in the form.
              </p>
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {items.map((i) => (
                  <div key={i.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "var(--color-bg)", borderRadius: 8, border: "1px solid var(--color-border)" }}>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{i.title}</span>
                    <button type="button" onClick={() => remove(i.id)} style={{ background: "none", border: "none", color: "#b00020", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>
                      Remove ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass" style={{ padding: "36px 30px", borderRadius: 16 }}>
            <h3 style={{ fontSize: 22, margin: "0 0 20px", fontWeight: 700 }}>
              {urgent ? "Emergency Breakdown RFQ" : "Formal Quotation Request"}
            </h3>
            <form onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
              <label style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 700, fontSize: 13.5, color: urgent ? "#b00020" : "var(--color-text)", cursor: "pointer", padding: "8px 14px", borderRadius: 8, background: urgent ? "rgba(176,0,32,0.08)" : "transparent", border: urgent ? "1px solid #b00020" : "1px solid var(--color-border)" }}>
                <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} style={{ width: 16, height: 16 }} />
                <span>Mark as Active Breakdown / 24-7 Rapid Dispatch</span>
              </label>

              <input className="field" name="name" placeholder="Your Name *" value={form.name} onChange={set} required style={{ borderRadius: 100, padding: "12px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }} />
              <input className="field" name="company" placeholder="Company / Mine" value={form.company} onChange={set} style={{ borderRadius: 100, padding: "12px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }} />
              
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
                <input className="field" name="phone" placeholder={urgent ? "Phone Number *" : "Phone Number"} value={form.phone} onChange={set} required={urgent} style={{ borderRadius: 100, padding: "12px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }} />
                <input className="field" name="email" type="email" placeholder="Email" value={form.email} onChange={set} style={{ borderRadius: 100, padding: "12px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }} />
              </div>

              <input
                className="field"
                name="siteLocation"
                placeholder={urgent ? "Site Location (Mine / Plant) *" : "Site Location (Mine, Plant, Town)"}
                value={form.siteLocation}
                onChange={set}
                required={urgent}
                style={{ borderRadius: 100, padding: "12px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }}
              />
              <select className="field" name="serviceCategory" value={form.serviceCategory} onChange={set} style={{ borderRadius: 100, padding: "12px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }}>
                <option value="">Service Category (optional)</option>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <textarea
                className="field"
                name="message"
                rows={4}
                placeholder={urgent ? "What has failed? Equipment type, symptoms, operational impact..." : "Technical scope, dimensions, required quantities, Bill of Quantities..."}
                value={form.message}
                onChange={set}
                style={{ borderRadius: 16, padding: "14px 20px", border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)", resize: "vertical" }}
              />
              {/* Honeypot */}
              <input name="website" value={form.website} onChange={set} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />

              {status.state === "error" && <p className="alert" style={{ borderRadius: 8 }}>{status.message}</p>}

              <button type="submit" className="btn btn-glow" disabled={status.state === "sending"} style={{ padding: "14px 32px", fontSize: 14, borderRadius: 100, fontWeight: 700, width: "100%" }}>
                {status.state === "sending" ? "Submitting..." : urgent ? "Send Emergency Call-Out" : "Request Formal Quote"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
