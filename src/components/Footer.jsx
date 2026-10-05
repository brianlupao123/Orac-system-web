import { Link } from "react-router-dom";
import { nav, company, divisions } from "../data/content";
import { SOCIAL_LINKS } from "../data/social";

export default function Footer() {
  return (
    <footer style={{ background: "var(--footer-bg)", color: "var(--footer-text)", marginTop: 0, transition: "background-color 0.3s ease, color 0.3s ease" }}>
      <div
        className="container"
        style={{
          padding: "56px 24px 40px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 40,
        }}
      >
        {/* ── BRAND COLUMN ─────────────────────────────────────── */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <img
              src="https://oracsystems.co.zw/wp-content/uploads/2025/03/Orac-Systems.png"
              alt="Orac Systems"
              style={{ height: 40, objectFit: "contain" }}
              onError={(e) => { e.target.style.display = "none"; }}
            />
            <strong style={{ color: "var(--footer-heading)", fontSize: 18, fontFamily: "var(--font-heading)" }}>{company.name}</strong>
          </div>
          <p style={{ fontSize: 12, color: "var(--footer-muted)", margin: "0 0 12px", opacity: 0.7 }}>{company.legalName}</p>
          <p style={{ fontSize: 13, color: "var(--footer-muted)", lineHeight: 1.6, marginBottom: 20 }}>{company.tagline}</p>
          <div style={{ display: "flex", gap: 12 }}>
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: s.bg, color: "white",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 15, fontWeight: 700, textDecoration: "none",
                  transition: "opacity 0.2s",
                }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = "0.8"}
                onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* ── NAVIGATION COLUMN ────────────────────────────────── */}
        <div>
          <h3 style={{ fontSize: 13, color: "var(--footer-heading)", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 18, fontFamily: "var(--font-body)", fontWeight: 700 }}>Company</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {nav.map((item) => (
              <li key={item.path} style={{ marginBottom: 10 }}>
                <Link to={item.path} style={{ fontSize: 13, color: "var(--footer-muted)", textDecoration: "none", transition: "color 0.2s" }}
                  onMouseEnter={(e) => e.currentTarget.style.color = "var(--footer-heading)"}
                  onMouseLeave={(e) => e.currentTarget.style.color = "var(--footer-muted)"}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* ── DIVISIONS COLUMN ─────────────────────────────────── */}
        <div>
          <h3 style={{ fontSize: 13, color: "var(--footer-heading)", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 18, fontFamily: "var(--font-body)", fontWeight: 700 }}>Our Divisions</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {divisions.map((d) => (
              <li key={d.id} style={{ marginBottom: 10 }}>
                <Link
                  to={`/services?div=${encodeURIComponent(d.title)}`}
                  style={{ fontSize: 13, color: "var(--footer-muted)", textDecoration: "none", transition: "color 0.2s" }}
                  onMouseEnter={(e) => e.currentTarget.style.color = "var(--footer-heading)"}
                  onMouseLeave={(e) => e.currentTarget.style.color = "var(--footer-muted)"}
                >
                  {d.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* ── CONTACT COLUMN ───────────────────────────────────── */}
        <div>
          <h3 style={{ fontSize: 13, color: "var(--footer-heading)", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 18, fontFamily: "var(--font-body)", fontWeight: 700 }}>Get In Touch</h3>
          <div style={{ fontSize: 13, color: "var(--footer-muted)", lineHeight: 1.8 }}>
            <div style={{ marginBottom: 8 }}>📍 {company.headOffice.address}</div>
            <div>📞 {company.headOffice.tel}</div>
            <div>📱 {company.headOffice.cell}</div>
            <div style={{ marginTop: 8 }}>
              <a href={`mailto:${company.headOffice.email}`} style={{ color: "#70a309", textDecoration: "none" }}>{company.headOffice.email}</a>
            </div>
            <div>
              <a href={`mailto:${company.constructionHub.email}`} style={{ color: "#70a309", textDecoration: "none" }}>{company.constructionHub.email}</a>
            </div>
          </div>
        </div>
      </div>

      {/* ── COPYRIGHT BAR ─────────────────────────────────────── */}
      <div style={{ borderTop: "1px solid var(--footer-border)", padding: "18px 24px", textAlign: "center" }}>
        <p style={{ margin: 0, fontSize: 12, color: "var(--footer-muted)", opacity: 0.7 }}>
          © {new Date().getFullYear()} {company.name} ({company.legalName}). All rights reserved. | {company.website}
        </p>
      </div>
    </footer>
  );
}
