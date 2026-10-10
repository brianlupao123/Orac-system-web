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
              major contracts executed across Zimbabweâ€™s mining, power generation, and processing operations.
            </p>
          </div>

          {/* â”€â”€ FEATURED VIDEO â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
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
                className="glass"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  padding: "32px 28px",
                  borderRadius: 16,
                  borderTop: "4px solid var(--color-primary)",
                  transition: "all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-6px)";
                  e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.08)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "none";
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(0, 0, 0, 0.04)";
                }}
              >
                {c.image && (
                  <div style={{ margin: "-32px -28px 24px", height: 220, overflow: "hidden", borderRadius: "16px 16px 0 0" }}>
                    <img src={c.image} alt={c.title} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }} className="card-img" / loading="lazy">
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>

                  <span className="tag" style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.5, borderRadius: 100 }}>
                    {c.sector}
                  </span>
                  <span style={{ fontSize: 12, color: "var(--color-text-muted)", fontWeight: 600 }}>ðŸ“ {c.location}</span>
                </div>

                <h3 style={{ fontSize: 22, margin: "0 0 6px", fontWeight: 700 }}>{c.client}</h3>
                <h4 style={{ fontSize: 16, color: "var(--color-primary)", margin: "0 0 16px", fontWeight: 700 }}>
                  {c.title}
                </h4>

                <p style={{ fontSize: 15, color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: 24 }}>
                  {c.summary}
                </p>

                {c.scope && c.scope.length > 0 && (
                  <div style={{ background: "rgba(0,0,0,0.03)", padding: "16px", borderRadius: 8, border: "1px solid var(--color-border)", marginBottom: 20 }}>
                    <strong style={{ display: "block", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, color: "var(--color-text)", marginBottom: 8, fontWeight: 700 }}>
                      Key Scope of Delivery:
                    </strong>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                      {c.scope.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div style={{ marginTop: "auto", borderTop: "1px solid var(--color-border)", paddingTop: 16 }}>
                  <strong style={{ display: "block", fontSize: 12, textTransform: "uppercase", color: "var(--color-primary)", fontWeight: 700, letterSpacing: 0.5 }}>
                    Outcome &amp; Impact:
                  </strong>
                  <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--color-text)", lineHeight: 1.5, fontWeight: 500 }}>{c.result}</p>
                </div>
              </article>
            ))}
          </div>

          <div
            style={{
              marginTop: 64,
              background: "linear-gradient(135deg, #0a1628 0%, #1c2b42 100%)",
              color: "white",
              padding: "60px 32px",
              borderRadius: 24,
              textAlign: "center",
              position: "relative",
              overflow: "hidden",
              boxShadow: "0 20px 40px rgba(0,0,0,0.15)"
            }}
          >
            {/* Subtle radial glow */}
            <div style={{ position: "absolute", top: "50%", left: "50%", width: "100%", height: "100%", transform: "translate(-50%, -50%)", background: "radial-gradient(circle, rgba(58,134,192,0.2) 0%, transparent 60%)", pointerEvents: "none" }}></div>

            <div style={{ position: "relative", zIndex: 10 }}>
              <h3 style={{ fontSize: "clamp(24px, 3vw, 32px)", margin: "0 0 12px", fontWeight: 700, letterSpacing: -0.5 }}>Have a Turnkey Project or Shutdown Requirement?</h3>
              <p style={{ opacity: 0.85, fontSize: 16, maxWidth: 650, margin: "0 auto 32px", lineHeight: 1.6 }}>
                Our engineering, construction, and heavy rigging teams are ready to mobilize to your site with complete in-house equipment and certified SHEQ compliance.
              </p>
              <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
                <Link to="/quote" className="btn btn-glow" style={{ padding: "14px 28px", fontSize: 15, borderRadius: 100, background: "var(--color-primary)", color: "white", border: "none", boxShadow: "0 4px 15px rgba(58,134,192,0.4)" }}>
                  Request a Formal Project Proposal
                </Link>
                <Link to="/contact" className="btn-outline" style={{ padding: "14px 28px", fontSize: 15, borderRadius: 100, borderColor: "rgba(255,255,255,0.3)", color: "white" }}>
                  Contact Technical Directorate
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

