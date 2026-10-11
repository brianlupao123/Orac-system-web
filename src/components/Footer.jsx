import { Link } from "react-router-dom";
import { company, nav, divisions } from "../data/content";
import { SOCIAL_LINKS } from "../data/social";
import { MapPin, Phone, Mail, Clock, Send } from "lucide-react";

export default function Footer() {
  return (
    <footer style={{ background: "#1c2b42", color: "#e2e8f0", paddingTop: 64, position: "relative", overflow: "hidden" }}>
      {/* Subtle top accent bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg, #1F3B5B 0%, #c99738 50%, #1F3B5B 100%)" }} />

      <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 36, paddingBottom: 48 }}>
        {/* ── BRAND COLUMN ─────────────────────────────────────── */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
            <img
              src="https://oracsystems.co.zw/wp-content/uploads/2025/03/Orac-Systems.png"
              alt="Orac Systems"
              style={{ height: 42, objectFit: "contain" }}
              loading="lazy"
              onError={(e) => { e.target.style.display = "none"; }}
            />
            <strong style={{ color: "white", fontSize: 20, fontFamily: "var(--font-heading)" }}>{company.name}</strong>
          </div>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", lineHeight: 1.6, margin: "0 0 16px" }}>
            Heavy Engineering & Industrial Solutions — Est. 2004. Comprehensive SMPP fabrication, TRU-TRAC conveyor systems, 1200mm lathe machining, and civil construction in Zimbabwe.
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#c99738", fontWeight: 600 }}>
            <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#c99738" }} />
            100% Zimbabwean Owned & Operated
          </div>
        </div>

        {/* ── QUICK LINKS ──────────────────────────────────────── */}
        <div>
          <h3 style={{ fontSize: 13, color: "#c99738", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 20, fontWeight: 700 }}>Quick Navigation</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {nav.map((item) => (
              <li key={item.path} style={{ marginBottom: 12 }}>
                <Link
                  to={item.path}
                  style={{ fontSize: 14, color: "rgba(255,255,255,0.75)", textDecoration: "none", transition: "color 0.2s" }}
                  onMouseEnter={(e) => e.currentTarget.style.color = "white"}
                  onMouseLeave={(e) => e.currentTarget.style.color = "rgba(255,255,255,0.75)"}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* ── CONTACT US (CLEAN SVG ICONS - ZERO EMOJIS) ───────── */}
        <div>
          <h3 style={{ fontSize: 13, color: "#c99738", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 20, fontWeight: 700 }}>Contact Directorate</h3>
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.75)", lineHeight: 1.9, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <MapPin size={18} color="#c99738" style={{ flexShrink: 0, marginTop: 4 }} />
              <span>{company.headOffice.address}</span>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Phone size={18} color="#c99738" style={{ flexShrink: 0 }} />
              <a href="tel:+263242310086" style={{ color: "rgba(255,255,255,0.85)", textDecoration: "none" }}>{company.headOffice.tel}</a>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Clock size={18} color="#ef4444" style={{ flexShrink: 0 }} />
              <a href="tel:+263777851134" style={{ color: "#fca5a5", fontWeight: 700, textDecoration: "none" }}>
                24/7 Breakdown: {company.emergencyPhone || "+263 777 851 134"}
              </a>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 4 }}>
              <Mail size={18} color="#c99738" style={{ flexShrink: 0 }} />
              <a href={`mailto:${company.headOffice.email}`} style={{ color: "white", textDecoration: "none", fontWeight: 600 }}>{company.headOffice.email}</a>
            </div>
          </div>
        </div>

        {/* ── NEWSLETTER SIGNUP (HIGH CONTRAST) ────────────────── */}
        <div>
          <h3 style={{ fontSize: 13, color: "#c99738", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 20, fontWeight: 700 }}>Industry Newsletter</h3>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", margin: "0 0 14px", lineHeight: 1.5 }}>
            Subscribe for plant shutdown scheduling, engineering updates, and equipment arrivals.
          </p>
          <form onSubmit={(e) => { e.preventDefault(); alert("Thank you for subscribing to Orac Systems bulletins!"); }} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <input 
              type="email" 
              placeholder="Enter corporate email..." 
              required
              style={{
                width: "100%", padding: "12px 14px", borderRadius: 8,
                background: "white", border: "1px solid #cbd5e1",
                color: "#1e293b", fontSize: 14, outline: "none", fontWeight: 500
              }}
            />
            <button 
              type="submit"
              style={{
                width: "100%", padding: "12px", borderRadius: 8,
                background: "var(--color-primary)", color: "white",
                border: "none", fontSize: 13, fontWeight: 700, textTransform: "uppercase",
                cursor: "pointer", transition: "background 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 8
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#013264"}
              onMouseLeave={(e) => e.currentTarget.style.background = "var(--color-primary)"}
            >
              <Send size={15} /> Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* ── COPYRIGHT BAR ─────────────────────────────────────── */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", padding: "20px 24px", textAlign: "center", background: "#111b2b" }}>
        <p style={{ margin: 0, fontSize: 13, color: "rgba(255,255,255,0.5)" }}>
          &copy; {new Date().getFullYear()} {company.name} ({company.legalName}). All rights reserved. | {company.website}
        </p>
      </div>
    </footer>
  );
}
