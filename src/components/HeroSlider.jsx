import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

export const PAGE_IMAGES = {
  about: "https://oracsystems.co.zw/wp-content/uploads/2026/06/3ee8c7eb-ca32-43ca-9de6-aa235830e1a7-min.jpg",
  services: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Conveyor-Systems-Design-Manufacture-Installations-And-Maintenance-Services.jpg",
  projects: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP008.jpg",
  news: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Manufacturing-Of-Idler-Rollers-And-Frames.jpg",
  contact: "https://oracsystems.co.zw/wp-content/uploads/2025/03/pavers.jpg",
  quote: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg",
  survey: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Shaft-Laser-Alignment-Services-1.jpg",
};

export const SLIDES = [
  {
    id: 1,
    badge: "Welcome to Orac Systems",
    title: "Orac Systems Engineering",
    desc: "A globally competitive, heavy mechanical engineering and modern construction solutions provider serving Zimbabwe's mining, construction, and manufacturing sectors.",
    image: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Plant-Maintenance-Service.jpg",
    href: "/",
    ctaLabel: "Discover Orac"
  },
  {
    id: 2,
    badge: "Corporate Heritage",
    title: "Over 20 Years of Industrial Excellence",
    desc: "100% Zimbabwean owned. Founded in May 2003, committed to in-country value addition, safety compliance, and maximum operational uptime.",
    image: "https://oracsystems.co.zw/wp-content/uploads/2026/06/3ee8c7eb-ca32-43ca-9de6-aa235830e1a7-min.jpg",
    href: "/about",
    ctaLabel: "Read Our Story"
  },
  {
    id: 3,
    badge: "Engineering Division",
    title: "Heavy Engineering & Turnkey SMPP Fabrication",
    desc: "Specialized shutdown teams, precision 1200mm lathe machining, CIL tanks, structural steel erection, and 24/7 plant support.",
    image: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg",
    href: "/services?div=Engineering%20Division",
    ctaLabel: "View Services"
  },
  {
    id: 4,
    badge: "Official Distributorship",
    title: "Official TRU-TRAC Conveyor Solutions",
    desc: "Authorized Zimbabwe distributor for world-leading conveyor belt tracking systems, scrapers, and bulk material handling.",
    image: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Conveyor-Systems-Design-Manufacture-Installations-And-Maintenance-Services.jpg",
    href: "/services?div=Engineering%20Division",
    ctaLabel: "Explore TRU-TRAC"
  },
  {
    id: 5,
    badge: "Construction Division",
    title: "Civil Construction, Ready-Mix & 3D Pavers",
    desc: "Over 25 designer 3D paver styles, high-volume automated batching, precast concrete, and heavy-duty industrial surfacing.",
    image: "https://oracsystems.co.zw/wp-content/uploads/2025/03/pavers.jpg",
    href: "/services?div=Construction%20Division",
    ctaLabel: "Discover Construction"
  },
  {
    id: 6,
    badge: "Projects Portfolio",
    title: "Proven Track Record in Heavy Industry",
    desc: "Explore our verified contracts with Zimplats, Metallon Gold, Mimosa, Freda Rebecca, ZPC, and major regional mines.",
    image: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP008.jpg",
    href: "/projects",
    ctaLabel: "Explore Projects"
  },
  {
    id: 7,
    badge: "News & Updates",
    title: "Latest Updates & Operational Developments",
    desc: "Stay informed on capital equipment acquisitions, new fleet logistics, and technical milestones across Zimbabwe.",
    image: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Manufacturing-Of-Idler-Rollers-And-Frames.jpg",
    href: "/news",
    ctaLabel: "Read News"
  },
  {
    id: 8,
    badge: "On-Site Technical Audits",
    title: "Book a Site Survey & Plant Audit",
    desc: "Schedule an on-site mechanical inspection, Fixturlaser shaft alignment, or conveyor audit with our field engineers.",
    image: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Shaft-Laser-Alignment-Services-1.jpg",
    href: "/survey",
    ctaLabel: "Book Site Survey"
  },
  {
    id: 9,
    badge: "24/7 Breakdown Response",
    title: "24/7 Support & Technical Assistance",
    desc: "Connect with our engineering teams in Harare, Bulawayo, Zvishavane, Selous, and Ngezi for rapid breakdown dispatch.",
    image: "https://oracsystems.co.zw/wp-content/uploads/2026/06/10a928f3-d347-44a5-af68-ec53bfee620b-min.jpg",
    href: "/contact",
    ctaLabel: "Contact Our Team"
  },
  {
    id: 10,
    badge: "Direct Turnkey Pricing",
    title: "Ready to Start Your Next Project?",
    desc: "Submit your technical drawings and scope of work for a fast, comprehensive engineering or construction proposal.",
    image: "https://oracsystems.co.zw/wp-content/uploads/2026/06/903b1b8f-8144-41c5-83b3-717f21c1c99a-min.jpg",
    href: "/quote",
    ctaLabel: "Request a Quote"
  }
];

export default function HeroSlider() {
  return (
    <div style={{ width: "100%", height: "clamp(540px, 80vh, 720px)", minHeight: 520, position: "relative", backgroundColor: "#0a1628", overflow: "hidden" }}>
      <Swiper
        modules={[Autoplay, Pagination, Navigation]}
        speed={750}
        autoplay={{ delay: 6500, disableOnInteraction: false }}
        pagination={{ clickable: true, dynamicBullets: true }}
        navigation={true}
        loop={true}
        style={{ width: "100%", height: "100%", "--swiper-navigation-color": "#fff", "--swiper-pagination-color": "#fcd34d" }}
      >
        {SLIDES.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div style={{ width: "100%", height: "100%", position: "relative", backgroundColor: "#0a1628" }}>
              {/* Full crystal-clear unblurred background photo */}
              <div 
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundImage: `url(${slide.image})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  backgroundRepeat: "no-repeat",
                }}
              />

              {/* Light transparent tint overlay: NO dark gradient box, photo remains 100% visible and vivid */}
              <div 
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "rgba(10, 22, 40, 0.32)",
                }} 
              />
              
              {/* Centered corporate content box with sharp text shadows */}
              <div className="container" style={{ position: "relative", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", zIndex: 10 }}>
                <div style={{ maxWidth: 840, color: "white", padding: "0 20px" }}>
                  <span style={{ 
                    display: "inline-block",
                    padding: "7px 18px",
                    background: "rgba(201, 151, 56, 0.92)", 
                    color: "#ffffff",
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: 1.6, 
                    textTransform: "uppercase",
                    marginBottom: 18,
                    borderRadius: 100,
                    boxShadow: "0 2px 10px rgba(0,0,0,0.35)"
                  }}>
                    {slide.badge}
                  </span>
                  
                  <h1 style={{ 
                    fontSize: "clamp(30px, 5.2vw, 56px)",
                    margin: "0 0 16px", 
                    lineHeight: 1.15,
                    color: "#ffffff",
                    textShadow: "0 2px 14px rgba(0,0,0,0.85), 0 4px 30px rgba(0,0,0,0.7)",
                    fontWeight: 800,
                    fontFamily: "var(--font-heading)"
                  }}>
                    {slide.title}
                  </h1>

                  <p style={{ 
                    fontSize: "clamp(15px, 1.8vw, 19px)",
                    margin: "0 auto 32px", 
                    opacity: 0.98,
                    lineHeight: 1.6,
                    maxWidth: 700,
                    color: "#ffffff",
                    textShadow: "0 2px 10px rgba(0,0,0,0.85)",
                  }}>
                    {slide.desc}
                  </p>

                  <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
                    <Link to={slide.href} className="btn btn-glow" style={{ padding: "14px 34px", fontSize: 14, borderRadius: 100, fontWeight: 700, boxShadow: "0 4px 18px rgba(0,0,0,0.4)" }}>
                      {slide.ctaLabel}
                    </Link>
                    <Link to="/contact" className="btn-outline" style={{ padding: "14px 30px", fontSize: 14, borderRadius: 100, borderColor: "rgba(255,255,255,0.8)", color: "#ffffff", background: "rgba(0,0,0,0.25)", backdropFilter: "blur(6px)", fontWeight: 600 }}>
                      Contact Us
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <style>{`
        .swiper-button-next, .swiper-button-prev {
          width: 48px;
          height: 48px;
          background: rgba(10, 22, 40, 0.55);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.35);
          border-radius: 50%;
          color: #ffffff;
          transition: all 0.25s ease;
        }
        .swiper-button-next:hover, .swiper-button-prev:hover {
          background: var(--color-primary);
          border-color: var(--color-primary);
          transform: scale(1.08);
        }
        .swiper-button-next::after, .swiper-button-prev::after {
          font-size: 17px;
          font-weight: 700;
        }
        .swiper-pagination-bullet {
          width: 10px;
          height: 10px;
          background: #ffffff;
          opacity: 0.6;
          transition: all 0.3s ease;
        }
        .swiper-pagination-bullet-active {
          width: 28px;
          border-radius: 8px;
          background: #fcd34d !important;
          opacity: 1;
        }
        @media (max-width: 768px) {
          .swiper-button-next, .swiper-button-prev {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
