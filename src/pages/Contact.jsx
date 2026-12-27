import { useRef, useState } from "react";
import PageBanner from "../components/PageBanner";
import PublicGoogleSignIn from "../components/PublicGoogleSignIn";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { company } from "../data/content";
import { submitEnquiry } from "../api";
import { nextRetryKey } from "../utils/enquiryRetryKey";
import { whatsappLink } from "../utils/whatsapp";
import { SOCIAL_LINKS } from "../data/social";
import { Smartphone, Phone, Mail, MapPin, AlertTriangle, CheckCircle, Send } from "lucide-react";

const EMPTY = { name: "", company: "", email: "", phone: "", message: "", website: "" };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ state: "idle" });
  // Same details -> same Idempotency-Key, so a retry after a lost reply cannot save the enquiry twice.
  const retry = useRef(null);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();

    // UX IMPROVEMENT ONLY: Client-side honeypot bot trap.
    // NOTE: This provides ZERO server-side protection. Automated bots calling POST /api/leads directly bypass this.
    if (form.website) {
      setForm((current) => ({ ...current, website: "" }));
      setStatus({ state: "error", message: "We couldn't submit this message. Please try again." });
      return;
    }

    setStatus({ state: "sending" });
    try {
      // Map Contact fields directly to backend schema without fabricating placeholder values
      const enquiry = {
        contact_name: form.name.trim(),
        company_name: form.company.trim(),
        email: form.email.trim(),
        phone: form.phone?.trim() || "",
        service_need: form.message.trim(),
        mine_site: "",
        urgency: "standard",
        type: "contact",
      };
      retry.current = nextRetryKey(retry.current, enquiry);
      const res = await submitEnquiry({ ...enquiry, idempotencyKey: retry.current.key });
      retry.current = null;
      setStatus({ state: "done", id: res.id, deliveryStatus: res.deliveryStatus, savedForm: { ...form } });
      setForm(EMPTY);
    } catch (err) {
      if (err.code === "IDEMPOTENCY_KEY_CONFLICT") retry.current = null;
      setStatus({ state: "error", message: err.message });
    }
  }

  const savedLocally = status.deliveryStatus === "recorded_in_cms";

  return (
    <>
      <PageBanner 
        title="Contact Us" 
        subtitle="Head Office, Regional Branches & Site Support Contacts"
        image={PAGE_IMAGES.contact}
      />

      <section className="section" style={{ padding: "80px 0", background: "var(--color-bg-alt)" }}>
        <div className="container">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 60, alignItems: "start" }}>
            
            {/* ── LEFT COLUMN: INFO ───────────────────────────────── */}
            <div className="glass" style={{ padding: "40px 32px", borderRadius: 16 }}>
              <h2 style={{ fontSize: 32, margin: "0 0 24px", color: "var(--color-primary)", fontFamily: "var(--font-heading)", fontWeight: 700 }}>
                Get In Touch
              </h2>
              
              <ul style={{ listStyle: "none", padding: 0, margin: "0 0 36px", display: "flex", flexDirection: "column", gap: 20 }}>
                <li style={{ display: "flex", gap: 16, alignItems: "center", fontSize: 15, color: "var(--color-text)" }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(1, 70, 139, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "var(--color-primary)" }}>
                    <Smartphone size={20} />
                  </div>
                  <span><a href="tel:+263777851134">+263 777 851 134</a> / <a href="tel:+263789020622">+263 789 020 622</a></span>
                </li>
                <li style={{ display: "flex", gap: 16, alignItems: "center", fontSize: 15, color: "var(--color-text)" }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(1, 70, 139, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "var(--color-primary)" }}>
                    <Phone size={20} />
                  </div>
                  <a href="tel:+263242310086">{company.headOffice.tel}</a>
                </li>
                <li style={{ display: "flex", gap: 16, alignItems: "center", fontSize: 15, color: "var(--color-text)" }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(1, 70, 139, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "var(--color-primary)" }}>
                    <Mail size={20} />
                  </div>
                  <a href="mailto:sales@oracsystems.co.zw">sales@oracsystems.co.zw</a>
                </li>
                <li style={{ display: "flex", gap: 16, alignItems: "flex-start", fontSize: 15, color: "var(--color-text)", lineHeight: 1.5 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(1, 70, 139, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "var(--color-primary)", marginTop: 2 }}>
                    <MapPin size={20} />
                  </div>
                  <span>Unit No 32E Kenmark Crescent, Bluffhill Industrial Park, Harare</span>
                </li>
              </ul>

              <div style={{ display: "flex", gap: 12 }}>
                {SOCIAL_LINKS.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                    style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 48, height: 48, background: s.bg, color: "white", textDecoration: "none", fontSize: 20, borderRadius: "50%", transition: "opacity 0.3s, transform 0.3s", boxShadow: "0 4px 10px rgba(0,0,0,0.1)" }}
                    onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-4px)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* ── RIGHT COLUMN: FORM ───────────────────────────────── */}
            <div className="glass" style={{ padding: "40px 32px", borderRadius: 16 }}>
              <h3 style={{ fontSize: 24, margin: "0 0 24px", color: "var(--color-text)", fontWeight: 700 }}>Send a Message</h3>
              <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <PublicGoogleSignIn setForm={setForm} />
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <label htmlFor="contact-name" style={{ fontSize: 14, color: "var(--color-text-muted)", fontWeight: 600 }}>Your Name *</label>
                    <input id="contact-name" className="field" name="name" autoComplete="name" placeholder="Your Name" value={form.name} onChange={set} required style={{ borderRadius: 100, border: "1px solid var(--color-border)", padding: "14px 20px", background: "rgba(255,255,255,0.7)" }} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <label htmlFor="contact-company" style={{ fontSize: 14, color: "var(--color-text-muted)", fontWeight: 600 }}>Company / Organization *</label>
                    <input id="contact-company" className="field" name="company" autoComplete="organization" placeholder="Company Name" value={form.company} onChange={set} required style={{ borderRadius: 100, border: "1px solid var(--color-border)", padding: "14px 20px", background: "rgba(255,255,255,0.7)" }} />
                  </div>
                </div>
                
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <label htmlFor="contact-email" style={{ fontSize: 14, color: "var(--color-text-muted)", fontWeight: 600 }}>Email *</label>
                    <input id="contact-email" className="field" name="email" type="email" autoComplete="email" placeholder="Your Email" value={form.email} onChange={set} required style={{ borderRadius: 100, border: "1px solid var(--color-border)", padding: "14px 20px", background: "rgba(255,255,255,0.7)" }} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <label htmlFor="contact-phone" style={{ fontSize: 14, color: "var(--color-text-muted)", fontWeight: 600 }}>Phone</label>
                    <input id="contact-phone" className="field" name="phone" type="tel" autoComplete="tel" placeholder="Your Phone" value={form.phone} onChange={set} style={{ borderRadius: 100, border: "1px solid var(--color-border)", padding: "14px 20px", background: "rgba(255,255,255,0.7)" }} />
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label htmlFor="contact-message" style={{ fontSize: 14, color: "var(--color-text-muted)", fontWeight: 600 }}>Message *</label>
                  <textarea id="contact-message" className="field" name="message" placeholder="How can we help?" rows={5} value={form.message} onChange={set} required style={{ borderRadius: 16, border: "1px solid var(--color-border)", padding: "16px 20px", resize: "vertical", background: "rgba(255,255,255,0.7)" }} />
                </div>

                <input name="website" value={form.website} onChange={set} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />

                {status.state === "error" && <p className="alert" role="alert" style={{ borderRadius: 8 }}>{status.message}</p>}
                {status.state === "done" && (
                  <div role="status" aria-live="polite" style={{ background: savedLocally ? "rgba(255, 193, 7, 0.12)" : "rgba(1, 70, 139, 0.08)", border: `1px solid ${savedLocally ? "rgba(168, 91, 0, 0.35)" : "rgba(1, 70, 139, 0.2)"}`, padding: "20px 24px", borderRadius: 12, display: "grid", gap: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, color: savedLocally ? "#805300" : "var(--color-primary)", fontWeight: 700, fontSize: 16 }}>
                      {savedLocally ? <AlertTriangle size={20} color="#a85b00" /> : <CheckCircle size={20} color="#70a309" />} {savedLocally ? "Not sent to Orac Systems" : "Enquiry received"}
                    </div>
                    <p style={{ margin: 0, fontSize: 14.5, color: "var(--color-text)", lineHeight: 1.55 }}>
                      {savedLocally ? "Local reference" : "Enquiry reference"}: <strong style={{ color: "var(--color-primary)", fontSize: 16 }}>{status.id}</strong>. {savedLocally ? "This enquiry is stored only in this browser. Orac Systems cannot see it, and it will not be sent automatically. Use WhatsApp below and press Send, or retry when the website connection is available." : "Orac Systems received your message. A representative can review it and contact you."} This acknowledgement is not a quotation, work confirmation, or contract.
                    </p>
                    <div style={{ marginTop: 4, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                      <a
                        href={whatsappLink(`Hello Orac Systems Engineering, technical enquiry ref: ${status.id}. Company: ${status.savedForm?.company || "Direct Client"}, Name: ${status.savedForm?.name || "Client"}. Message: ${status.savedForm?.message || ""}`, company.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          background: "#25D366",
                          color: "white",
                          padding: "9px 18px",
                          borderRadius: 100,
                          fontSize: 13,
                          fontWeight: 700,
                          textDecoration: "none",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          boxShadow: "0 2px 8px rgba(37, 211, 102, 0.25)"
                        }}
                      >
                        <Send size={14} /> Open WhatsApp to send
                      </a>
                    </div>
                  </div>
                )}
                
                <div style={{ marginTop: 8 }}>
                  <button type="submit" className="btn btn-glow" disabled={status.state === "sending"} style={{ padding: "16px 36px", fontSize: 15, borderRadius: 100, width: "100%", fontWeight: 700 }}>
                    {status.state === "sending" ? "Sending Message..." : "Submit Message"}
                  </button>
                </div>
              </form>
            </div>
            
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-intro">
            <h2>Offices &amp; Branches</h2>
          </div>
          <div className="branch-grid">
            {company.branches.map((b) => (
              <article key={b.city} className="branch-card">
                <h3>{b.city}</h3>
                <p>{b.type}</p>
                <p>{b.location}</p>
                {b.phone.split(" / ").map((phone) => (
                  <a key={phone} href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a>
                ))}
                <a href={`mailto:${b.email}`}>{b.email}</a>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
