import { Link } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { IMG, newsPosts } from "../data/content";
import EngagementBar from "../components/cms/EngagementBar";
import { useHashHighlight } from "../utils/useHashHighlight";

// In the same order as the posts: fleet, pavers, conveyor products.
const FALLBACK_IMAGES = [IMG.logistics, IMG.pavers, IMG.conveyorSystems];

export default function News() {
  useHashHighlight();

  return (
    <>
      <PageBanner
        title="News & Updates"
        subtitle="Latest operational developments, project milestones, and capability expansions"
        image={PAGE_IMAGES.news}
      />

      <section className="section section-alt">
        <div className="container card-grid">
          {newsPosts.map((post, i) => {
            const id = `post-${i + 1}`;
            return (
              <article key={id} id={id} className="glass content-card">
                <div className="content-card-image">
                  <img src={post.image || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length]} alt="" loading="lazy" className="card-img" />
                </div>
                <div className="content-card-body">
                  <div className="content-card-meta">
                    <strong>{post.date}</strong>
                  </div>
                  <h2>{post.title}</h2>
                  <p>{post.excerpt}</p>
                  <EngagementBar targetId={id} title={post.title} summary={post.excerpt} type="post" />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="cta-panel">
        <div className="container">
          <h2>Talk to our team</h2>
          <p>Ask about engineering work, a planned shutdown or equipment specifications.</p>
          <div className="cta-actions">
            <Link to="/contact" className="btn btn-glow">Contact the Harare office</Link>
            <Link to="/services" className="btn-outline">Explore our services</Link>
          </div>
        </div>
      </section>
    </>
  );
}
