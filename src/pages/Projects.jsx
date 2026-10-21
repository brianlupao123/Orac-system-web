import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { caseStudies } from "../data/content";
import { getProjects } from "../data/cmsStore";
import EngagementBar from "../components/cms/EngagementBar";
import CommentSection from "../components/cms/CommentSection";
import CapabilityAdModal from "../components/CapabilityAdModal";
import { MapPin } from "lucide-react";

export default function Projects() {
  const [projectsList, setProjectsList] = useState([]);
  const [activeCommentId, setActiveCommentId] = useState(null);
  const [selectedAdProject, setSelectedAdProject] = useState(null);

  useEffect(() => {
    const list = getProjects();
    setProjectsList(list.length > 0 ? list : caseStudies);
  }, []);

  // Smooth scroll to targeted project if URL has #hash
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const id = window.location.hash;
      const el = document.querySelector(id);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.style.borderColor = "var(--color-primary)";
          el.style.boxShadow = "0 0 0 2px var(--color-primary)";
          setTimeout(() => {
            el.style.boxShadow = "";
          }, 2000);
        }, 350);
      }
    }
  }, [projectsList]);

  return (
    <>
      <PageBanner
        pageId="projects"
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
              major contracts executed across Zimbabwe's mining, power generation, and processing operations.
            </p>
          </div>

          {/* ── FEATURED VIDEO ──────────────────────────────────── */}
          <div style={{ marginBottom: 48, borderRadius: "var(--radius)", overflow: "hidden", background: "#000", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", aspectRatio: "16/9" }}>
            <iframe 
              width="100%" 
              height="100%" 
              src="https://www.youtube.com/embed/listType=user_uploads&list=UCGI1teERVbIS0bXV6A74slQ" 
              title="Wear resistant lining" 
              frameBorder="0" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
              style={{ display: "block" }}
            ></iframe>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 28 }}>
            {projectsList.map((c) => {
              const projectId = c.id || `proj-${c.client ? c.client.toLowerCase().replace(/[^a-z0-9]/g, "-") : "contract"}`;
              return (
                <article
                  key={projectId}
                  id={projectId}
                  className="glass"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    padding: "24px 20px",
                    borderRadius: 16,
                    borderTop: "4px solid var(--color-primary)",
                    transition: "all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)",
                    overflow: "hidden",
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
                    <div style={{ margin: "-24px -20px 18px", height: 200, overflow: "hidden", position: "relative" }}>
                      <img
                        src={c.image}
                        alt={c.title}
                        loading="lazy"
                        style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }}
                        className="card-img"
                      />
                      <div
                        style={{
                          position: "absolute",
                          bottom: 10,
                          left: 12,
                          background: "rgba(10, 22, 40, 0.75)",
                          backdropFilter: "blur(6px)",
                          color: "white",
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: 0.8,
                          textTransform: "uppercase",
                          padding: "3px 10px",
                          borderRadius: 100,
                        }}
                      >
                        {c.sector || "Mining & Infrastructure"}
                      </div>
                    </div>
                  )}

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <span style={{ fontSize: 12, color: "var(--color-primary)", fontWeight: 800, textTransform: "uppercase", letterSpacing: 0.8 }}>
                      {c.client}
                    </span>
                    {c.location && (
                      <span style={{ fontSize: 11, color: "var(--color-text-muted)", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 3 }}>
                        <MapPin size={12} color="var(--color-primary)" /> {c.location}
                      </span>
                    )}
                  </div>

                  <h3 style={{ fontSize: 18, margin: "0 0 10px", fontWeight: 700, lineHeight: 1.3 }}>
                    {c.title}
                  </h3>

                  <p style={{ fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: 16 }}>
                    {c.summary}
                  </p>

                  {c.result && (
                    <div style={{ marginBottom: 16, background: "rgba(1, 70, 139, 0.05)", padding: "10px 14px", borderRadius: 8, borderLeft: "3px solid var(--color-primary)" }}>
                      <strong style={{ display: "block", fontSize: 11, textTransform: "uppercase", color: "var(--color-primary)", fontWeight: 800 }}>
                        Verified Outcome:
                      </strong>
                      <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--color-text)", fontWeight: 500 }}>{c.result}</p>
                    </div>
                  )}

                  {/* Reusable B2B Engagement Toolbar (Like + Social Share + Comments + Capability Brief Ad) */}
                  <EngagementBar
                    targetId={projectId}
                    title={`${c.title} — ${c.client}`}
                    summary={c.summary}
                    client={c.client}
                    type="project"
                    initialLikes={c.likes || 14}
                    commentsOpen={activeCommentId === projectId}
                    onToggleComments={() => setActiveCommentId(activeCommentId === projectId ? null : projectId)}
                    onOpenAd={() => setSelectedAdProject(c)}
                    adButtonLabel="Capability Brief"
                  />

                  {/* Expandable comments for this project */}
                  {activeCommentId === projectId && (
                    <div style={{ marginTop: 14 }}>
                      <CommentSection targetId={projectId} title={`Technical Discussion — ${c.client}`} />
                    </div>
                  )}
                </article>
              );
            })}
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
            <div style={{ position: "absolute", top: "50%", left: "50%", width: "80%", height: "80%", transform: "translate(-50%, -50%)", background: "radial-gradient(circle, rgba(58,134,192,0.2) 0%, transparent 60%)", pointerEvents: "none" }}></div>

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

      {/* Industrial Capability Brief Modal (Marketing Ad Showcase) */}
      {selectedAdProject && (
        <CapabilityAdModal
          item={selectedAdProject}
          type="project"
          onClose={() => setSelectedAdProject(null)}
        />
      )}
    </>
  );
}
