import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { nav, company } from "../data/content";
import { useQuote } from "../context/QuoteContext";
import { SOCIAL_LINKS } from "../data/social";

export default function Header() {
  const { pathname } = useLocation();
  const { items } = useQuote();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showEmergency, setShowEmergency] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);
  const toggleTheme = () => setTheme(prev => prev === "light" ? "dark" : "light");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  return (
    <>
      <a href="#main-content" className="skip-link" style={{ position: "absolute", left: "-9999px", top: "auto", width: "1px", height: "1px", overflow: "hidden", zIndex: 10000, background: "var(--color-primary)", color: "white", padding: "10px 20px", fontSize: 14, fontWeight: 600 }}
        onFocus={(e) => { e.target.style.left = "16px"; e.target.style.width = "auto"; e.target.style.height = "auto"; }}
        onBlur={(e) => { e.target.style.left = "-9999px"; e.target.style.width = "1px"; e.target.style.height = "1px"; }}
      >Skip to content</a>

      {/* ── TOP UTILITY BAR ─── */}
      <div style={{
        background: "#223048", color: "rgba(255,255,255,0.92)",
        fontSize: 12, padding: "7px 32px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 8,
        borderBottom: "1px solid rgba(255,255,255,0.08)"
      }}>
        {/* Left: Phone + Email with SVG icons */}
        <div style={{ display: "flex", gap: 20, alignItems: "center", fontWeight: 500, letterSpacing: "0.3px", flexWrap: "wrap" }}>
          <a href={`tel:${company.headOffice.tel.replace(/\s/g, "")}`} style={{ color: "inherit", textDecoration: "none", display: "flex", alignItems: "center", gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            {company.headOffice.tel}
          </a>
          <a href={`mailto:${company.headOffice.email}`} className="hide-mobile" style={{ color: "inherit", textDecoration: "none", display: "flex", alignItems: "center", gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
            {company.headOffice.email}
          </a>
          {showEmergency && (
            <>
              <span style={{ color: "rgba(255,255,255,0.3)" }}>|</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
                <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#ef4444", animation: "pulse 2s infinite" }}></span>
                <span>24/7 Emergency</span>
                <a href={`tel:${company.emergencyPhone.replace(/\s/g, "")}`} style={{ color: "#f59e0b", textDecoration: "none", fontWeight: 700 }}>{company.emergencyPhone}</a>
                <button onClick={() => setShowEmergency(false)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.5)", cursor: "pointer", fontSize: 14, padding: "0 2px", lineHeight: 1 }}>×</button>
              </div>
            </>
          )}
        </div>

        {/* Right: Social icons */}
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {SOCIAL_LINKS.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
              style={{ textDecoration: "none", width: 22, height: 22, display: "inline-flex", alignItems: "center", justifyContent: "center", transition: "transform 0.2s, opacity 0.2s", opacity: 0.85 }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.15)"; e.currentTarget.style.opacity = "1"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.opacity = "0.85"; }}
            >{s.icon}</a>
          ))}
        </div>
      </div>

      {/* ── MAIN HEADER (Sticky & Premium) ─── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 1000,
        background: scrolled ? "rgba(255,255,255,0.98)" : "var(--color-bg)",
        backdropFilter: scrolled ? "blur(10px)" : "none",
        boxShadow: scrolled ? "0 4px 25px rgba(0,0,0,0.08)" : "none",
        borderBottom: "1px solid var(--color-border)",
        transition: "all 0.3s ease",
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 20px",
          gap: 16,
          width: "100%",
          maxWidth: 1600,
          margin: "0 auto",
          boxSizing: "border-box"
        }}>
          {/* LOGO */}
          <Link to="/" style={{ display: "flex", alignItems: "center", textDecoration: "none", flexShrink: 0 }}>
            <img src="https://oracsystems.co.zw/wp-content/uploads/2025/03/Orac-Systems.png" alt="Orac Systems"
              style={{ height: 50, objectFit: "contain" }}
              onError={(e) => { e.target.style.display = "none"; }}
            />
          </Link>

          {/* NAV */}
          <nav className="desktop-nav" style={{ display: "flex", flex: 1, padding: "0 10px", justifyContent: "center", gap: "clamp(12px, 2vw, 32px)", alignItems: "center" }}>
            {nav.map((item) => {
              const isServices = item.path === "/services";
              const isAbout = item.path === "/about";
              const hasDropdown = isServices || isAbout;
              return (
                <div key={item.path} style={{ position: "relative" }} className="nav-item-group" onMouseEnter={(e) => {
                  const m = e.currentTarget.querySelector('.dropdown-menu');
                  if (m) { m.style.opacity = 1; m.style.visibility = 'visible'; m.style.transform = 'translateY(0)'; }
                }} onMouseLeave={(e) => {
                  const m = e.currentTarget.querySelector('.dropdown-menu');
                  if (m) { m.style.opacity = 0; m.style.visibility = 'hidden'; m.style.transform = 'translateY(10px)'; }
                }}>
                  <Link to={item.path}
                    className={`nav-link ${pathname === item.path ? "active" : ""}`}
                    aria-current={pathname === item.path ? "page" : undefined}
                    style={{ textTransform: "uppercase", fontSize: 15, letterSpacing: "1px", fontWeight: 700, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 4, padding: "20px 0" }}
                  >
                    {item.label}
                    {hasDropdown && <span style={{ fontSize: 9, opacity: 0.6 }}>▼</span>}
                  </Link>
                  {hasDropdown && (
                    <div className="dropdown-menu" style={{
                      position: "absolute", top: "100%", left: 0, background: "var(--color-bg)",
                      minWidth: 240, borderTop: "3px solid var(--color-primary)",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.1)", opacity: 0, visibility: "hidden",
                      transform: "translateY(10px)", transition: "all 0.2s ease", padding: "10px 0", zIndex: 100
                    }}>
                      {isServices && ["Engineering Division", "Construction Division", "Transport & Logistics"].map(sub => (
                        <Link key={sub} to={`/services?div=${encodeURIComponent(sub)}`} style={{ display: "block", padding: "10px 20px", color: "var(--color-text)", fontSize: 14, fontWeight: 500, textDecoration: "none" }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-primary)"; e.currentTarget.style.background = "var(--color-bg-alt)"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-text)"; e.currentTarget.style.background = "transparent"; }}
                        >{sub}</Link>
                      ))}
                      {isAbout && ["Company Profile", "Our History", "Leadership Team"].map(sub => (
                        <Link key={sub} to="/about" style={{ display: "block", padding: "10px 20px", color: "var(--color-text)", fontSize: 14, fontWeight: 500, textDecoration: "none" }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-primary)"; e.currentTarget.style.background = "var(--color-bg-alt)"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-text)"; e.currentTarget.style.background = "transparent"; }}
                        >{sub}</Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* THEME TOGGLE + CTA */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            <button 
              onClick={toggleTheme} 
              title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              aria-label="Toggle dark mode"
              className="desktop-nav"
              style={{ 
                background: theme === "light" ? "#cbd5e1" : "#0f172a", 
                border: "none", 
                borderRadius: "20px",
                width: 48,
                height: 24,
                cursor: "pointer", 
                display: "flex", 
                alignItems: "center",
                padding: 2,
                transition: "background 0.3s ease",
                boxShadow: "inset 0 1px 3px rgba(0,0,0,0.1)"
              }}
            >
              <div style={{
                background: theme === "light" ? "white" : "#1e293b",
                borderRadius: "50%",
                width: 20,
                height: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                transform: theme === "light" ? "translateX(0)" : "translateX(24px)",
                transition: "transform 0.3s cubic-bezier(0.4, 0.0, 0.2, 1)"
              }}>
                {theme === "light" ? "☀️" : "🌙"}
              </div>
            </button>

            <Link to="/quote" className="btn btn-glow header-cta"
              style={{ padding: "8px 14px", fontSize: 11, borderRadius: "4px", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 700, whiteSpace: "nowrap", background: "var(--color-primary)", display: "flex", alignItems: "center", gap: 6 }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><path d="m22 6-10 7L2 6"/></svg>
              Quote
              {items.length > 0 && (
                <span style={{ background: "var(--color-secondary)", color: "white", borderRadius: "50%", padding: "1px 6px", fontSize: 10, fontWeight: 800 }}>{items.length}</span>
              )}
            </Link>

            <button className="burger-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}
              style={{ display: "none", background: "none", border: "none", cursor: "pointer", padding: 4, flexDirection: "column", gap: 5 }}
            >
              <span style={{ display: "block", width: 24, height: 2, background: "var(--color-text)", transition: "all 0.3s", transform: menuOpen ? "rotate(45deg) translate(5px, 5px)" : "none" }} />
              <span style={{ display: "block", width: 24, height: 2, background: "var(--color-text)", transition: "all 0.3s", opacity: menuOpen ? 0 : 1 }} />
              <span style={{ display: "block", width: 24, height: 2, background: "var(--color-text)", transition: "all 0.3s", transform: menuOpen ? "rotate(-45deg) translate(5px, -5px)" : "none" }} />
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE NAV */}
      {menuOpen && (
        <nav className="mobile-nav" style={{ background: "var(--color-bg)", borderTop: "1px solid var(--color-border)", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
          {nav.map((item) => (
            <Link key={item.path} to={item.path} className={`nav-link ${pathname === item.path ? "active" : ""}`} style={{ fontSize: 16, fontWeight: 600, padding: "6px 0" }}>{item.label}</Link>
          ))}
          <div style={{ display: "flex", gap: 14, paddingTop: 12, borderTop: "1px solid var(--color-border)", alignItems: "center" }}>
            <button onClick={toggleTheme} style={{ background: "var(--color-bg-alt)", border: "1px solid var(--color-border)", borderRadius: "50%", width: 36, height: 36, cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {theme === "light" ? "🌙" : "☀️"}
            </button>
            {SOCIAL_LINKS.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                style={{ width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}
              >{s.icon}</a>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
