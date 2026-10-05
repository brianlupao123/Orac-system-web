import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { caseStudies } from "../data/content";

export default function Projects() {
  return (
    <>
      <PageBanner
        title="Engineering & Infrastructure Projects"
        subtitle="Proven Delivery for Zimbabwe's Tier-One Mining & Heavy Industry Leaders"
        image={PAGE_IMAGES.projects}
      />

      <section className="section">
        <div className="container">
          <div style={{ maxWidth: 800, marginBottom: 36 }}>
            <span style={{ color: "var(--color-primary)", fontWeight: 700, fontSize: 13, textTransform: "uppercase" }}>
              Track Record of Excellence
            </span>
            <h2 style={{ fontSize: 28, margin: "6px 0 12px" }}>Major Project Contracts &amp; Client Engagements</h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: 15, lineHeight: 1.6 }}>
              Orac Systems has consistently performed complex tasks beyond expectations. Below is a portfolio of
              major contracts executed across Zimbabwe’s mining, power generation, and processing operations.
            </p>
          </div>

          {/* ── FEATURED VIDEO ────────────────────────────────────── */}
          <div style={{ marginBottom: 48, borderRadius: "var(--radius)", overflow: "hidden", background: "#000", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", aspectRatio: "16/9" }}>
            <iframe 
              width="100%" 
              height="100%" 
              src="https://www.youtube.com/embed?listType=user_uploads&list=UCGI1teERVbIS0bXV6A74slQ" 
              title="Wear resistant lining" 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
              style={{ display: "block" }}
            ></iframe>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 28 }}>
            {caseStudies.map((c) => (
              <article
                key={c.id}
                className="card"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  padding: 26,
                  borderTop: "3px solid var(--color-primary)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span className="tag" style={{ fontSize: 11 }}>
                    {c.sector}
                  </span>
                  <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>📍 {c.location}</span>
                </div>

                <h3 style={{ fontSize: 20, margin: "0 0 6px" }}>{c.client}</h3>
                <h4 style={{ fontSize: 15, color: "var(--color-primary)", margin: "0 0 12px", fontWeight: 600 }}>
                  {c.title}
                </h4>

                <p style={{ fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: 16 }}>
                  {c.summary}
                </p>

                {c.scope && c.scope.length > 0 && (
                  <div style={{ background: "var(--color-bg-alt)", padding: "12px 16px", borderRadius: 6, marginBottom: 16 }}>
                    <strong style={{ display: "block", fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5, color: "#4a5568", marginBottom: 6 }}>
                      Key Scope of Delivery:
                    </strong>
                    <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                      {c.scope.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div style={{ marginTop: "auto", borderTop: "1px solid var(--color-border)", paddingTop: 14 }}>
                  <strong style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "var(--color-primary)" }}>
                    Outcome &amp; Impact:
                  </strong>
                  <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--color-text)" }}>{c.result}</p>
                </div>
              </article>
            ))}
          </div>

          <div
            style={{
              marginTop: 48,
              background: "var(--color-bg-alt)",
              padding: "32px",
              borderRadius: "var(--radius)",
              textAlign: "center",
            }}
          >
            <h3 style={{ fontSize: 22, margin: "0 0 8px" }}>Have a Turnkey Project or Shutdown Requirement?</h3>
            <p style={{ color: "var(--color-text-muted)", fontSize: 14, maxWidth: 600, margin: "0 auto 20px" }}>
              Our engineering, construction, and heavy rigging teams are ready to mobilize to your site with complete in-house equipment and certified SHEQ compliance.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <Link to="/quote" className="btn">
                Request a Formal Project Proposal
              </Link>
              <Link to="/contact" className="btn-outline">
                Contact Technical Directorate
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
