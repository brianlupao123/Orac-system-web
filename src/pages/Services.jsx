import { useMemo, useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { WhatsAppLink } from "../components/WhatsApp";
import { useQuote } from "../context/QuoteContext";
import { services, industries, divisions } from "../data/content";
import ServiceDetailModal from "../components/ServiceDetailModal";
import ShareButton from "../components/cms/ShareButton";
import { Calendar } from "lucide-react";

const divisionList = ["All", ...new Set(services.map((s) => s.division))];

export default function Services() {
  const { has, add, remove, items } = useQuote();
  const [searchParams] = useSearchParams();
  const [division, setDivision] = useState("All");
  const [industry, setIndustry] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    const divParam = searchParams.get("div");
    if (divParam && divisionList.includes(divParam)) {
      setDivision(divParam);
    }
  }, [searchParams]);

  const shown = useMemo(() => {
    return services.filter((s) => {
      const matchDiv = division === "All" || s.division === division;
      const matchInd = industry === "All" || s.industries.includes(industry);
      const matchSearch =
        !search ||
        s.title.toLowerCase().includes(search.toLowerCase()) ||
        s.text.toLowerCase().includes(search.toLowerCase()) ||
        (s.specs && s.specs.some((sp) => sp.toLowerCase().includes(search.toLowerCase())));
      return matchDiv && matchInd && matchSearch;
    });
  }, [division, industry, search]);

  // Smooth scroll to targeted service if URL has #hash.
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
  }, [shown]);

  return (
    <>
      <PageBanner
        pageId="services"
        title="Our Products & Services"
        subtitle="Turnkey Engineering, Modern Construction & Heavy Logistics Solutions"
        image={PAGE_IMAGES.services}
      />

      <section className="section">
        <div className="container">
          {/* â”€â”€ TOP FILTER BAR â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
          <div
            className="glass"
            style={{
              padding: "24px",
              borderRadius: 16,
              marginBottom: 36,
              display: "flex",
              flexWrap: "wrap",
              gap: 20,
              alignItems: "center",
              justifyContent: "space-between",
              position: "relative",
              zIndex: 10
            }}
          >
            <div className="services-filter-controls" style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
              <label style={{ fontSize: 14, fontWeight: 700, color: "var(--color-text)", display: "flex", alignItems: "center", gap: 8 }}>
                Division:{" "}
                <select
                  className="field"
                  style={{ width: "auto", minWidth: 200, padding: "10px 14px", borderRadius: 100, border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }}
                  value={division}
                  onChange={(e) => setDivision(e.target.value)}
                >
                  {divisionList.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ fontSize: 14, fontWeight: 700, color: "var(--color-text)", display: "flex", alignItems: "center", gap: 8 }}>
                Industry:{" "}
                <select
                  className="field"
                  style={{ width: "auto", minWidth: 220, padding: "10px 14px", borderRadius: 100, border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }}
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                >
                  {["All", ...industries].map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ fontSize: 14, fontWeight: 700, color: "var(--color-text)", display: "flex", alignItems: "center", gap: 8 }}>
                Search:
                <input
                  type="search"
                  className="field"
                  placeholder="Search capability..."
                  style={{ width: 220, padding: "10px 14px", borderRadius: 100, border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/survey" className="btn-outline" style={{ fontSize: 14, padding: "10px 20px", borderRadius: 100, background: "rgba(255,255,255,0.7)", display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Calendar size={15} /> Book Site Survey
              </Link>
              <Link to="/quote" className="btn btn-glow" style={{ fontSize: 14, padding: "10px 24px", borderRadius: 100, background: "var(--color-primary)", color: "white", border: "none" }}>
                Quote List ({items.length})
              </Link>
            </div>
          </div>

          {/* â”€â”€ DIVISION OVERVIEW BANNER (IF FILTERED) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
          {division !== "All" && (
            <div
              className="glass"
              style={{
                borderLeft: "4px solid var(--color-primary)",
                padding: "24px 28px",
                borderRadius: 12,
                marginBottom: 36,
                display: "flex",
                flexDirection: "column",
                gap: 8
              }}
            >
              <h3 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{division}</h3>
              <p style={{ margin: 0, fontSize: 15, color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                {divisions.find((d) => d.title === division)?.text}
              </p>
            </div>
          )}

          {/* â”€â”€ SERVICES GRID â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
          {shown.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <h3 style={{ fontWeight: 700 }}>No capabilities match your selected filters.</h3>
              <p style={{ color: "var(--color-text-muted)", marginBottom: 24 }}>Try clearing the search or choosing another division.</p>
              <button
                className="btn-outline"
                style={{ borderRadius: 100, padding: "10px 24px" }}
                onClick={() => {
                  setDivision("All");
                  setIndustry("All");
                  setSearch("");
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 320px), 1fr))", gap: 28 }}>
              {shown.map((s) => {
                const added = has(s.id);
                const isEngineering = s.division.includes("Engineering");
                const isConstruction = s.division.includes("Construction");

                return (
                  <div
                    key={s.id}
                    id={s.id}
                    className="glass"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      padding: "24px 20px 20px",
                      borderRadius: 16,
                      borderTop: `4px solid ${isEngineering ? "var(--color-primary)" : isConstruction ? "#c99738" : "#2d3748"}`,
                      transition: "all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)",
                      position: "relative",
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
                    {/* Visual Header */}
                    {s.image && (
                      <div style={{ margin: "-24px -20px 16px", height: 180, overflow: "hidden", position: "relative" }}>
                        <img
                          src={s.image}
                          alt={s.title}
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
                          {s.division.replace(" Division", "")}
                        </div>
                      </div>
                    )}

                    {/* Tag if no image */}
                    {!s.image && (
                      <div style={{ marginBottom: 10 }}>
                        <span className="tag" style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.5, borderRadius: 100 }}>
                          {s.division.replace(" Division", "")}
                        </span>
                      </div>
                    )}

                    {/* Title */}
                    <h3 style={{ fontSize: 18, margin: "0 0 8px", lineHeight: 1.3, fontWeight: 700, color: "var(--color-text)" }}>
                      {s.title}
                    </h3>

                    {/* Concise punchy description */}
                    <p
                      style={{
                        fontSize: 14,
                        color: "var(--color-text-muted)",
                        lineHeight: 1.5,
                        margin: "0 0 16px",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {s.text}
                    </p>

                    {/* Capability Pills (Scannable highlights, not bulky bullet points) */}
                    {s.specs && s.specs.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 20 }}>
                        {s.specs.slice(0, 2).map((sp) => (
                          <span
                            key={sp}
                            style={{
                              fontSize: 11,
                              fontWeight: 600,
                              background: "rgba(1, 70, 139, 0.08)",
                              color: "var(--color-primary)",
                              padding: "4px 10px",
                              borderRadius: 100,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              maxWidth: "100%",
                            }}
                          >
                            ✓ {sp.length > 35 ? sp.substring(0, 35) + "..." : sp}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="service-card-actions" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: "auto", paddingTop: 14, borderTop: "1px solid rgba(0,0,0,0.06)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <button
                          type="button"
                          onClick={() => setSelectedService(s)}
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
                            gap: 4,
                          }}
                        >
                          Specs &amp; Drawings →
                        </button>
                        <ShareButton
                          targetId={s.id}
                          title={`Orac Systems — ${s.title}`}
                          summary={s.text}
                          type="service"
                          path={`/services#${s.id}`}
                          variant="icon"
                        />
                      </div>

                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <button
                          type="button"
                          className={added ? "btn-outline" : "btn"}
                          style={{
                            padding: "6px 14px",
                            fontSize: 12,
                            borderRadius: 100,
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                          onClick={() => (added ? remove(s.id) : add(s))}
                        >
                          {added ? "Added ✓" : "+ Quote"}
                        </button>
                        <WhatsAppLink service={s.title} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Technical Spec & Tolerances Modal */}
      <ServiceDetailModal service={selectedService} onClose={() => setSelectedService(null)} />
    </>
  );
}

