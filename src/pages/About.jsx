import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { overview, vision, mission, valueProps, divisions, stats, company } from "../data/content";

export default function About() {
  return (
    <>
      <PageBanner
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

          <div style={{ background: "var(--color-bg-alt)", padding: "32px", borderRadius: "var(--radius)", border: "1px solid var(--color-border)" }}>
            <h3 style={{ fontSize: 20, margin: "0 0 16px", color: "var(--color-primary)" }}>Company Profile Summary</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 14, fontSize: 14 }}>
              <li>
                <strong>Legal Name:</strong> {company.legalName} t/a {company.name}
              </li>
              <li>
                <strong>Incorporated:</strong> {company.founded} (Harare, Zimbabwe)
              </li>
              <li>
                <strong>Operating Footprint:</strong> 5+ Regional Sites &amp; Depots
              </li>
              <li>
                <strong>Core Focus:</strong> SMPP, Conveyors, Wear Protection, 3D Pavers, RMC Concrete &amp; Heavy Rigging
              </li>
              <li>
                <strong>Ownership:</strong> 100% Wholly Owned Zimbabwean Enterprise
              </li>
              <li>
                <strong>Strategic Partnerships:</strong> Official Distributor for TRU-TRAC Rollers (Pty) Ltd SA
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── STATS STRIP ─────────────────────────────────────────── */}
      <section style={{ background: "var(--color-primary)", color: "white", padding: "36px 0" }}>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24, textAlign: "center" }}>
          {stats.map((s) => (
            <div key={s.label}>
              <div style={{ fontSize: 36, fontWeight: 800, color: "white" }}>{s.value}</div>
              <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4 }}>{s.label}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>{s.detail}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── THREE OPERATING DIVISIONS ───────────────────────────── */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 700, margin: "0 auto 36px" }}>
            <h2 style={{ fontSize: 28, margin: "0 0 10px" }}>Three Divisions. One Integrated Delivery Model.</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: 15 }}>
              By integrating mechanical fabrication with civil construction and company-owned heavy logistics, 
              we eliminate third-party delays on complex industrial projects.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
            {divisions.map((d, idx) => (
              <div key={d.id} className="card" style={{ padding: 24, borderTop: `4px solid ${idx === 0 ? "var(--color-primary)" : idx === 1 ? "#c99738" : "#2d3748"}` }}>
                <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--color-text-muted)" }}>
                  Pillar 0{idx + 1}
                </span>
                <h3 style={{ fontSize: 19, margin: "6px 0 10px" }}>{d.title}</h3>
                <p style={{ fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: 14 }}>
                  {d.text}
                </p>
                <Link to={`/services?div=${encodeURIComponent(d.title)}`} style={{ color: "var(--color-primary)", fontWeight: 600, fontSize: 13 }}>
                  Explore Capabilities →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CAPITAL EQUIPMENT INFRASTRUCTURE ───────────────────── */}
      <section className="section section-alt">
        <div className="container">
          <div style={{ maxWidth: 750, margin: "0 auto 32px", textAlign: "center" }}>
            <span style={{ color: "var(--color-primary)", fontWeight: 700, fontSize: 13, textTransform: "uppercase" }}>
              Workshop &amp; Technical Capacity
            </span>
            <h2 style={{ fontSize: 26, margin: "6px 0 10px" }}>Heavy Capital Equipment &amp; Tooling</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: 14 }}>
              To maintain absolute control over quality, tolerances, and turnaround times, our Harare facilities boast industrial-grade machinery:
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20 }}>
            <div style={{ background: "white", padding: 20, borderRadius: "var(--radius)", border: "1px solid var(--color-border)" }}>
              <h4 style={{ margin: "0 0 6px", color: "var(--color-primary)", fontSize: 16 }}>Heavy-Duty 1200mm Lathe</h4>
              <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                1200mm swing x 4m bed lathe for precision shaft turning, bearing seats, long rollers, and large-diameter pulley shafts.
              </p>
            </div>
            <div style={{ background: "white", padding: 20, borderRadius: "var(--radius)", border: "1px solid var(--color-border)" }}>
              <h4 style={{ margin: "0 0 6px", color: "var(--color-primary)", fontSize: 16 }}>CNC Plasma &amp; Rolling</h4>
              <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                Plasma profile cutting up to 30mm thickness and heavy plate rolling up to 20mm for chutes, hoppers, bins, and CIL tanks.
              </p>
            </div>
            <div style={{ background: "white", padding: 20, borderRadius: "var(--radius)", border: "1px solid var(--color-border)" }}>
              <h4 style={{ margin: "0 0 6px", color: "var(--color-primary)", fontSize: 16 }}>1500mm Vulcanizing Press</h4>
              <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                Hot and cold vulcanizing presses supporting high-tension multi-ply and steel-cord conveyor belting up to 1500mm widths.
              </p>
            </div>
            <div style={{ background: "white", padding: 20, borderRadius: "var(--radius)", border: "1px solid var(--color-border)" }}>
              <h4 style={{ margin: "0 0 6px", color: "var(--color-primary)", fontSize: 16 }}>Fixturlaser Alignment</h4>
              <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                High-precision optical shaft alignment and in-situ dynamic fan balancing rigs to eliminate vibration and catastrophic mechanical wear.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── VISION & MISSION ───────────────────────────────────── */}
      <section className="section">
        <div className="container" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
          <div style={{ background: "var(--color-bg-alt)", padding: 28, borderRadius: "var(--radius)" }}>
            <h3 style={{ fontSize: 20, color: "var(--color-primary)", margin: "0 0 10px" }}>Our Vision</h3>
            <p style={{ color: "var(--color-text-muted)", fontSize: 14, lineHeight: 1.6, margin: 0 }}>{vision}</p>
          </div>
          <div style={{ background: "var(--color-bg-alt)", padding: 28, borderRadius: "var(--radius)" }}>
            <h3 style={{ fontSize: 20, color: "var(--color-primary)", margin: "0 0 10px" }}>Our Mission</h3>
            <p style={{ color: "var(--color-text-muted)", fontSize: 14, lineHeight: 1.6, margin: 0 }}>{mission}</p>
          </div>
        </div>
      </section>
    </>
  );
}
