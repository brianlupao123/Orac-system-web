import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

export const PAGE_IMAGES = {
  about: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg",
  services: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Conveyor-Systems-Design-Manufacture-Installations-And-Maintenance-Services.jpg",
  projects: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP008.jpg",
  news: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg",
  contact: "https://oracsystems.co.zw/wp-content/uploads/2025/03/pavers.jpg",
};

export default function HeroSlider() {
  const slides = [
    {
      id: 1,
      badge: "Heavy Engineering & Mining Infrastructure",
      title: "Heavy Engineering & Precision Fabrication",
      subtitle: "Turnkey SMPP fabrication, 1200mm lathe machining, and 24/7 shutdown breakdown response across Zimbabwe.",
      image: "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg",
      link: "/services?div=Engineering%20Division"
    },
    {
      id: 2,
      badge: "Official Distributorship",
      title: "Official TRU-TRAC Conveyor Solutions",
      subtitle: "Authorized Zimbabwe distributor for world-leading conveyor belt tracking systems, scrapers, and bulk material handling.",
      image: "https://oracsystems.co.zw/wp-content/uploads/2025/03/Conveyor-Systems-Design-Manufacture-Installations-And-Maintenance-Services.jpg",
      link: "/services?div=Engineering%20Division"
    },
    {
      id: 3,
      badge: "Modern Construction & Infrastructure",
      title: "Civil Construction, Ready-Mix & Pavers",
      subtitle: "Over 25 designer 3D paver styles, high-volume automated batching, precast concrete, and heavy-duty industrial surfacing.",
      image: "https://oracsystems.co.zw/wp-content/uploads/2025/03/pavers.jpg",
      link: "/services?div=Construction%20Division"
    }
  ];

  return (
    <div style={{ width: "100%", height: "clamp(500px, 80vh, 680px)", minHeight: 500, position: "relative", backgroundColor: "#071220", overflow: "hidden" }}>
      <Swiper
        modules={[Autoplay, Pagination, Navigation]}
        speed={750}
        autoplay={{ delay: 6500, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        navigation={true}
        loop={true}
        style={{ width: "100%", height: "100%", "--swiper-navigation-color": "#fff", "--swiper-pagination-color": "#fcd34d" }}
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div style={{ width: "100%", height: "100%", position: "relative", backgroundColor: "#071220" }}>
              {/* Sharp, unblurred high-res background image */}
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

              {/* Clean vignette overlay: Dark crisp contrast on left, vibrant image visibility on right */}
              <div 
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(90deg, rgba(7, 18, 36, 0.94) 0%, rgba(7, 18, 36, 0.78) 45%, rgba(7, 18, 36, 0.25) 80%, rgba(7, 18, 36, 0.10) 100%)"
                }} 
              />
              
              <div className="container" style={{ position: "relative", height: "100%", display: "flex", alignItems: "center", zIndex: 10 }}>
                <div style={{ maxWidth: 720, color: "white", padding: "0 16px" }}>
                  <span style={{ 
                    display: "inline-block",
                    padding: "6px 14px",
                    background: "rgba(201, 151, 56, 0.25)", 
                    border: "1px solid #c99738",
                    color: "#fcd34d",
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: 1.5, 
                    textTransform: "uppercase",
                    marginBottom: 16,
                    borderRadius: 100,
                  }}>
                    {slide.badge}
                  </span>
                  
                  <h1 style={{ 
                    fontSize: "clamp(28px, 4.8vw, 52px)",
                    margin: "0 0 16px", 
                    lineHeight: 1.15,
                    color: "white",
                    textShadow: "0 2px 14px rgba(0,0,0,0.5)",
                    fontWeight: 800,
                  }}>
                    {slide.title}
                  </h1>

                  <p style={{ 
                    fontSize: "clamp(14px, 1.8vw, 18px)",
                    margin: "0 0 28px", 
                    opacity: 0.95,
                    lineHeight: 1.6,
                    maxWidth: 580,
                    color: "rgba(255,255,255,0.92)",
                    textShadow: "0 1px 8px rgba(0,0,0,0.4)",
                  }}>
                    {slide.subtitle}
                  </p>

                  <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                    <Link to={slide.link} className="btn btn-glow" style={{ padding: "14px 30px", fontSize: 14, borderRadius: 100, fontWeight: 700 }}>
                      Explore Capabilities
                    </Link>
                    <Link to="/contact" className="btn-outline" style={{ padding: "14px 28px", fontSize: 14, borderRadius: 100, borderColor: "rgba(255,255,255,0.45)", color: "#fff", fontWeight: 600 }}>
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
          width: 46px;
          height: 46px;
          background: rgba(10, 22, 40, 0.65);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.25);
          border-radius: 50%;
          color: #ffffff;
          transition: all 0.25s ease;
        }
        .swiper-button-next:hover, .swiper-button-prev:hover {
          background: var(--color-primary);
          border-color: var(--color-primary);
          transform: scale(1.06);
        }
        .swiper-button-next::after, .swiper-button-prev::after {
          font-size: 16px;
          font-weight: 700;
        }
        .swiper-pagination-bullet {
          width: 10px;
          height: 10px;
          background: #ffffff;
          opacity: 0.5;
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
