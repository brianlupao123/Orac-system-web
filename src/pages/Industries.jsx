import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { industries, services, divisions } from "../data/content";

const INDUSTRY_IMAGES = {
  "Mining & Minerals Processing": "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP008.jpg",
  "Power Generation & Utilities": "https://oracsystems.co.zw/wp-content/uploads/2026/06/fcb720e7-e93d-48de-b8c5-ee8267006298-min-768x512.jpg",
  "Manufacturing & Industrial": "https://oracsystems.co.zw/wp-content/uploads/2025/03/Manufacturing-Of-Idler-Rollers-And-Frames.jpg",
  "Construction & Infrastructure": "https://oracsystems.co.zw/wp-content/uploads/2026/06/ChatGPT-Image-May-27-2026-08_53_09-AM-min.jpg",
  "Agriculture & Agro-processing": "https://oracsystems.co.zw/wp-content/uploads/2026/06/ChatGPT-Image-May-27-2026-08_55_45-AM-min-768x615.jpg",
  "Commercial & Residential Property": "https://oracsystems.co.zw/wp-content/uploads/2026/06/ChatGPT-Image-Jun-1-2026-12_53_51-PM-min.jpg",
};

const INDUSTRY_DESCS = {
  "Mining & Minerals Processing": "Conveyor systems, TRU-TRAC products, precision alignment, wear lining, plant maintenance, crane hire, and haulage for Zimbabwe's platinum, gold, chrome, and coal mines.",
  "Power Generation & Utilities": "Conveyor belt overhaul, coal handling systems, fan balancing, structural steelwork, and heavy fabrication for power stations and utility infrastructure.",
  "Manufacturing & Industrial": "Precision machining, CNC plasma cutting, plate rolling, sandblasting, corrosion protection, and SMPP fabrication for factories and processing plants.",
  "Construction & Infrastructure": "3D geometric pavers, Ready-Mix concrete (15–50+ MPa), steel reinforcement, civil earthworks, road surfacing, and precast modular housing solutions.",
  "Agriculture & Agro-processing": "Steel structures, irrigation pipework, storage silos, conveyor systems, equipment hire, and bulk earthworks for farms and agro-processing plants.",
  "Commercial & Residential Property": "Orac Pavers for driveways, parking, walkways, and landscaping. Hwesa Homes precast modular units. Boundary walling, retaining blocks, and decorative precast products.",
};

export default function Industries() {
  return (
    <>
      <PageBanner title="Industries We Serve" subtitle="End-to-end engineering, construction, and logistics for 6 key sectors across Zimbabwe" />

      {/* ── DIVISION OVERVIEW STRIP ─────────────────────────────── */}
      <section style={{ background: "var(--color-bg-alt)", padding: "24px 0", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container" style={{ display: "flex", justifyContent: "center", gap: 32, flexWrap: "wrap" }}>
          {divisions.map((d, i) => (
            <Link
              key={d.id}
              to={`/services?div=${encodeURIComponent(d.title)}`}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "8px 18px", borderRadius: 100,
                border: `2px solid ${i === 0 ? "var(--color-primary)" : i === 1 ? "#c99738" : "#2d3748"}`,
                fontSize: 13, fontWeight: 600, color: i === 0 ? "var(--color-primary)" : i === 1 ? "#c99738" : "#2d3748",
                transition: "all 0.2s",
              }}
            >
              {d.title}
            </Link>
          ))}
        </div>
      </section>

      {/* ── INDUSTRY CARDS ──────────────────────────────────────── */}
      <section className="section">
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 28 }}>
          {industries.map((ind) => {
            const list = services.filter((s) => s.industries.includes(ind));
            const img = INDUSTRY_IMAGES[ind];
            const desc = INDUSTRY_DESCS[ind];
            return (
              <div
                key={ind}
                className="card-hover"
                style={{
                  background: "white",
                  borderRadius: "var(--radius)",
                  overflow: "hidden",
                  border: "1px solid var(--color-border)",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                {/* Industry hero image */}
                {img && (
                  <div style={{ height: 180, overflow: "hidden", position: "relative" }}>
                    <img
                      src={img}
                      alt={ind}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      loading="lazy"
                      onError={(e) => { e.currentTarget.style.display = "none"; }}
                    />
                    <div style={{
                      position: "absolute", bottom: 0, left: 0, right: 0,
                      background: "linear-gradient(transparent, rgba(0,0,0,0.6))",
                      padding: "30px 20px 14px",
                    }}>
                      <h3 style={{ color: "white", margin: 0, fontSize: 19 }}>{ind}</h3>
                    </div>
                  </div>
                )}

                <div style={{ padding: 22, flex: 1, display: "flex", flexDirection: "column" }}>
                  {!img && <h3 style={{ fontSize: 19, margin: "0 0 10px" }}>{ind}</h3>}

                  <p style={{ fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.55, margin: "0 0 16px" }}>
                    {desc || "Integrated engineering, construction, and logistics solutions."}
                  </p>

                  <strong style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5, color: "#4a5568", marginBottom: 8 }}>
                    {list.length} applicable services:
                  </strong>
                  <ul style={{ fontSize: 13, color: "var(--color-text-muted)", paddingLeft: 18, margin: "0 0 20px", lineHeight: 1.6, listStyle: "disc" }}>
                    {list.slice(0, 6).map((s) => (
                      <li key={s.id}>{s.title}</li>
                    ))}
                    {list.length > 6 && <li style={{ fontStyle: "italic" }}>+{list.length - 6} more...</li>}
                  </ul>

                  <div style={{ marginTop: "auto", display: "flex", gap: 10 }}>
                    <Link
                      to={`/services?industry=${encodeURIComponent(ind)}`}
                      className="btn"
                      style={{ flex: 1, textAlign: "center", padding: "10px 16px", fontSize: 13 }}
                    >
                      View Services
                    </Link>
                    <Link
                      to="/quote"
                      className="btn-outline"
                      style={{ flex: 1, textAlign: "center", padding: "10px 16px", fontSize: 13 }}
                    >
                      Get a Quote
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── BOTTOM CTA ─────────────────────────────────────────── */}
      <section style={{ background: "var(--color-primary-dark)", color: "white", padding: "48px 24px", textAlign: "center" }}>
        <div className="container" style={{ maxWidth: 700 }}>
          <h2 style={{ color: "white", fontSize: 26, margin: "0 0 12px" }}>
            Don't See Your Industry Listed?
          </h2>
          <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 15, margin: "0 0 20px" }}>
            Our engineering and construction capabilities apply across all industrial sectors. Contact us to discuss your specific requirements.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/survey" className="btn btn-glow" style={{ padding: "12px 26px" }}>Book a Site Survey</Link>
            <Link to="/contact" className="btn-outline" style={{ borderColor: "white", color: "white", padding: "12px 24px" }}>Contact Us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
