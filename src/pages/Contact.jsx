import { useState } from "react";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { company } from "../data/content";
import { submitEnquiry } from "../api";
import { SOCIAL_LINKS } from "../data/social";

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
        title="Contact Us" 
        subtitle="Head Office, Regional Branches & Site Support Contacts"
        image={PAGE_IMAGES.contact}
      />

      <section className="section" style={{ padding: "60px 0" }}>
        <div className="container">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 60 }}>
            
            {/* ── LEFT COLUMN: INFO ───────────────────────────────── */}
            <div>
              <h2 style={{ fontSize: 32, margin: "0 0 24px", color: "var(--color-primary)", fontFamily: "var(--font-heading)", fontWeight: 700 }}>
                Get In Touch
              </h2>
              
              <ul style={{ listStyle: "none", padding: 0, margin: "0 0 32px", display: "flex", flexDirection: "column", gap: 16 }}>
                <li style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 15, color: "var(--color-text)" }}>
                  <span style={{ color: "var(--color-primary)", fontSize: 18 }}>📱</span>
                  <span>263777851 134 | +263789020622</span>
                </li>
                <li style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 15, color: "var(--color-text)" }}>
                  <span style={{ color: "var(--color-primary)", fontSize: 18 }}>📞</span>
                  <span>+263242310086/88 | +2638644087595</span>
                </li>
                <li style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 15, color: "var(--color-text)" }}>
                  <span style={{ color: "var(--color-primary)", fontSize: 18 }}>✉️</span>
                  <span>sales@oracsystems.co.zw</span>
                </li>
                <li style={{ display: "flex", gap: 12, alignItems: "flex-start", fontSize: 15, color: "var(--color-text)" }}>
                  <span style={{ color: "var(--color-primary)", fontSize: 18 }}>📍</span>
                  <span>Unit No 32E Kenmark Cres Bluffhill Industrial Park , Harare</span>
                </li>
              </ul>

              <div style={{ display: "flex", gap: 12 }}>
                {SOCIAL_LINKS.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                    style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, background: s.bg, color: "white", textDecoration: "none", fontSize: 18, borderRadius: 4, transition: "opacity 0.2s, transform 0.2s" }}
                    onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* ── RIGHT COLUMN: FORM ───────────────────────────────── */}
            <div>
              <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: 14, color: "var(--color-primary)", fontWeight: 500 }}>Name</label>
                  <input className="field" name="name" placeholder="Name" value={form.name} onChange={set} required style={{ borderRadius: 3, border: "1px solid #cbd5e0", padding: "12px 16px" }} />
                </div>
                
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <label style={{ fontSize: 14, color: "var(--color-primary)", fontWeight: 500 }}>Email</label>
                    <input className="field" name="email" type="email" placeholder="Email" value={form.email} onChange={set} required style={{ borderRadius: 3, border: "1px solid #cbd5e0", padding: "12px 16px" }} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <label style={{ fontSize: 14, color: "var(--color-primary)", fontWeight: 500 }}>Phone</label>
                    <input className="field" name="phone" placeholder="Phone" value={form.phone} onChange={set} style={{ borderRadius: 3, border: "1px solid #cbd5e0", padding: "12px 16px" }} />
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: 14, color: "var(--color-primary)", fontWeight: 500 }}>Message</label>
                  <textarea className="field" name="message" placeholder="Message" rows={5} value={form.message} onChange={set} required style={{ borderRadius: 3, border: "1px solid #cbd5e0", padding: "12px 16px", resize: "vertical" }} />
                </div>

                <input name="website" value={form.website} onChange={set} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />

                {status.state === "error" && <p className="alert">{status.message}</p>}
                {status.state === "done" && (
                  <p style={{ color: "var(--color-secondary)", fontWeight: 600, fontSize: 15 }}>
                    ✅ Message sent successfully. Reference: <strong>{status.id}</strong>
                  </p>
                )}
                
                {/* Form matches native WPForms default left-aligned button slightly, but uses global btn class */}
                <div>
                  <button type="submit" className="btn" disabled={status.state === "sending"} style={{ padding: "14px 32px", fontSize: 15, borderRadius: 3 }}>
                    {status.state === "sending" ? "Sending..." : "Submit"}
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
