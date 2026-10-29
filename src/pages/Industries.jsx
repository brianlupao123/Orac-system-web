import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { industries, services, divisions } from "../data/content";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const INDUSTRY_IMAGES = {
  "Mining & Minerals Processing": "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP008.jpg",
  "Power Generation & Utilities": "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg",
  "Manufacturing & Industrial": "https://oracsystems.co.zw/wp-content/uploads/2025/03/Manufacturing-Of-Idler-Rollers-And-Frames.jpg",
  "Construction & Infrastructure": "https://oracsystems.co.zw/wp-content/uploads/2025/03/pavers.jpg",
  "Agriculture & Agro-processing": "https://oracsystems.co.zw/wp-content/uploads/2025/03/Conveyor-Systems-Design-Manufacture-Installations-And-Maintenance-Services.jpg",
  "Commercial & Residential Property": "https://oracsystems.co.zw/wp-content/uploads/2025/03/Plant-Maintenance-Service.jpg",
};

const INDUSTRY_DESCS = {
  "Mining & Minerals Processing": "Conveyor systems, TRU-TRAC trackers, laser alignment, wear lining, and heavy haulage for Zimbabwe's platinum, gold, and chrome mines.",
  "Power Generation & Utilities": "Conveyor belt overhaul, coal handling systems, fan balancing, structural steelwork, and heavy fabrication for power stations.",
  "Manufacturing & Industrial": "Precision 1200mm lathe turning, CNC plasma cutting, plate rolling, sandblasting, and SMPP fabrication for heavy processing plants.",
  "Construction & Infrastructure": "3D geometric pavers, Ready-Mix concrete (15–50+ MPa), steel reinforcement, civil earthworks, and precast modular housing.",
  "Agriculture & Agro-processing": "Heavy steel structures, irrigation pipework, storage silos, conveyor distribution systems, and bulk earthworks for commercial farms.",
  "Commercial & Residential Property": "Designer 3D pavers for driveways and corporate parks, Hwesa Homes precast modular units, and decorative precast boundary walling.",
};

export default function Industries() {
  return (
    <>
      <PageBanner
        pageId="industries"
        title="Industries We Serve"
        subtitle="End-to-End Engineering, Modern Construction & Logistics for Zimbabwe's Productive Sectors"
        image="https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP008.jpg"
      />

      {/* ── DIVISION OVERVIEW STRIP ─────────────────────────────── */}
      <section style={{ background: "var(--color-bg-alt)", padding: "20px 0", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container" style={{ display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--color-text-muted)", textTransform: "uppercase", letterSpacing: 0.8 }}>
            Core Operating Divisions:
          </span>
          {divisions.map((d, i) => (
            <Link
              key={d.id}
              to={`/services?div=${encodeURIComponent(d.title)}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 18px",
                borderRadius: 100,
                border: `1.5px solid ${i === 0 ? "var(--color-primary)" : i === 1 ? "#c99738" : "#2d3748"}`,
                fontSize: 13,
                fontWeight: 700,
                color: i === 0 ? "var(--color-primary)" : i === 1 ? "#c99738" : "#2d3748",
                background: "var(--color-bg)",
                transition: "all 0.2s ease",
              }}
            >
              {d.title}
            </Link>
          ))}
        </div>
      </section>

      {/* ── INDUSTRY CARDS (RUIJIE INDUSTRIAL SPEC STYLE) ────────── */}
      <section className="section">
        <div className="container">
          <div style={{ maxWidth: 800, marginBottom: 36 }}>
            <span style={{ color: "var(--color-primary)", fontWeight: 700, fontSize: 13, textTransform: "uppercase" }}>
              Tailored Engineering Solutions
            </span>
            <h2 style={{ fontSize: 28, margin: "6px 0 12px" }}>Industrial Sectors Supported</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: 15, lineHeight: 1.6 }}>
              Comprehensive engineering, structural fabrication, wear protection, and modern construction services adapted to Zimbabwe's demanding operational environments.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 28 }}>
          {industries.map((ind, idx) => {
            const list = services.filter((s) => s.industries.includes(ind));
            const img = INDUSTRY_IMAGES[ind];
            const desc = INDUSTRY_DESCS[ind];
            return (
              <div
                key={ind}
                className="glass"
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  borderTop: `4px solid ${idx % 2 === 0 ? "var(--color-primary)" : "#c99738"}`,
                  transition: "all 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-6px)";
                  e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.08)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "none";
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.04)";
                }}
              >
                {/* Industry visual header */}
                {img && (
                  <div style={{ height: 180, overflow: "hidden", position: "relative" }}>
                    <img
                      src={img}
                      alt={ind}
                      style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }}
                      loading="lazy"
                      className="card-img"
                      onError={(e) => { e.currentTarget.style.display = "none"; }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        bottom: 10,
                        left: 12,
                        background: "rgba(10, 22, 40, 0.8)",
                        backdropFilter: "blur(6px)",
                        color: "white",
                        fontSize: 10.5,
                        fontWeight: 800,
                        letterSpacing: 0.8,
                        textTransform: "uppercase",
                        padding: "3px 10px",
                        borderRadius: 100,
                      }}
                    >
                      Pillar Sector 0{idx + 1}
                    </div>
                  </div>
                )}

                <div style={{ padding: "24px 22px", flex: 1, display: "flex", flexDirection: "column" }}>
                  <h3 style={{ fontSize: 20, margin: "0 0 10px", fontWeight: 700, color: "var(--color-text)" }}>
                    {ind}
                  </h3>

                  <p style={{ fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.55, margin: "0 0 18px" }}>
                    {desc || "Integrated engineering, construction, and logistics solutions."}
                  </p>

                  {/* Scannable Ruijie-Style Capability Chips */}
                  <div style={{ marginBottom: 22 }}>
                    <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, color: "var(--color-primary)", fontWeight: 800, display: "block", marginBottom: 8 }}>
                      Key Capabilities ({list.length} services):
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {list.slice(0, 4).map((s) => (
                        <span
                          key={s.id}
                          style={{
                            fontSize: 11.5,
                            fontWeight: 600,
                            background: "rgba(1, 70, 139, 0.08)",
                            color: "var(--color-primary)",
                            padding: "4px 10px",
                            borderRadius: 100,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <CheckCircle2 size={11} /> {s.title.length > 28 ? s.title.substring(0, 28) + "..." : s.title}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ marginTop: "auto", paddingTop: 16, borderTop: "1px solid rgba(0,0,0,0.06)", display: "flex", gap: 10, alignItems: "center" }}>
                    <Link
                      to={`/services?industry=${encodeURIComponent(ind)}`}
                      className="btn"
                      style={{
                        flex: 1,
                        textAlign: "center",
                        padding: "10px 16px",
                        fontSize: 13,
                        borderRadius: 100,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 6,
                      }}
                    >
                      Capabilities <ArrowRight size={13} />
                    </Link>
                    <Link
                      to="/quote"
                      className="btn-outline"
                      style={{
                        padding: "10px 18px",
                        fontSize: 13,
                        borderRadius: 100,
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                      }}
                    >
                      Quote
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ─────────────────────────────────────────── */}
      <section
        style={{
          background: "linear-gradient(135deg, #0a1628 0%, #1c2b42 100%)",
          color: "white",
          padding: "70px 24px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", top: "50%", left: "50%", width: "80%", height: "80%", transform: "translate(-50%, -50%)", background: "radial-gradient(circle, rgba(58,134,192,0.18) 0%, transparent 60%)", pointerEvents: "none" }} />
        <div className="container" style={{ maxWidth: 760, position: "relative", zIndex: 10 }}>
          <h2 style={{ color: "white", fontSize: "clamp(26px, 3.5vw, 34px)", margin: "0 0 14px", fontWeight: 700 }}>
            Don't See Your Specific Industry Requirement?
          </h2>
          <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 16, margin: "0 auto 30px", maxWidth: 640, lineHeight: 1.6 }}>
            Our fabrication plant in Bluffhill and mobile technical teams customize SMPP, conveyor, and precast engineering solutions for operations across Zimbabwe.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/survey" className="btn btn-glow" style={{ padding: "14px 32px", fontSize: 14, borderRadius: 100 }}>
              Book an On-Site Audit
            </Link>
            <Link to="/contact" className="btn-outline" style={{ borderColor: "rgba(255,255,255,0.4)", color: "white", padding: "14px 28px", fontSize: 14, borderRadius: 100 }}>
              Contact Technical Directorate
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
