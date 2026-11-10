import { Link } from "react-router-dom";
import { company, nav, divisions } from "../data/content";
import { SOCIAL_LINKS } from "../data/social";
import { MapPin, Phone, Mail, Clock, Send } from "lucide-react";

export default function Footer() {
  return (
    <footer style={{ background: "#1F3B5B", color: "#e2e8f0", paddingTop: 64, position: "relative", overflow: "hidden" }}>
      {/* ── TOP BRAND GEAR ACCENT STRIPE ─── */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg, #3A86C0 0%, #60a5fa 50%, #3A86C0 100%)" }} />

      <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 36, paddingBottom: 48 }}>
        {/* ── BRAND COLUMN ─────────────────────────────────────── */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
            <img
              src="https://oracsystems.co.zw/wp-content/uploads/2025/03/Orac-Systems.png"
              alt="Orac Systems"
              style={{ height: 44, objectFit: "contain" }}
              loading="lazy"
              onError={(e) => { e.target.style.display = "none"; }}
            />
            <strong style={{ color: "white", fontSize: 20, fontFamily: "var(--font-heading)" }}>{company.name}</strong>
          </div>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.75)", lineHeight: 1.65, margin: "0 0 18px" }}>
            Heavy Engineering & Industrial Solutions — Est. 2004. Comprehensive SMPP fabrication, TRU-TRAC conveyor systems, 1200mm lathe machining, and civil construction in Zimbabwe.
          </p>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, color: "#c99738", fontWeight: 700, padding: "6px 12px", borderRadius: 100, background: "rgba(201, 151, 56, 0.12)", border: "1px solid rgba(201, 151, 56, 0.25)" }}>
            <span style={{ display: "inline-block", width: 7, height: 7, borderRadius: "50%", background: "#c99738" }} />
            100% Zimbabwean Owned & Operated
          </div>
        </div>

        {/* ── QUICK LINKS (GEAR BLUE HEADINGS) ──────────────────── */}
        <div>
          <h3 style={{ fontSize: 13, color: "#38bdf8", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 20, fontWeight: 700 }}>Quick Navigation</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {nav.map((item) => (
              <li key={item.path} style={{ marginBottom: 12 }}>
                <Link
                  to={item.path}
                  style={{ fontSize: 14, color: "rgba(255,255,255,0.78)", textDecoration: "none", transition: "color 0.2s" }}
                  onMouseEnter={(e) => e.currentTarget.style.color = "#ffffff"}
                  onMouseLeave={(e) => e.currentTarget.style.color = "rgba(255,255,255,0.78)"}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li style={{ marginTop: 14 }}>
              <a
                href="https://orac-industrial-service-portal.onrender.com/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: 13, color: "#38bdf8", fontWeight: 600, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}
                onMouseEnter={(e) => e.currentTarget.style.color = "#ffffff"}
                onMouseLeave={(e) => e.currentTarget.style.color = "#38bdf8"}
              >
                <span>Industrial Operations Portal &rarr;</span>
              </a>
            </li>
          </ul>
        </div>

        {/* ── CONTACT US (CLEAN SVG ICONS) ─────────────────────── */}
        <div>
          <h3 style={{ fontSize: 13, color: "#38bdf8", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 20, fontWeight: 700 }}>Contact Directorate</h3>
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.8)", lineHeight: 1.9, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <MapPin size={18} color="#38bdf8" style={{ flexShrink: 0, marginTop: 4 }} />
              <span>{company.headOffice.address}</span>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Phone size={18} color="#38bdf8" style={{ flexShrink: 0 }} />
              <a href="tel:+263242310086" style={{ color: "rgba(255,255,255,0.9)", textDecoration: "none" }}>{company.headOffice.tel}</a>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Clock size={18} color="#ef4444" style={{ flexShrink: 0 }} />
              <a href="tel:+263777851134" style={{ color: "#fbbf24", fontWeight: 700, textDecoration: "none" }}>
                24/7 Breakdown: {company.emergencyPhone || "+263 777 851 134"}
              </a>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 4 }}>
              <Mail size={18} color="#38bdf8" style={{ flexShrink: 0 }} />
              <a href={`mailto:${company.headOffice.email}`} style={{ color: "white", textDecoration: "none", fontWeight: 600 }}>{company.headOffice.email}</a>
            </div>
          </div>
        </div>

        {/* ── NEWSLETTER SIGNUP (GEAR BLUE BUTTON) ─────────────── */}
        <div>
          <h3 style={{ fontSize: 13, color: "#38bdf8", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 20, fontWeight: 700 }}>Industry Newsletter</h3>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", margin: "0 0 14px", lineHeight: 1.5 }}>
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
                background: "#3A86C0", color: "white",
                border: "none", fontSize: 13, fontWeight: 700, textTransform: "uppercase",
                cursor: "pointer", transition: "all 0.2s ease", display: "flex", alignItems: "center", justifyContent: "center", gap: 8
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#2b6fa6"}
              onMouseLeave={(e) => e.currentTarget.style.background = "#3A86C0"}
            >
              <Send size={15} /> Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* ── COPYRIGHT BAR — DEEP LOGO NAVY #162D4A ───────────── */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", padding: "20px 24px", textAlign: "center", background: "#162D4A" }}>
        <p style={{ margin: 0, fontSize: 13, color: "rgba(255,255,255,0.6)" }}>
          &copy; {new Date().getFullYear()} {company.name} ({company.legalName}). All rights reserved. |{" "}
          <a
            href="https://orac-industrial-service-portal.onrender.com/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#38bdf8", textDecoration: "none" }}
          >
            Staff & Client Portal Sign In
          </a>
        </p>
      </div>
    </footer>
  );
}
