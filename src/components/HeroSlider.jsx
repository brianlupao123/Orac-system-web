import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, Pagination, Navigation } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

export const PAGE_IMAGES = {
  about: "https://oracsystems.co.zw/wp-content/uploads/2026/06/ChatGPT-Image-Jun-1-2026-12_53_51-PM-min.jpg",
  services: "https://oracsystems.co.zw/wp-content/uploads/2026/06/convyor2-min.jpg",
  projects: "https://oracsystems.co.zw/wp-content/uploads/2026/06/ChatGPT-Image-Jun-1-2026-12_53_51-PM-min.jpg",
  news: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg",
  contact: "https://oracsystems.co.zw/wp-content/uploads/2025/03/pavers.jpg",
};

export default function HeroSlider() {
  const slides = [
    {
      id: 1,
      title: "Heavy Engineering & Fabrication",
      subtitle: "Precision structural fabrication and heavy machinery maintenance for Zimbabwe's mining sector.",
      image: "https://oracsystems.co.zw/wp-content/uploads/2026/06/ChatGPT-Image-Jun-1-2026-12_53_51-PM-min.jpg",
      link: "/services?div=Engineering%20Division"
    },
    {
      id: 2,
      title: "Official TRU-TRAC Distributors",
      subtitle: "Industry-leading bulk material handling solutions, conveyor belt tracking, and scrapers.",
      image: "https://oracsystems.co.zw/wp-content/uploads/2026/06/convyor2-min.jpg",
      link: "/services?div=Engineering%20Division"
    },
    {
      id: 3,
      title: "Civil Construction & Paving",
      subtitle: "High-volume interlocking pavers, precast concrete, and heavy-duty industrial surfacing.",
      image: "https://oracsystems.co.zw/wp-content/uploads/2025/03/pavers.jpg",
      link: "/services?div=Construction%20Division"
    }
  ];

  return (
    <div style={{ width: "100%", height: "clamp(500px, 80vh, 700px)", minHeight: 500, position: "relative", backgroundColor: "#000" }}>
      <Swiper
        modules={[Autoplay, EffectFade, Pagination, Navigation]}
        effect="fade"
        speed={1000}
        autoplay={{ delay: 6000, disableOnInteraction: false }}
        pagination={{ clickable: true, dynamicBullets: true }}
        navigation={true}
        loop={true}
        style={{ width: "100%", height: "100%", "--swiper-navigation-color": "#fff", "--swiper-pagination-color": "var(--color-primary)" }}
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div style={{ width: "100%", height: "100%", position: "relative" }}>
              <div 
                style={{
                  position: "absolute", inset: 0,
                  backgroundImage: `url(${slide.image})`,
                  backgroundSize: "cover", backgroundPosition: "center",
                  animation: "kenburns 10s ease-out forwards"
                }}
              />
              <div style={{
                position: "absolute", inset: 0,
                background: "linear-gradient(90deg, rgba(1,46,92,0.92) 0%, rgba(1,46,92,0.7) 55%, rgba(0,0,0,0.4) 100%)"
              }} />
              
              <div className="container" style={{ position: "relative", height: "100%", display: "flex", alignItems: "center", zIndex: 10 }}>
                <div style={{ maxWidth: 720, color: "white", padding: "0 16px" }}>
                  <span style={{ 
                    display: "inline-block", padding: "6px 14px", background: "rgba(201, 151, 56, 0.25)", 
                    border: "1px solid #c99738",
                    color: "#fcd34d", fontSize: 12, fontWeight: 800, letterSpacing: 1.5, 
                    textTransform: "uppercase", marginBottom: 16, borderRadius: 100,
                    animation: "slideUp 0.8s ease backwards 0.2s"
                  }}>
                    Orac Systems · Industrial Solutions
                  </span>
                  <h1 style={{ 
                    fontSize: "clamp(28px, 4.8vw, 54px)", margin: "0 0 16px", 
                    lineHeight: 1.15, color: "white", textShadow: "0 4px 16px rgba(0,0,0,0.4)",
                    fontWeight: 800,
                    animation: "slideUp 0.8s ease backwards 0.4s"
                  }}>
                    {slide.title}
                  </h1>
                  <p style={{ 
                    fontSize: "clamp(14px, 1.8vw, 18px)", margin: "0 0 28px", 
                    opacity: 0.92, lineHeight: 1.6, maxWidth: 560,
                    color: "rgba(255,255,255,0.9)",
                    animation: "slideUp 0.8s ease backwards 0.6s"
                  }}>
                    {slide.subtitle}
                  </p>
                  <div style={{ animation: "slideUp 0.8s ease backwards 0.8s", display: "flex", gap: 14, flexWrap: "wrap" }}>
                    <Link to={slide.link} className="btn btn-glow" style={{ padding: "14px 30px", fontSize: 14, borderRadius: 100, fontWeight: 700 }}>
                      Explore Capabilities
                    </Link>
                    <Link to="/contact" className="btn-outline" style={{ padding: "14px 28px", fontSize: 14, borderRadius: 100, borderColor: "rgba(255,255,255,0.4)", color: "#fff", fontWeight: 600 }}>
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
        @keyframes kenburns {
          0% { transform: scale(1); }
          100% { transform: scale(1.08); }
        }
        @keyframes slideUp {
          0% { opacity: 0; transform: translateY(24px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .swiper-button-next, .swiper-button-prev {
          width: 48px; height: 48px; background: rgba(0,0,0,0.45); border-radius: 50%;
          transition: background 0.3s;
        }
        .swiper-button-next:hover, .swiper-button-prev:hover {
          background: var(--color-primary);
        }
        .swiper-button-next::after, .swiper-button-prev::after {
          font-size: 18px;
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
