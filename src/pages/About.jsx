import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { overview, vision, mission, valueProps, divisions, stats, company } from "../data/content";

export default function About() {
  return (
    <>
      <PageBanner
        pageId="about"
        title="About Orac Systems"
        subtitle="Two Decades of Engineering Precision & Modern Construction Leadership in Zimbabwe"
        image={PAGE_IMAGES.about}
      />

      {/* ── COMPANY OVERVIEW ────────────────────────────────────── */}
      <section className="section">
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 40, alignItems: "center" }}>
          <div>
            <span style={{ color: "var(--color-primary)", fontWeight: 700, fontSize: 13, textTransform: "uppercase" }}>
              Corporate Heritage
            </span>
            <h2 style={{ fontSize: 30, margin: "8px 0 16px" }}>Built in Zimbabwe. Trusted by Industry.</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: 15, lineHeight: 1.7, marginBottom: 16 }}>
              {overview}
            </p>
            <p style={{ color: "var(--color-text-muted)", fontSize: 15, lineHeight: 1.7 }}>
              Operating from our dedicated manufacturing base in Bluffhill Industrial Park, Harare, and supported by operational field bases in 
              Bulawayo, Zvishavane, Selous, and Ngezi, we eliminate foreign currency delays and supply chain bottlenecks through aggressive in-country value addition.
            </p>
          </div>

          <div className="glass" style={{ padding: "36px", borderRadius: 16 }}>
            <h3 style={{ fontSize: 22, margin: "0 0 20px", color: "var(--color-text)", fontWeight: 700 }}>Company Profile Summary</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 16, fontSize: 14 }}>
              <li style={{ borderBottom: "1px solid var(--color-border)", paddingBottom: 10 }}>
                <strong style={{ color: "var(--color-primary)" }}>Legal Name:</strong> <br/>{company.legalName} t/a {company.name}
              </li>
              <li style={{ borderBottom: "1px solid var(--color-border)", paddingBottom: 10 }}>
                <strong style={{ color: "var(--color-primary)" }}>Incorporated:</strong> <br/>{company.founded} (Harare, Zimbabwe)
              </li>
              <li style={{ borderBottom: "1px solid var(--color-border)", paddingBottom: 10 }}>
                <strong style={{ color: "var(--color-primary)" }}>Operating Footprint:</strong> <br/>5+ Regional Sites &amp; Depots
              </li>
              <li style={{ borderBottom: "1px solid var(--color-border)", paddingBottom: 10 }}>
                <strong style={{ color: "var(--color-primary)" }}>Core Focus:</strong> <br/>SMPP, Conveyors, Wear Protection, 3D Pavers, RMC Concrete &amp; Heavy Rigging
              </li>
              <li style={{ borderBottom: "1px solid var(--color-border)", paddingBottom: 10 }}>
                <strong style={{ color: "var(--color-primary)" }}>Ownership:</strong> <br/>100% Wholly Owned Zimbabwean Enterprise
              </li>
              <li>
                <strong style={{ color: "var(--color-primary)" }}>Strategic Partnerships:</strong> <br/>Official Distributor for TRU-TRAC Rollers (Pty) Ltd SA
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── STATS STRIP ─────────────────────────────────────────── */}
      <section style={{ background: "linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)", color: "white", padding: "48px 0" }}>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24, textAlign: "center" }}>
          {stats.map((s) => (
            <div key={s.label}>
              <div style={{ fontSize: 42, fontWeight: 800, color: "white" }}>{s.value}</div>
              <div style={{ fontSize: 15, fontWeight: 700, marginTop: 8, letterSpacing: 0.5 }}>{s.label}</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", marginTop: 4 }}>{s.detail}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── THREE OPERATING DIVISIONS ───────────────────────────── */}
      <section className="section" style={{ background: "var(--color-bg-alt)" }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 700, margin: "0 auto 48px" }}>
            <h2 style={{ fontSize: 32, margin: "0 0 12px", fontWeight: 700 }}>Three Divisions. One Integrated Delivery Model.</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: 16, lineHeight: 1.6 }}>
              By integrating mechanical fabrication with civil construction and company-owned heavy logistics, 
              we eliminate third-party delays on complex industrial projects.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 28 }}>
            {divisions.map((d, idx) => (
              <div key={d.id} className="glass" style={{ padding: "32px 28px", borderRadius: 16, borderTop: `4px solid ${idx === 0 ? "var(--color-primary)" : idx === 1 ? "#c99738" : "#2d3748"}`, transition: "all 0.3s ease" }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.boxShadow = "0 16px 32px rgba(0,0,0,0.06)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.04)"; }}
              >
                <span style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "var(--color-text-muted)", letterSpacing: 1.2 }}>
                  Pillar 0{idx + 1}
                </span>
                <h3 style={{ fontSize: 20, margin: "10px 0 12px", fontWeight: 700 }}>{d.title}</h3>
                <p style={{ fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: 20 }}>
                  {d.text}
                </p>
                <Link to={`/services?div=${encodeURIComponent(d.title)}`} style={{ color: "var(--color-primary)", fontWeight: 700, fontSize: 14, textDecoration: "none" }}>
                  Explore Capabilities →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CAPITAL EQUIPMENT INFRASTRUCTURE ───────────────────── */}
      <section className="section">
        <div className="container">
          <div style={{ maxWidth: 750, margin: "0 auto 40px", textAlign: "center" }}>
            <span style={{ color: "var(--color-primary)", fontWeight: 800, fontSize: 13, textTransform: "uppercase", letterSpacing: 1.2 }}>
              Workshop &amp; Technical Capacity
            </span>
            <h2 style={{ fontSize: 32, margin: "8px 0 12px", fontWeight: 700 }}>Heavy Capital Equipment &amp; Tooling</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: 15, lineHeight: 1.6 }}>
              To maintain absolute control over quality, tolerances, and turnaround times, our Harare facilities boast industrial-grade machinery:
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24 }}>
            <div className="glass" style={{ padding: "28px 24px", borderRadius: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(58,134,192,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, color: "var(--color-primary)" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M12 18v-6"/><path d="M8 15h8"/></svg>
              </div>
              <h4 style={{ margin: "0 0 10px", color: "var(--color-text)", fontSize: 18, fontWeight: 700 }}>Heavy-Duty 1200mm Lathe</h4>
              <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                1200mm swing x 4m bed lathe for precision shaft turning, bearing seats, long rollers, and large-diameter pulley shafts.
              </p>
            </div>
            <div className="glass" style={{ padding: "28px 24px", borderRadius: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(58,134,192,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, color: "var(--color-primary)" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" y1="22" x2="12" y2="12"/></svg>
              </div>
              <h4 style={{ margin: "0 0 10px", color: "var(--color-text)", fontSize: 18, fontWeight: 700 }}>CNC Plasma &amp; Rolling</h4>
              <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                Plasma profile cutting up to 30mm thickness and heavy plate rolling up to 20mm for chutes, hoppers, bins, and CIL tanks.
              </p>
            </div>
            <div className="glass" style={{ padding: "28px 24px", borderRadius: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(58,134,192,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, color: "var(--color-primary)" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>
              </div>
              <h4 style={{ margin: "0 0 10px", color: "var(--color-text)", fontSize: 18, fontWeight: 700 }}>1500mm Vulcanizing Press</h4>
              <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                Hot and cold vulcanizing presses supporting high-tension multi-ply and steel-cord conveyor belting up to 1500mm widths.
              </p>
            </div>
            <div className="glass" style={{ padding: "28px 24px", borderRadius: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(58,134,192,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, color: "var(--color-primary)" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m12 18-7-7 7-7"/><path d="M12 18v-8"/><path d="m5 11 7-7"/></svg>
              </div>
              <h4 style={{ margin: "0 0 10px", color: "var(--color-text)", fontSize: 18, fontWeight: 700 }}>Fixturlaser Alignment</h4>
              <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                High-precision optical shaft alignment and in-situ dynamic fan balancing rigs to eliminate vibration and catastrophic mechanical wear.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── VISION & MISSION ───────────────────────────────────── */}
      <section className="section" style={{ background: "linear-gradient(135deg, #0a1628 0%, #1c2b42 100%)", color: "white", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", width: "100%", height: "100%", transform: "translate(-50%, -50%)", background: "radial-gradient(circle, rgba(58,134,192,0.15) 0%, transparent 60%)", pointerEvents: "none" }}></div>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 32, position: "relative", zIndex: 10 }}>
          <div style={{ background: "rgba(255,255,255,0.05)", padding: "40px 32px", borderRadius: 24, border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(10px)" }}>
            <h3 style={{ fontSize: 24, color: "var(--color-primary)", margin: "0 0 16px", fontWeight: 700 }}>Our Vision</h3>
            <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 15, lineHeight: 1.7, margin: 0 }}>{vision}</p>
          </div>
          <div style={{ background: "rgba(255,255,255,0.05)", padding: "40px 32px", borderRadius: 24, border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(10px)" }}>
            <h3 style={{ fontSize: 24, color: "var(--color-primary)", margin: "0 0 16px", fontWeight: 700 }}>Our Mission</h3>
            <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 15, lineHeight: 1.7, margin: 0 }}>{mission}</p>
          </div>
        </div>
      </section>
    </>
  );
}
