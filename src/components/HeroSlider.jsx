import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

// Using reliable Unsplash images strictly related to Heavy Industry, Mining, and Engineering
export const SLIDES = [
  {
    image: "/assets/real-images/Plant-Maintenance-Service.jpg",
    badge: "Welcome",
    title: "Orac Systems\nEngineering",
    desc: "A globally competitive, heavy mechanical engineering solutions provider serving the mining, construction, and manufacturing sectors.",
    href: "/",
    ctaLabel: "Discover Orac"
  },
  {
    image: "/assets/real-images/3ee8c7eb-ca32-43ca-9de6-aa235830e1a7-min.jpg",
    badge: "About Us",
    title: "Over 20 Years of\nIndustrial Excellence",
    desc: "100% Zimbabwean owned. We are committed to building long-term partnerships through quality, safety, and operational excellence.",
    href: "/about",
    ctaLabel: "Read Our Story"
  },
  {
    image: "/assets/real-images/Conveyor-Systems-Design-Manufacture-Installations-And-Maintenance-Services.jpg",
    badge: "Services",
    title: "End-to-End\nMaintenance Solutions",
    desc: "Specialized shutdown teams, boilermaking, structural steel erection, and 24/7 plant support across sub-Saharan Africa.",
    href: "/services",
    ctaLabel: "View Services"
  },
  {
    image: "/assets/real-images/Manufacturing-Of-Idler-Rollers-And-Frames.jpg",
    badge: "News",
    title: "Latest Updates\n& Industry Insights",
    desc: "Stay informed with the latest milestones, product releases, and operational news from Orac Systems and TRU-TRAC.",
    href: "/news",
    ctaLabel: "Read News"
  },
  {
    image: "/assets/real-images/OSP008.jpg",
    badge: "Projects",
    title: "Proven Track Record\nIn Heavy Industry",
    desc: "Explore our portfolio of successful structural, mechanical, and civil engineering projects delivered on time and within budget.",
    href: "/projects",
    ctaLabel: "Explore Projects"
  },
  {
    image: "/assets/real-images/Shaft-Laser-Alignment-Services-1.jpg",
    badge: "Contact",
    title: "24/7 Support &\nTechnical Assistance",
    desc: "Connect with our engineering experts across Zimbabwe for rapid response, project consultations, and on-site support.",
    href: "/contact",
    ctaLabel: "Reach Our Team"
  },
  {
    image: "/assets/real-images/OSP004.jpg",
    badge: "Request Quote",
    title: "Ready to Start\nYour Next Project?",
    desc: "Request a detailed estimate for our engineering services, TRU-TRAC products, or plant maintenance solutions.",
    href: "/quote",
    ctaLabel: "Request Quote"
  }
];

// Matching images for inner page banners
export const PAGE_IMAGES = {
  about: SLIDES[1].image,
  services: SLIDES[2].image,
  news: SLIDES[3].image,
  projects: SLIDES[4].image,
  contact: SLIDES[5].image,
  quote: SLIDES[6].image,
};

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const total = SLIDES.length;
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => setCurrent((prev) => (prev + 1) % total), 8000);
    return () => clearTimeout(timerRef.current);
  }, [current, total]);

  const goNext = () => setCurrent((prev) => (prev + 1) % total);
  const goPrev = () => setCurrent((prev) => (prev - 1 + total) % total);

  return (
    <section className="hero-showcase" style={{ display: "block", position: "relative" }}>
      <div className="hero-display" style={{ width: "100%", height: "100%", position: "relative" }}>
        {SLIDES.map((slide, i) => (
          <div key={i} className={`hero-slide ${i === current ? "active" : ""}`}>
            {/* Background image */}
            <img
              src={slide.image}
              alt={slide.title.replace("\n", " ")}
              className="hero-slide-bg"
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
            />
            {/* Overlay that respects dark/light mode */}
            <div style={{
              position: "absolute", inset: 0, zIndex: 1,
              background: "var(--hero-overlay)",
            }} />
            {/* Content box */}
            <div className="container" style={{ position: "relative", zIndex: 2, height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div className="hero-slide-content-box">
                <span className="hero-slide-badge">{slide.badge}</span>
                <h1 className="hero-slide-title">
                  {slide.title.split("\n").map((line, j) => (
                    <span key={j} style={{ display: "block" }}>{line}</span>
                  ))}
                </h1>
                <p className="hero-slide-desc">{slide.desc}</p>
                <div className="hero-slide-actions">
                  <Link to={slide.href} className="btn">{slide.ctaLabel}</Link>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* ── Centered Far-Left/Right Arrows ── */}
        <div className="hero-controls">
          <button className="hero-arrow prev" onClick={goPrev} aria-label="Previous slide">&#10094;</button>
          <button className="hero-arrow next" onClick={goNext} aria-label="Next slide">&#10095;</button>
        </div>
      </div>
    </section>
  );
}
