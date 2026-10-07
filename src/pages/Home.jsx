import { Link } from "react-router-dom";
import { company, stats, divisions, keyClients, valueProps, newsPosts } from "../data/content";
import HeroSlider from "../components/HeroSlider";

export default function Home() {
  return (
    <>
      {/* ── HERO SLIDER (Portfolio-style with playlist sidebar) ── */}
      <HeroSlider />

      {/* ── METRIC STATS ────────────────────────────────────────── */}
      <section style={{ background: "white", borderBottom: "1px solid var(--color-border)", padding: "28px 0" }}>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
          {stats.map((s) => (
            <div key={s.label} className="card-hover" style={{ padding: "12px 16px", borderLeft: "3px solid var(--color-primary)" }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: "var(--color-primary)", lineHeight: 1 }}>{s.value}</div>
              <strong style={{ display: "block", fontSize: 14, margin: "6px 0 2px" }}>{s.label}</strong>
              <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>{s.detail}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── THREE OPERATING DIVISIONS ───────────────────────────── */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 760, margin: "0 auto 40px" }}>
            <span style={{ color: "var(--color-primary)", fontWeight: 700, fontSize: 13, textTransform: "uppercase", letterSpacing: 1 }}>
              Unified Turnkey Capabilities
            </span>
            <h2 style={{ fontSize: "clamp(24px, 3vw, 34px)", margin: "8px 0 12px" }}>
              Three Operating Divisions. One Integrated Delivery Model.
            </h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: 16 }}>
              Engineering capacity supported by modern construction solutions and single-source haulage logistics.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 28 }}>
            {divisions.map((d, index) => (
              <div
                key={d.id}
                className="glass"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  borderTop: `4px solid ${index === 0 ? "var(--color-primary)" : index === 1 ? "#c99738" : "#2d3748"}`,
                  padding: "32px 28px",
                  borderRadius: 16,
                  transition: "all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)",
                  position: "relative",
                  overflow: "hidden"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-6px) scale(1.02)";
                  e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.08)";
                  e.currentTarget.style.borderColor = "var(--color-primary)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "none";
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(0, 0, 0, 0.04)";
                  e.currentTarget.style.borderTopColor = index === 0 ? "var(--color-primary)" : index === 1 ? "#c99738" : "#2d3748";
                  e.currentTarget.style.borderBottomColor = "rgba(255, 255, 255, 0.6)";
                  e.currentTarget.style.borderLeftColor = "rgba(255, 255, 255, 0.6)";
                  e.currentTarget.style.borderRightColor = "rgba(255, 255, 255, 0.6)";
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 800, color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: 1.2 }}>
                  Division 0{index + 1}
                </div>
                <h3 style={{ fontSize: 22, margin: "10px 0 8px", fontWeight: 700 }}>{d.title}</h3>
                <p style={{ fontSize: 14, fontWeight: 600, color: "var(--color-primary)", margin: "0 0 16px" }}>
                  {d.subtitle}
                </p>
                <p style={{ fontSize: 15, color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: 24 }}>
                  {d.text}
                </p>

                <div style={{ marginTop: "auto" }}>
                  <strong style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5, color: "var(--color-text)", display: "block", marginBottom: 12 }}>
                    Key Capabilities:
                  </strong>
                  <ul style={{ margin: "0 0 24px", paddingLeft: 18, fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                    {d.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>

                  <Link to={`/services?div=${encodeURIComponent(d.title)}`} className="btn-outline" style={{ display: "block", textAlign: "center", padding: "12px 16px", fontSize: 14, borderRadius: 100 }}>
                    View Division Services →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TRUSTED CLIENTS STRIP ───────────────────────────────── */}
      <section style={{ background: "var(--color-bg-alt)", padding: "48px 0", borderTop: "1px solid var(--color-border)", borderBottom: "1px solid var(--color-border)", overflow: "hidden" }}>
        <div style={{ maxWidth: 1600, margin: "0 auto" }}>
          <p style={{ textAlign: "center", fontSize: 13, fontWeight: 800, textTransform: "uppercase", letterSpacing: 1.5, color: "var(--color-text-muted)", margin: "0 0 32px" }}>
            Trusted by Zimbabwe's Leading Mining &amp; Industrial Operators
          </p>
          <div className="partners-marquee">
            <div className="partners-track">
              {/* Duplicated 3 times to create a seamless infinite scrolling loop */}
              {[...keyClients, ...keyClients, ...keyClients, ...keyClients].map((client, i) => (
                <div key={`${client}-${i}`} className="marquee-item">
                  <div className="glass" style={{
                    padding: "20px 24px",
                    borderRadius: 12,
                    textAlign: "center",
                    fontWeight: 800,
                    fontSize: 15,
                    color: "var(--color-text)",
                    opacity: 0.85,
                    transition: "all 0.3s ease",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%"
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.opacity = 1; e.currentTarget.style.transform = "scale(1.05)"; e.currentTarget.style.borderColor = "var(--color-primary)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(58,134,192,0.15)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.opacity = 0.85; e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.6)"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(0, 0, 0, 0.04)"; }}
                  >
                    {client}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── HIGHLIGHTED VALUE PROPOSITIONS ───────────────────────── */}
      <section className="section">
        <div className="container">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 32, alignItems: "center" }}>
            <div>
              <span style={{ color: "var(--color-primary)", fontWeight: 700, fontSize: 13, textTransform: "uppercase" }}>
                Why Industry Partners Choose Orac
              </span>
              <h2 style={{ fontSize: 28, margin: "8px 0 16px" }}>
                In-Country Fabrication, Proven Track Record, Zero Logistics Delays
              </h2>
              <p style={{ color: "var(--color-text-muted)", fontSize: 15, lineHeight: 1.6, marginBottom: 20 }}>
                With dedicated production facilities in Bluffhill Industrial Park, specialized tooling including our 1200mm swing lathe, 
                and official distributorship for South Africa's TRU-TRAC bulk material handling solutions, Orac Systems protects your operational uptime.
              </p>
              <div style={{ display: "flex", gap: 12 }}>
                <Link to="/about" className="btn btn-glow">
                  About Our Infrastructure
                </Link>
                <Link to="/contact" className="btn-outline">
                  Regional Branches
                </Link>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {valueProps.map((vp) => (
                <div key={vp.title} className="card-hover" style={{ background: "white", padding: 20, borderRadius: "var(--radius)", border: "1px solid var(--color-border)" }}>
                  <h4 style={{ margin: "0 0 6px", fontSize: 15, color: "var(--color-primary)" }}>{vp.title}</h4>
                  <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.4 }}>{vp.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── LATEST NEWS & DEVELOPMENTS ──────────────────────────── */}
      <section className="section section-alt">
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 }}>
            <div>
              <span style={{ color: "var(--color-primary)", fontWeight: 700, fontSize: 13, textTransform: "uppercase" }}>
                News &amp; Updates
              </span>
              <h2 style={{ fontSize: 26, margin: "6px 0 0" }}>Latest Operational Developments</h2>
            </div>
            <Link to="/projects" style={{ color: "var(--color-primary)", fontWeight: 600, fontSize: 14 }}>
              View All Projects →
            </Link>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
            {newsPosts.map((post) => (
              <div key={post.title} className="card-hover" style={{ background: "white", padding: 22, borderRadius: "var(--radius)", display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 12, color: "var(--color-text-muted)", marginBottom: 6 }}>{post.date}</span>
                <h3 style={{ fontSize: 16, margin: "0 0 10px", lineHeight: 1.35 }}>{post.title}</h3>
                <p style={{ fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.5, margin: "0 0 14px", flexGrow: 1 }}>
                  {post.excerpt}
                </p>
                <Link to="/projects" style={{ color: "var(--color-primary)", fontWeight: 600, fontSize: 13 }}>
                  Read Details »
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ─────────────────────────────────────────── */}
      <section style={{ background: "var(--section-accent-bg)", color: "var(--section-accent-text)", padding: "50px 24px", textAlign: "center", transition: "background-color 0.3s ease, color 0.3s ease" }}>
        <div className="container" style={{ maxWidth: 750 }}>
          <h2 style={{ color: "var(--section-accent-text)", fontSize: 28, margin: "0 0 12px" }}>
            Ready to Plan Your Next Engineering, Paving, or Infrastructure Project?
          </h2>
          <p style={{ color: "var(--section-accent-text)", opacity: 0.85, fontSize: 15, margin: "0 0 24px" }}>
            Speak directly with our technical team in Harare, Bulawayo, Zvishavane, Selous, or Ngezi.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/quote" className="btn btn-glow" style={{ padding: "12px 28px", fontSize: 15, background: "var(--color-secondary)", color: "white" }}>
              Request a Formal Quote
            </Link>
            <Link to="/contact" className="btn-outline" style={{ borderColor: "var(--section-accent-text)", color: "var(--section-accent-text)", padding: "12px 24px", fontSize: 15 }}>
              Find a Regional Branch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
