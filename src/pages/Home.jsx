import { Link } from "react-router-dom";
import { company, stats, keyClients, newsPosts, testimonials, valueProps } from "../data/content";
import CountUp from "../components/CountUp";
import HeroSlider from "../components/HeroSlider";
import { ArrowRight, ShieldCheck, Wrench, Truck, Building2, Clock, Factory, Award } from "lucide-react";

export default function Home() {
  const divisions = [
    {
      id: "01",
      title: "Heavy Engineering & Fabrication",
      subtitle: "Turnkey SMPP, Precision Machining & Conveyor Solutions",
      desc: "When your plant stops, we move. 24/7 emergency machining, SMPP fabrication and conveyor reliability built for mining uptime. All done in-country.",
      image: "https://oracsystems.co.zw/wp-content/uploads/2026/06/ChatGPT-Image-Jun-1-2026-12_53_51-PM-min.jpg",
      link: "/services?div=Engineering%20Division",
      cta: "Explore Engineering →",
      icon: <Wrench size={18} color="var(--color-primary)" />,
    },
    {
      id: "02",
      title: "Modern Construction & Concrete",
      subtitle: "Pavers, Ready-Mix Concrete, Steel Fixing & Civil Works",
      desc: "From 25+ designer paver ranges to 50MPa Ready-Mix and precast Hwesa Homes. We deliver strength, finish and speed from Bluffhill to your site.",
      image: "https://oracsystems.co.zw/wp-content/uploads/2025/03/pavers.jpg",
      link: "/services?div=Construction%20Division",
      cta: "Discover Construction →",
      icon: <Building2 size={18} color="#c99738" />,
    },
    {
      id: "03",
      title: "Heavy Haulage & Lifting Logistics",
      subtitle: "Abnormal Loads, Yellow Equipment & Mobile Crane Hire",
      desc: "Abnormal loads, yellow equipment and high-capacity cranes. One call, we lift, haul and deliver. No third parties, no logistics delays.",
      image: "https://oracsystems.co.zw/wp-content/uploads/2026/06/convyor2-min.jpg",
      link: "/services?div=Transport%20%26%20Logistics%20Division",
      cta: "View Logistics Fleet →",
      icon: <Truck size={18} color="#2d3748" />,
    },
  ];

  return (
    <>
      {/* ── TOP HERO BANNER: Responsive Swiper Slider ──────────── */}
      <HeroSlider />

      {/* ── OUR DIVISIONS: 3-Column Clean Wireframe Grid ──────── */}
      <section className="section" style={{ padding: "64px 0" }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 700, margin: "0 auto 40px" }}>
            <span
              style={{
                color: "var(--color-primary)",
                fontWeight: 800,
                fontSize: 12,
                textTransform: "uppercase",
                letterSpacing: 1.5,
              }}
            >
              Our Core Divisions
            </span>
            <h2 style={{ fontSize: "clamp(24px, 3vw, 32px)", margin: "8px 0 10px", fontWeight: 700 }}>
              Three Operating Divisions. One Integrated Delivery Model.
            </h2>
            <p style={{ color: "var(--color-text-muted)", fontSize: 15, margin: 0 }}>
              Engineering capacity supported by modern construction solutions and single-source haulage logistics.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 28,
            }}
          >
            {divisions.map((d, index) => (
              <div
                key={d.id}
                className="glass"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  borderRadius: 16,
                  overflow: "hidden",
                  borderTop: `4px solid ${index === 0 ? "var(--color-primary)" : index === 1 ? "#c99738" : "#2d3748"}`,
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-6px)";
                  e.currentTarget.style.boxShadow = "0 16px 36px rgba(0,0,0,0.08)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "none";
                  e.currentTarget.style.boxShadow = "0 8px 32px rgba(0, 0, 0, 0.04)";
                }}
              >
                {/* Visual Header Image */}
                <div style={{ height: 180, overflow: "hidden", position: "relative" }}>
                  <img
                    src={d.image}
                    alt={d.title}
                    loading="lazy"
                    style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.4s ease" }}
                    className="card-img"
                  />
                  <span
                    style={{
                      position: "absolute",
                      top: 12,
                      left: 12,
                      background: "rgba(10, 22, 40, 0.8)",
                      backdropFilter: "blur(4px)",
                      color: "white",
                      fontSize: 10,
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: 1,
                      padding: "4px 10px",
                      borderRadius: 100,
                    }}
                  >
                    DIVISION {d.id}
                  </span>
                </div>

                <div style={{ padding: "24px 20px", flex: 1, display: "flex", flexDirection: "column" }}>
                  <h3 style={{ fontSize: 19, margin: "0 0 6px", fontWeight: 700, color: "var(--color-text)" }}>
                    {d.title}
                  </h3>
                  <div style={{ fontSize: 12, color: "var(--color-primary)", fontWeight: 700, margin: "0 0 12px" }}>
                    {d.subtitle}
                  </div>
                  <p style={{ fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.5, margin: "0 0 20px", flexGrow: 1 }}>
                    {d.desc}
                  </p>

                  <Link
                    to={d.link}
                    style={{
                      marginTop: "auto",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      color: "var(--color-primary)",
                      fontWeight: 700,
                      fontSize: 13,
                      textDecoration: "none",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.textDecoration = "underline")}
                    onMouseLeave={(e) => (e.currentTarget.style.textDecoration = "none")}
                  >
                    {d.cta}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SOLID NAVY STATS BAR (Wireframe #1F3B5B Section) ───── */}
      <section style={{ background: "#1F3B5B", color: "white", padding: "40px 0" }}>
        <div
          className="container"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 24,
            textAlign: "center",
          }}
        >
          {stats.map((s) => (
            <div key={s.label} style={{ padding: "10px" }}>
              <div style={{ fontSize: "clamp(28px, 4vw, 36px)", fontWeight: 800, color: "#fcd34d", lineHeight: 1 }}>
                <CountUp value={s.value} />
              </div>
              <strong style={{ display: "block", fontSize: 14, margin: "8px 0 3px", color: "white" }}>
                {s.label}
              </strong>
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.75)" }}>{s.detail}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── VALUE PROPOSITIONS & INFRASTRUCTURE ───────────────── */}
      <section style={{ padding: "64px 0", background: "var(--color-bg)" }}>
        <div className="container">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
              gap: 40,
              alignItems: "center",
            }}
          >
            <div>
              <span
                style={{
                  color: "var(--color-primary)",
                  fontWeight: 800,
                  fontSize: 12,
                  textTransform: "uppercase",
                  letterSpacing: 1.5,
                }}
              >
                Why Partner With Orac
              </span>
              <h2 style={{ fontSize: "clamp(24px, 3.5vw, 34px)", margin: "8px 0 16px", fontWeight: 700, lineHeight: 1.25 }}>
                Engineered For Mining Reliability &amp; Rapid Project Turnaround
              </h2>
              <p style={{ color: "var(--color-text-muted)", fontSize: 15, lineHeight: 1.6, margin: "0 0 24px" }}>
                We operate modern 1,500m² fabrication facilities in Bluffhill, Harare, supported by mobile emergency breakdown crews and official distributorships for industry-standard TRU-TRAC conveyor hardware.
              </p>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                <Link to="/about" className="btn btn-glow" style={{ padding: "12px 26px", fontSize: 14, borderRadius: 100 }}>
                  About Our Infrastructure
                </Link>
                <Link to="/contact" className="btn-outline" style={{ padding: "12px 24px", fontSize: 14, borderRadius: 100 }}>
                  Regional Branches
                </Link>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
              {valueProps.map((vp) => (
                <div
                  key={vp.title}
                  className="glass"
                  style={{
                    padding: "22px 18px",
                    borderRadius: 14,
                    display: "flex",
                    gap: 14,
                    alignItems: "flex-start",
                    transition: "transform 0.3s ease, box-shadow 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 12px 28px rgba(0,0,0,0.06)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "none";
                    e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.04)";
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: "rgba(58,134,192,0.12)",
                      color: "var(--color-primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {vp.icon === "shield" && <ShieldCheck size={20} />}
                    {vp.icon === "cogs" && <Factory size={20} />}
                    {vp.icon === "clock" && <Clock size={20} />}
                    {vp.icon === "badge" && <Award size={20} />}
                  </div>
                  <div>
                    <h4 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 700, color: "var(--color-text)" }}>
                      {vp.title}
                    </h4>
                    <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                      {vp.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUSTED BY: Centered grayscale badges ──────────────── */}
      <section style={{ background: "var(--color-bg-alt)", padding: "48px 0", borderTop: "1px solid var(--color-border)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container" style={{ textAlign: "center" }}>
          <h3
            style={{
              fontSize: 13,
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: 1.5,
              color: "var(--color-text-muted)",
              marginBottom: 24,
            }}
          >
            Trusted by Mining Clients Across Zimbabwe
          </h3>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "center",
              gap: 14,
            }}
          >
            {keyClients.map((client) => (
              <div
                key={client}
                style={{
                  border: "1px solid var(--color-border)",
                  borderRadius: 8,
                  padding: "12px 24px",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "var(--color-text)",
                  background: "var(--color-bg)",
                  opacity: 0.88,
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = 1;
                  e.currentTarget.style.borderColor = "var(--color-primary)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = 0.88;
                  e.currentTarget.style.borderColor = "var(--color-border)";
                }}
              >
                {client}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CLIENT TESTIMONIALS ─────────────────────────────────── */}
      <section style={{ padding: "60px 0", background: "var(--color-bg)" }}>
        <div className="container">
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <span style={{ color: "var(--color-primary)", fontWeight: 700, fontSize: 12, textTransform: "uppercase", letterSpacing: 1 }}>
              Client Success
            </span>
            <h2 style={{ fontSize: 26, margin: "6px 0 0", fontWeight: 700 }}>What Our Mining Partners Say</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
            {testimonials.map((t, i) => (
              <div key={i} className="glass" style={{ padding: "28px 24px", borderRadius: 16 }}>
                <p style={{ fontSize: 14, color: "var(--color-text-muted)", fontStyle: "italic", lineHeight: 1.6, marginBottom: 20 }}>
                  "{t.quote}"
                </p>
                <div style={{ borderTop: "1px solid rgba(0,0,0,0.06)", paddingTop: 14 }}>
                  <strong style={{ display: "block", fontSize: 15, color: "var(--color-text)", fontWeight: 700 }}>{t.client}</strong>
                  <span style={{ fontSize: 12, color: "var(--color-primary)", fontWeight: 600 }}>{t.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── LATEST OPERATIONAL DEVELOPMENTS ──────────────────────── */}
      <section style={{ padding: "60px 0", background: "var(--color-bg-alt)", borderTop: "1px solid var(--color-border)" }}>
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32, flexWrap: "wrap", gap: 12 }}>
            <div>
              <span style={{ color: "var(--color-primary)", fontWeight: 800, fontSize: 12, textTransform: "uppercase", letterSpacing: 1.2 }}>
                News &amp; Updates
              </span>
              <h2 style={{ fontSize: 26, margin: "6px 0 0", fontWeight: 700 }}>Latest Operational Developments</h2>
            </div>
            <Link to="/news" className="btn-outline" style={{ borderRadius: 100, padding: "8px 20px", fontSize: 13 }}>
              View All News →
            </Link>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
            {newsPosts.slice(0, 3).map((post) => (
              <div key={post.title} className="glass" style={{ padding: 24, borderRadius: 16, display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: "var(--color-primary)", textTransform: "uppercase", marginBottom: 8 }}>
                  {post.date}
                </span>
                <h4 style={{ margin: "0 0 8px", fontSize: 16, fontWeight: 700 }}>{post.title}</h4>
                <p style={{ fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.5, margin: "0 0 16px", flexGrow: 1 }}>
                  {post.excerpt}
                </p>
                <Link to="/news" style={{ fontSize: 13, color: "var(--color-primary)", fontWeight: 700 }}>
                  Read Details →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ─────────────────────────────────────────── */}
      <section
        style={{
          background: "linear-gradient(135deg, #0a1628 0%, #1c2b42 100%)",
          color: "white",
          padding: "72px 20px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: "80%",
            height: "80%",
            transform: "translate(-50%, -50%)",
            background: "radial-gradient(circle, rgba(58,134,192,0.18) 0%, transparent 60%)",
            pointerEvents: "none",
          }}
        />

        <div className="container" style={{ maxWidth: 820, position: "relative", zIndex: 10 }}>
          <span
            style={{
              display: "inline-block",
              padding: "6px 14px",
              background: "rgba(201, 151, 56, 0.2)",
              border: "1px solid #c99738",
              color: "#fcd34d",
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 1.5,
              textTransform: "uppercase",
              borderRadius: 100,
              marginBottom: 16,
            }}
          >
            Direct Turnkey Contracting
          </span>
          <h2 style={{ fontSize: "clamp(26px, 4vw, 36px)", margin: "0 0 16px", fontWeight: 700, letterSpacing: -0.5 }}>
            Ready to Plan Your Next Engineering, Paving, or Infrastructure Project?
          </h2>
          <p style={{ opacity: 0.88, fontSize: 15, margin: "0 auto 32px", maxWidth: 620, lineHeight: 1.6 }}>
            Speak directly with our technical engineering team in Harare, Bulawayo, Zvishavane, Selous, or Ngezi.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              to="/quote"
              className="btn btn-glow"
              style={{
                padding: "14px 32px",
                fontSize: 14,
                borderRadius: 100,
                background: "var(--color-primary)",
                color: "white",
                border: "none",
                fontWeight: 700,
              }}
            >
              Request a Formal Quote
            </Link>
            <Link
              to="/contact"
              className="btn-outline"
              style={{
                padding: "14px 30px",
                fontSize: 14,
                borderRadius: 100,
                borderColor: "rgba(255,255,255,0.4)",
                color: "white",
                fontWeight: 600,
              }}
            >
              Find a Regional Branch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
