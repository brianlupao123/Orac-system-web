import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { nav, company } from "../data/content";
import { useQuote } from "../context/QuoteContext";
import { SOCIAL_LINKS } from "../data/social";
import SearchOverlay from "./SearchOverlay";
import QuoteIcon from "./QuoteIcon";
import QuoteDrawer from "./QuoteDrawer";

export default function Header() {
  const { pathname } = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const { items, toggleDrawer } = useQuote();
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

  // Exact Orac Logo Navy (#1F3B5B)
  const TOP_BAR_COLOR = "#1F3B5B";

  return (
    <>
      <a href="#main-content" className="skip-link" style={{ position: "absolute", left: "-9999px", top: "auto", width: "1px", height: "1px", overflow: "hidden", zIndex: 10000, background: "var(--color-primary)", color: "white", padding: "10px 20px", fontSize: 14, fontWeight: 600 }}
        onFocus={(e) => { e.target.style.left = "16px"; e.target.style.width = "auto"; e.target.style.height = "auto"; }}
        onBlur={(e) => { e.target.style.left = "-9999px"; e.target.style.width = "1px"; e.target.style.height = "1px"; }}
      >Skip to content</a>

      {/* ── ENTIRE HEADER WRAPPER (both bars stick together) ─── */}
      
        
        {/* ── TOP UTILITY BAR — Exact Logo Navy #1F3B5B ─── */}
        <div className="top-utility-bar" style={{
          background: TOP_BAR_COLOR, color: "rgba(255,255,255,0.92)",
          fontSize: 12, padding: "7px 32px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          gap: 16, borderBottom: "1px solid rgba(58, 134, 192, 0.22)",
          whiteSpace: "nowrap"
        }}>
          {/* Left: Phone + Email + Emergency Pill */}
          <div style={{ display: "flex", gap: 16, alignItems: "center", fontWeight: 500, letterSpacing: "0.2px" }}>
            <a href={`tel:${company.headOffice.tel.replace(/\s/g, "")}`} style={{ color: "inherit", textDecoration: "none", display: "flex", alignItems: "center", gap: 6, transition: "color 0.2s" }}
              onMouseEnter={(e) => e.currentTarget.style.color = "var(--color-gear-blue, #3895da)"}
              onMouseLeave={(e) => e.currentTarget.style.color = "inherit"}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              <span>{company.headOffice.tel}</span>
            </a>
            <span style={{ color: "rgba(255,255,255,0.22)" }}>|</span>
            <a href={`mailto:${company.headOffice.email}`} className="hide-mobile" style={{ color: "inherit", textDecoration: "none", display: "flex", alignItems: "center", gap: 6, transition: "color 0.2s" }}
              onMouseEnter={(e) => e.currentTarget.style.color = "var(--color-gear-blue, #3895da)"}
              onMouseLeave={(e) => e.currentTarget.style.color = "inherit"}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
              <span>{company.headOffice.email}</span>
            </a>
            {showEmergency && (
              <>
                <span style={{ color: "rgba(255,255,255,0.22)" }}>|</span>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <a href={`tel:${company.emergencyPhone.replace(/\s/g, "")}`}
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 6,
                      padding: "2px 10px", borderRadius: 100,
                      background: "rgba(239, 68, 68, 0.16)",
                      border: "1px solid rgba(239, 68, 68, 0.35)",
                      color: "#fca5a5", textDecoration: "none",
                      fontWeight: 600, fontSize: 11, letterSpacing: "0.3px",
                      transition: "all 0.2s ease"
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239, 68, 68, 0.28)"; e.currentTarget.style.color = "#ffffff"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239, 68, 68, 0.16)"; e.currentTarget.style.color = "#fca5a5"; }}
                    title={`Call 24/7 Breakdown: ${company.emergencyPhone}`}
                  >
                    <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#ef4444", boxShadow: "0 0 6px #ef4444" }}></span>
                    <span>24/7 Breakdown Response</span>
                  </a>
                  <button onClick={() => setShowEmergency(false)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 13, padding: "0 2px", lineHeight: 1 }} title="Dismiss">×</button>
                </div>
              </>
            )}
          </div>

          {/* Right: Regional Footprint + Socials */}
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <span className="hide-mobile" style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", letterSpacing: "0.3px" }}>
              Harare • Kwekwe • Bulawayo
            </span>
            <span className="hide-mobile" style={{ color: "rgba(255,255,255,0.22)" }}>|</span>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              {SOCIAL_LINKS.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                  style={{ textDecoration: "none", width: 20, height: 20, display: "inline-flex", alignItems: "center", justifyContent: "center", transition: "transform 0.2s, opacity 0.2s", opacity: 0.85 }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.15)"; e.currentTarget.style.opacity = "1"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.opacity = "0.85"; }}
                >{s.icon}</a>
              ))}
            </div>
          </div>
        </div>

        {/* ── MAIN NAV BAR ─── */}
        <header style={{
          position: "sticky",
          top: 0,
          zIndex: 1000,
          background: scrolled ? "rgba(255,255,255,0.98)" : "var(--color-bg)",
          backdropFilter: scrolled ? "blur(10px)" : "none",
          boxShadow: scrolled ? "0 2px 20px rgba(0,0,0,0.08)" : "none",
          borderBottom: "1px solid var(--color-border)",
          transition: "all 0.3s ease",
        }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: scrolled ? "4px 30px" : "12px 40px",
            gap: 16,
            width: "100%",
            maxWidth: 1800,
            margin: "0 auto",
            boxSizing: "border-box",
            transition: "padding 0.3s ease",
          }}>
            {/* LOGO */}
            <Link to="/" style={{ display: "flex", alignItems: "center", textDecoration: "none", flexShrink: 0 }}>
              <img src="/assets/real-images/Orac-Systems.png" alt="Orac Systems"
                style={{ height: scrolled ? 36 : 48, objectFit: "contain", transition: "height 0.3s ease" }}
                onError={(e) => { e.target.style.display = "none"; }}
              />
            </Link>

            {/* NAV LINKS */}
            <nav className="desktop-nav" style={{ display: "flex", flex: 1, padding: "0 20px", justifyContent: "center", gap: "clamp(14px, 2.5vw, 36px)", alignItems: "center" }}>
              {nav.map((item) => {
                const isServices = item.path === "/services";
                const isAbout = item.path === "/about";
                const isNews = item.path === "/news";
                const isProjects = item.path === "/projects";
                const isContact = item.path === "/contact";
                const hasDropdown = item.path !== "/";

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
                      style={{ 
                        fontSize: 14.5, 
                        fontWeight: pathname === item.path ? 800 : 700,
                        letterSpacing: "0.2px", 
                        whiteSpace: "nowrap", 
                        display: "inline-flex", 
                        alignItems: "center", 
                        gap: 5, 
                        padding: scrolled ? "10px 0" : "16px 0",
                        transition: "padding 0.3s ease, color 0.25s ease"
                      }}
                    >
                      <span>{item.label}</span>
                      {hasDropdown && (
                        <svg className="nav-chevron" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      )}
                    </Link>
                    {hasDropdown && (
                      <div className="dropdown-menu" style={{
                        position: "absolute", top: "100%", left: 0, background: "var(--color-bg)",
                        minWidth: 240, borderTop: "3px solid var(--color-gear-blue, #3895da)",
                        borderRadius: "0 0 8px 8px",
                        boxShadow: "0 12px 32px rgba(1, 70, 139, 0.12)", opacity: 0, visibility: "hidden",
                        transform: "translateY(10px)", transition: "all 0.2s ease", padding: "10px 0", zIndex: 100
                      }}>
                        {isServices && ["Engineering Division", "Construction Division", "Transport & Logistics"].map(sub => (
                          <Link key={sub} to={`/services?div=${encodeURIComponent(sub)}`} style={{ display: "block", padding: "10px 20px", color: "var(--color-text)", fontSize: 14, fontWeight: 500, textDecoration: "none" }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-gear-blue, #3895da)"; e.currentTarget.style.background = "rgba(56, 149, 218, 0.08)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-text)"; e.currentTarget.style.background = "transparent"; }}
                          >{sub}</Link>
                        ))}
                        {isAbout && ["Company Profile", "Our History", "Leadership Team"].map(sub => (
                          <Link key={sub} to="/about" style={{ display: "block", padding: "10px 20px", color: "var(--color-text)", fontSize: 14, fontWeight: 500, textDecoration: "none" }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-gear-blue, #3895da)"; e.currentTarget.style.background = "rgba(56, 149, 218, 0.08)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-text)"; e.currentTarget.style.background = "transparent"; }}
                          >{sub}</Link>
                        ))}
                        {isNews && ["Company News", "Industry Insights", "Announcements"].map(sub => (
                          <Link key={sub} to="/news" style={{ display: "block", padding: "10px 20px", color: "var(--color-text)", fontSize: 14, fontWeight: 500, textDecoration: "none" }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-gear-blue, #3895da)"; e.currentTarget.style.background = "rgba(56, 149, 218, 0.08)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-text)"; e.currentTarget.style.background = "transparent"; }}
                          >{sub}</Link>
                        ))}
                        {isProjects && ["Ongoing Projects", "Completed Work", "Case Studies"].map(sub => (
                          <Link key={sub} to="/projects" style={{ display: "block", padding: "10px 20px", color: "var(--color-text)", fontSize: 14, fontWeight: 500, textDecoration: "none" }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-gear-blue, #3895da)"; e.currentTarget.style.background = "rgba(56, 149, 218, 0.08)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-text)"; e.currentTarget.style.background = "transparent"; }}
                          >{sub}</Link>
                        ))}
                        {isContact && [
                          { label: "Head Office & Contacts", path: "/contact" },
                          { label: "Book Site Survey", path: "/survey", badge: "AUDIT" },
                          { label: "Support & Emergency", path: "/contact" },
                          { label: "Request a Quote", path: "/quote" },
                        ].map(sub => (
                          <Link key={sub.label} to={sub.path} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 20px", color: "var(--color-text)", fontSize: 14, fontWeight: sub.badge ? 600 : 500, textDecoration: "none" }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-gear-blue, #3895da)"; e.currentTarget.style.background = "rgba(56, 149, 218, 0.08)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-text)"; e.currentTarget.style.background = "transparent"; }}
                          >
                            <span>{sub.label}</span>
                            {sub.badge && (
                              <span style={{ fontSize: 10, background: "rgba(56,149,218,0.15)", color: "var(--color-gear-blue, #3895da)", padding: "2px 7px", borderRadius: 100, fontWeight: 700, letterSpacing: 0.5 }}>
                                {sub.badge}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* RIGHT: Theme + Survey + Quote + Burger */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              {/* Search Toggle */}
              <button
                onClick={() => setSearchOpen(true)}
                title="Search Site"
                aria-label="Search site"
                className="desktop-nav"
                style={{
                  background: "transparent", border: "none", cursor: "pointer",
                  color: "var(--color-text)", width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "color 0.2s"
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = "var(--color-primary)"}
                onMouseLeave={(e) => e.currentTarget.style.color = "var(--color-text)"}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </button>

              {/* Theme toggle */}
              <button 
                onClick={toggleTheme} 
                title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                aria-label="Toggle dark mode"
                className="desktop-nav"
                style={{ 
                  background: theme === "light" ? "#e2e8f0" : "#1e293b", 
                  border: "none", 
                  borderRadius: "20px",
                  width: 44,
                  height: 22,
                  cursor: "pointer", 
                  display: "flex", 
                  alignItems: "center",
                  padding: 2,
                  transition: "background 0.3s ease",
                  boxShadow: "inset 0 1px 3px rgba(0,0,0,0.12)"
                }}
              >
                <div style={{
                  background: theme === "light" ? "white" : "#334155",
                  borderRadius: "50%",
                  width: 18,
                  height: 18,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 10,
                  boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                  transform: theme === "light" ? "translateX(0)" : "translateX(22px)",
                  transition: "transform 0.3s cubic-bezier(0.4, 0.0, 0.2, 1)"
                }}>
                  {theme === "light" ? "☀️" : "🌙"}
                </div>
              </button>

              {/* Request Quote Button */}
              {/* Quote / RFQ Cart Button — Styled like Orac Logo */}
              <button
                type="button"
                onClick={toggleDrawer}
                title={items.length > 0 ? `Technical enquiry basket: ${items.length} service${items.length === 1 ? "" : "s"} selected` : "Open technical enquiry basket"}
                aria-label={items.length > 0 ? `Open technical enquiry basket, ${items.length} service${items.length === 1 ? "" : "s"} selected` : "Open technical enquiry basket"}
                className="header-cta"
                style={{
                  position: "relative",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 44,
                  height: 44,
                  borderRadius: 8,
                  background: items.length > 0 ? "rgba(1, 70, 139, 0.08)" : "transparent",
                  border: "1.5px solid var(--color-border)",
                  transition: "all 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)",
                  cursor: "pointer",
                  flexShrink: 0,
                  outline: "none",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--color-primary)";
                  e.currentTarget.style.background = "rgba(1, 70, 139, 0.1)";
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(1, 70, 139, 0.15)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--color-border)";
                  e.currentTarget.style.background = items.length > 0 ? "rgba(1, 70, 139, 0.08)" : "transparent";
                  e.currentTarget.style.transform = "none";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <QuoteIcon size={26} />

                {/* Floating item counter badge */}
                {items.length > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: -6,
                      right: -6,
                      background: "var(--color-primary)",
                      color: "white",
                      borderRadius: 100,
                      minWidth: 18,
                      height: 18,
                      padding: "0 4px",
                      fontSize: 10.5,
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 2px 6px rgba(1, 70, 139, 0.4)",
                      border: "2px solid #ffffff",
                    }}
                  >
                    {items.length}
                  </span>
                )}
              </button>

              {/* Burger */}
              <button className="burger-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}
                style={{ display: "none", background: "none", border: "none", cursor: "pointer", width: 44, height: 44, alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 5 }}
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
            <Link key={item.path} to={item.path} className={`nav-link ${pathname === item.path ? "active" : ""}`} aria-current={pathname === item.path ? "page" : undefined} style={{ fontSize: 16, fontWeight: 600, minHeight: 44, display: "flex", alignItems: "center", padding: "6px 0" }}>{item.label}</Link>
          ))}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, paddingTop: 12, borderTop: "1px solid var(--color-border)", alignItems: "center" }}>
            <Link to="/survey" className="btn-outline" style={{ minHeight: 44, padding: "8px 14px", fontSize: 14, fontWeight: 600, borderRadius: 4, display: "flex", alignItems: "center", gap: 6, textDecoration: "none" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/></svg>
              Book Survey
            </Link>
            <button
              type="button"
              onClick={() => { setMenuOpen(false); toggleDrawer(); }}
              className="btn"
              style={{ minHeight: 44, padding: "8px 14px", fontSize: 14, fontWeight: 600, borderRadius: 4, display: "flex", alignItems: "center", gap: 6, cursor: "pointer", border: "none" }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="12" y2="17"/></svg>
              Technical enquiry {items.length > 0 && `(${items.length})`}
            </button>
          </div>
          <div style={{ display: "flex", gap: 14, paddingTop: 10, alignItems: "center" }}>
            <button onClick={toggleTheme} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`} style={{ background: "var(--color-bg-alt)", border: "1px solid var(--color-border)", borderRadius: "50%", width: 44, height: 44, cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {theme === "light" ? "🌙" : "☀️"}
            </button>
            {SOCIAL_LINKS.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                style={{ width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}
              >{s.icon}</a>
            ))}
          </div>
        </nav>
      )}
      <QuoteDrawer />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
