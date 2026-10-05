import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { newsPosts } from "../data/content";

const NEWS_IMAGES = [
  "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg",
  "https://oracsystems.co.zw/wp-content/uploads/2026/06/903b1b8f-8144-41c5-83b3-717f21c1c99a-min.jpg",
  "https://oracsystems.co.zw/wp-content/uploads/2026/06/3ee8c7eb-ca32-43ca-9de6-aa235830e1a7-min.jpg",
];

export default function News() {
  return (
    <>
      <PageBanner
        title="News & Updates"
        subtitle="Latest operational developments, project milestones, and capability expansions"
        image={PAGE_IMAGES.news}
      />

      <section className="section">
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 28 }}>
          {newsPosts.map((post, i) => (
            <article
              key={post.title}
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
              {/* Image */}
              <div style={{ height: 200, overflow: "hidden" }}>
                <img
                  src={NEWS_IMAGES[i % NEWS_IMAGES.length]}
                  alt={post.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.4s ease" }}
                  loading="lazy"
                  onError={(e) => { e.currentTarget.parentElement.style.display = "none"; }}
                />
              </div>

              <div style={{ padding: 24, flex: 1, display: "flex", flexDirection: "column" }}>
                <span style={{
                  fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1,
                  color: "var(--color-secondary)", marginBottom: 8,
                }}>
                  {post.date}
                </span>
                <h2 style={{ fontSize: 19, margin: "0 0 12px", lineHeight: 1.3 }}>{post.title}</h2>
                <p style={{ fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.6, margin: "0 0 20px", flexGrow: 1 }}>
                  {post.excerpt}
                </p>
                <Link to="/projects" style={{ color: "var(--color-primary)", fontWeight: 600, fontSize: 14 }}>
                  Read Details →
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* CTA */}
        <div className="container" style={{ marginTop: 48, textAlign: "center" }}>
          <p style={{ color: "var(--color-text-muted)", fontSize: 15, marginBottom: 16 }}>
            Stay updated on new projects, equipment, and service expansions.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/projects" className="btn btn-glow">View Project Portfolio</Link>
            <Link to="/contact" className="btn-outline">Contact Us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
