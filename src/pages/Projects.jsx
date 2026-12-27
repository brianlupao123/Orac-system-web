import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { caseStudies } from "../data/content";
import EngagementBar from "../components/cms/EngagementBar";
import CapabilityBriefModal from "../components/CapabilityBriefModal";
import { useHashHighlight } from "../utils/useHashHighlight";

// Links shared before December 2026 used proj-1, proj-2... in this order.
const fromOldLink = (id) => {
  const match = /^proj-(\d+)$/.exec(id);
  return match ? caseStudies[Number(match[1]) - 1]?.id : id;
};

export default function Projects() {
  const [openProject, setOpenProject] = useState(null);
  const closeBrief = useCallback(() => setOpenProject(null), []);
  useHashHighlight(fromOldLink);

  return (
    <>
      <PageBanner
        title="Engineering & Infrastructure Projects"
        subtitle="Contracts across Zimbabwe's mining, power generation and processing operations"
        image={PAGE_IMAGES.projects}
      />

      <section className="section">
        <div className="container">
          <div className="section-intro">
            <span className="eyebrow">Project Track Record</span>
            <h2>Major Project Contracts &amp; Client Engagements</h2>
            <p>A portfolio of major contracts carried out across Zimbabwe's mining, power generation and processing operations.</p>
          </div>

          <div className="video-frame">
            <iframe
              src="https://www.youtube-nocookie.com/embed/videoseries?list=UUGI1teERVbIS0bXV6A74slQ"
              title="Videos from the Orac Systems YouTube channel"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          <div className="card-grid">
            {caseStudies.map((c) => (
              <article key={c.id} id={c.id} className="glass content-card content-card-accent">
                {c.image && (
                  <div className="content-card-image">
                    <img src={c.image} alt={c.title} loading="lazy" className="card-img" />
                    <span className="image-label">{c.sector}</span>
                  </div>
                )}
                <div className="content-card-body">
                  <div className="content-card-meta">
                    <strong>{c.client}</strong>
                    {c.location && (
                      <span>
                        <MapPin size={12} aria-hidden="true" /> {c.location}
                      </span>
                    )}
                  </div>
                  <h3>{c.title}</h3>
                  <p>{c.summary}</p>
                  <EngagementBar
                    targetId={c.id}
                    title={`${c.title} — ${c.client}`}
                    summary={c.summary}
                    client={c.client}
                    type="project"
                    onOpenBrief={() => setOpenProject(c)}
                  />
                </div>
              </article>
            ))}
          </div>

          <div className="cta-panel cta-panel-boxed">
            <h2>Have a project or shutdown coming up?</h2>
            <p>Tell us the scope and the site. Our engineering, construction and rigging teams will review it and come back to you.</p>
            <div className="cta-actions">
              <Link to="/quote" className="btn btn-glow">Request a quote</Link>
              <Link to="/contact" className="btn-outline">Contact us</Link>
            </div>
          </div>
        </div>
      </section>

      {openProject && <CapabilityBriefModal project={openProject} onClose={closeBrief} />}
    </>
  );
}
