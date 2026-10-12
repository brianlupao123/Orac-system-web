import { useState } from "react";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { company } from "../data/content";
import { submitEnquiry } from "../api";
import { SOCIAL_LINKS } from "../data/social";
import { Smartphone, Phone, Mail, MapPin } from "lucide-react";

const EMPTY = { name: "", email: "", phone: "", message: "", website: "" };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ state: "idle" });
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setStatus({ state: "sending" });
    try {
      const res = await submitEnquiry({ ...form, type: "contact" });
      setForm(EMPTY);
      setStatus({ state: "done", id: res.id });
    } catch (err) {
      setStatus({ state: "error", message: err.message });
    }
  }

  return (
    <>
      <PageBanner 
        pageId="contact"
        title="Contact Us" 
        subtitle="Head Office, Regional Branches & Site Support Contacts"
        image={PAGE_IMAGES.contact}
      />

      <section className="section" style={{ padding: "80px 0", background: "var(--color-bg-alt)" }}>
        <div className="container">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 60, alignItems: "start" }}>
            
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
                  <span>+263 777 851 134 / +263 789 020 622</span>
                </li>
                <li style={{ display: "flex", gap: 16, alignItems: "center", fontSize: 15, color: "var(--color-text)" }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(1, 70, 139, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "var(--color-primary)" }}>
                    <Phone size={20} />
                  </div>
                  <span>+263 242 310 086 / 88</span>
                </li>
                <li style={{ display: "flex", gap: 16, alignItems: "center", fontSize: 15, color: "var(--color-text)" }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(1, 70, 139, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: "var(--color-primary)" }}>
                    <Mail size={20} />
                  </div>
                  <span>sales@oracsystems.co.zw</span>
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
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 14, color: "var(--color-text-muted)", fontWeight: 600 }}>Name</label>
                  <input className="field" name="name" placeholder="Your Name" value={form.name} onChange={set} required style={{ borderRadius: 100, border: "1px solid var(--color-border)", padding: "14px 20px", background: "rgba(255,255,255,0.7)" }} />
                </div>
                
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <label style={{ fontSize: 14, color: "var(--color-text-muted)", fontWeight: 600 }}>Email</label>
                    <input className="field" name="email" type="email" placeholder="Your Email" value={form.email} onChange={set} required style={{ borderRadius: 100, border: "1px solid var(--color-border)", padding: "14px 20px", background: "rgba(255,255,255,0.7)" }} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <label style={{ fontSize: 14, color: "var(--color-text-muted)", fontWeight: 600 }}>Phone</label>
                    <input className="field" name="phone" placeholder="Your Phone" value={form.phone} onChange={set} style={{ borderRadius: 100, border: "1px solid var(--color-border)", padding: "14px 20px", background: "rgba(255,255,255,0.7)" }} />
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 14, color: "var(--color-text-muted)", fontWeight: 600 }}>Message</label>
                  <textarea className="field" name="message" placeholder="How can we help?" rows={5} value={form.message} onChange={set} required style={{ borderRadius: 16, border: "1px solid var(--color-border)", padding: "16px 20px", resize: "vertical", background: "rgba(255,255,255,0.7)" }} />
                </div>

                <input name="website" value={form.website} onChange={set} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />

                {status.state === "error" && <p className="alert" style={{ borderRadius: 8 }}>{status.message}</p>}
                {status.state === "done" && (
                  <p style={{ color: "var(--color-secondary)", fontWeight: 600, fontSize: 15, background: "rgba(58,134,192,0.1)", padding: "16px", borderRadius: 8 }}>
                    ✅ Message sent successfully. Reference: <strong>{status.id}</strong>
                  </p>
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
    </>
  );
}
