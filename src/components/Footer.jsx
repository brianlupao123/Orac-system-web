import { Link } from "react-router-dom";
import { nav, company, divisions } from "../data/content";
import { SOCIAL_LINKS } from "../data/social";

export default function Footer() {
  return (
    <footer style={{ background: "linear-gradient(135deg, #0a1628 0%, #1c2b42 100%)", color: "white", marginTop: 0, position: "relative", overflow: "hidden" }}>
      {/* Subtle radial glow */}
      <div style={{ position: "absolute", bottom: "0", left: "50%", width: "100%", height: "60%", transform: "translateX(-50%)", background: "radial-gradient(ellipse at center bottom, rgba(58,134,192,0.12) 0%, transparent 60%)", pointerEvents: "none" }}></div>

      <div
        className="container"
        style={{
          padding: "64px 24px 48px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 48,
          position: "relative",
          zIndex: 10,
        }}
      >
        {/* â”€â”€ BRAND COLUMN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <img
              src="https://oracsystems.co.zw/wp-content/uploads/2025/03/Orac-Systems.png"
              alt="Orac Systems"
              style={{ height: 44, objectFit: "contain" }}
              loading="lazy"
              onError={(e) => { e.target.style.display = "none"; }}
            />
            <strong style={{ color: "white", fontSize: 20, fontFamily: "var(--font-heading)" }}>{company.name}</strong>
          </div>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", margin: "0 0 12px" }}>{company.legalName}</p>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", lineHeight: 1.7, marginBottom: 24 }}>{company.tagline}</p>
          <div style={{ display: "flex", gap: 12 }}>
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                style={{
                  width: 40, height: 40, borderRadius: "50%",
                  background: "rgba(255,255,255,0.1)", color: "white",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 16, fontWeight: 700, textDecoration: "none",
                  transition: "all 0.3s", border: "1px solid rgba(255,255,255,0.08)",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = s.bg; e.currentTarget.style.transform = "translateY(-3px)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.transform = "none"; }}
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* â”€â”€ NAVIGATION COLUMN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div>
          <h3 style={{ fontSize: 13, color: "var(--color-primary)", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 24, fontWeight: 700 }}>Company</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {nav.map((item) => (
              <li key={item.path} style={{ marginBottom: 14 }}>
                <Link to={item.path} style={{ fontSize: 14, color: "rgba(255,255,255,0.65)", textDecoration: "none", transition: "color 0.2s" }}
                  onMouseEnter={(e) => e.currentTarget.style.color = "white"}
                  onMouseLeave={(e) => e.currentTarget.style.color = "rgba(255,255,255,0.65)"}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* â”€â”€ DIVISIONS COLUMN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div>
          <h3 style={{ fontSize: 13, color: "var(--color-primary)", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 24, fontWeight: 700 }}>Our Divisions</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {divisions.map((d) => (
              <li key={d.id} style={{ marginBottom: 14 }}>
                <Link
                  to={`/services?div=${encodeURIComponent(d.title)}`}
                  style={{ fontSize: 14, color: "rgba(255,255,255,0.65)", textDecoration: "none", transition: "color 0.2s" }}
                  onMouseEnter={(e) => e.currentTarget.style.color = "white"}
                  onMouseLeave={(e) => e.currentTarget.style.color = "rgba(255,255,255,0.65)"}
                >
                  {d.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* â”€â”€ CONTACT COLUMN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div>
          <h3 style={{ fontSize: 13, color: "var(--color-primary)", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 24, fontWeight: 700 }}>Get In Touch</h3>
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", lineHeight: 2.0 }}>
            <div style={{ marginBottom: 8, display: "flex", gap: 10, alignItems: "flex-start" }}>ðŸ“ {company.headOffice.address}</div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>ðŸ“ž {company.headOffice.tel}</div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>ðŸ“± {company.headOffice.cell}</div>
            <div style={{ marginTop: 12 }}>
              <a href={`mailto:${company.headOffice.email}`} style={{ color: "var(--color-primary)", textDecoration: "none", fontWeight: 600 }}>{company.headOffice.email}</a>
            </div>
            <div>
              <a href={`mailto:${company.constructionHub.email}`} style={{ color: "var(--color-primary)", textDecoration: "none", fontWeight: 600 }}>{company.constructionHub.email}</a>
            </div>
          </div>
        </div>
        {/* â”€â”€ NEWSLETTER COLUMN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
        <div>
          <h3 style={{ fontSize: 13, color: "var(--color-primary)", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 24, fontWeight: 700 }}>Newsletter</h3>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", margin: "0 0 16px", lineHeight: 1.6 }}>
            Subscribe to our newsletter for the latest engineering insights, product updates, and industry trends.
          </p>
          <form onSubmit={(e) => { e.preventDefault(); alert("Thanks for subscribing!"); }} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <input 
              type="email" 
              placeholder="Email address" 
              required
              style={{
                width: "100%", padding: "12px 16px", borderRadius: 8,
                background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                color: "white", fontSize: 14, outline: "none"
              }}
            />
            <button 
              type="submit"
              style={{
                width: "100%", padding: "12px", borderRadius: 8,
                background: "var(--color-primary)", color: "white",
                border: "none", fontSize: 13, fontWeight: 700, textTransform: "uppercase",
                cursor: "pointer", transition: "background 0.2s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "var(--color-secondary)"}
              onMouseLeave={(e) => e.currentTarget.style.background = "var(--color-primary)"}
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* â”€â”€ COPYRIGHT BAR â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", padding: "20px 24px", textAlign: "center", position: "relative", zIndex: 10 }}>
        <p style={{ margin: 0, fontSize: 13, color: "rgba(255,255,255,0.45)" }}>
          Â© {new Date().getFullYear()} {company.name} ({company.legalName}). All rights reserved. | {company.website}
        </p>
      </div>
    </footer>
  );
}

