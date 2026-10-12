import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { newsPosts } from "../data/content";
import { getPosts } from "../data/cmsStore";
import LikeButton from "../components/cms/LikeButton";
import CommentSection from "../components/cms/CommentSection";
import { MessageSquare } from "lucide-react";

const NEWS_IMAGES = [
  "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg",
  "https://oracsystems.co.zw/wp-content/uploads/2026/06/903b1b8f-8144-41c5-83b3-717f21c1c99a-min.jpg",
  "https://oracsystems.co.zw/wp-content/uploads/2026/06/3ee8c7eb-ca32-43ca-9de6-aa235830e1a7-min.jpg",
];

export default function News() {
  const [postsList, setPostsList] = useState([]);
  const [activeCommentId, setActiveCommentId] = useState(null);

  useEffect(() => {
    const list = getPosts();
    setPostsList(list.length > 0 ? list : newsPosts);
  }, []);

  return (
    <>
      <PageBanner
        pageId="news"
        title="News & Updates"
        subtitle="Latest operational developments, project milestones, and capability expansions"
        image={PAGE_IMAGES.news}
      />

      <section className="section" style={{ background: "var(--color-bg-alt)" }}>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 32 }}>
          {postsList.map((post, i) => {
            const postId = post.id || `post-${i + 1}`;
            return (
              <article
                key={postId}
                className="glass"
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  transition: "all 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-6px)";
                  e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.08)";
                  const img = e.currentTarget.querySelector("img");
                  if (img) img.style.transform = "scale(1.05)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "none";
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.04)";
                  const img = e.currentTarget.querySelector("img");
                  if (img) img.style.transform = "none";
                }}
              >
                {/* Image */}
                <div style={{ height: 220, overflow: "hidden" }}>
                  <img
                    src={post.image || NEWS_IMAGES[i % NEWS_IMAGES.length]}
                    alt={post.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.6s ease" }}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.parentElement.style.display = "none";
                    }}
                  />
                </div>

                <div style={{ padding: "24px 20px", flex: 1, display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: 1,
                        color: "var(--color-primary)",
                      }}
                    >
                      {post.date}
                    </span>
                    {post.category && (
                      <span className="tag" style={{ fontSize: 10, borderRadius: 100 }}>
                        {post.category}
                      </span>
                    )}
                  </div>

                  <h2 style={{ fontSize: 20, margin: "0 0 10px", lineHeight: 1.35, fontWeight: 700 }}>{post.title}</h2>
                  <p style={{ fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.6, margin: "0 0 20px", flexGrow: 1 }}>
                    {post.excerpt}
                  </p>

                  {/* Engagement Bar */}
                  <div style={{ borderTop: "1px solid rgba(0,0,0,0.06)", paddingTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <LikeButton targetId={postId} initialCount={post.likes || 8} type="post" />

                    <button
                      type="button"
                      onClick={() => setActiveCommentId(activeCommentId === postId ? null : postId)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--color-primary)",
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: "pointer",
                        padding: 0,
                        display: "flex",
                        alignItems: "center",
                        gap: 5,
                      }}
                    >
                      <MessageSquare size={14} /> {activeCommentId === postId ? "Hide Discussion" : "Comments"}
                    </button>
                  </div>

                  {activeCommentId === postId && (
                    <CommentSection targetId={postId} title="Discussion & Inquiries" />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section style={{ 
        background: "linear-gradient(135deg, #0a1628 0%, #1c2b42 100%)", 
        color: "white", 
        padding: "80px 24px", 
        textAlign: "center",
        position: "relative",
        overflow: "hidden"
      }}>
        {/* Subtle radial glow */}
        <div style={{ position: "absolute", top: "50%", left: "50%", width: "80%", height: "80%", transform: "translate(-50%, -50%)", background: "radial-gradient(circle, rgba(58,134,192,0.15) 0%, transparent 60%)", pointerEvents: "none" }}></div>
        
        <div className="container" style={{ maxWidth: 800, position: "relative", zIndex: 10 }}>
          <h2 style={{ fontSize: "clamp(28px, 4vw, 36px)", margin: "0 0 16px", fontWeight: 700, letterSpacing: -0.5 }}>
            Stay Updated on Our Operations
          </h2>
          <p style={{ opacity: 0.8, fontSize: 16, margin: "0 auto 32px", maxWidth: 600, lineHeight: 1.6 }}>
            Stay updated on new projects, capital equipment acquisitions, and service expansions across Zimbabwe.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/projects" className="btn btn-glow" style={{ padding: "14px 32px", fontSize: 15, borderRadius: 100, background: "var(--color-primary)", color: "white", border: "none", boxShadow: "0 4px 15px rgba(58,134,192,0.4)" }}>View Project Portfolio</Link>
            <Link to="/contact" className="btn-outline" style={{ padding: "14px 32px", fontSize: 15, borderRadius: 100, borderColor: "rgba(255,255,255,0.3)", color: "white" }}>Contact Us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
