import { useMemo, useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { WhatsAppLink } from "../components/WhatsApp";
import { useQuote } from "../context/QuoteContext";
import { services, industries, divisions } from "../data/content";

const divisionList = ["All", ...new Set(services.map((s) => s.division))];

export default function Services() {
  const { has, add, remove, items } = useQuote();
  const [searchParams] = useSearchParams();
  const [division, setDivision] = useState("All");
  const [industry, setIndustry] = useState("All");
  const [search, setSearch] = useState("");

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

  return (
    <>
      <PageBanner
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
            <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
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

              <input
                type="text"
                className="field"
                placeholder="Search capability..."
                style={{ width: 220, padding: "10px 14px", borderRadius: 100, border: "1px solid var(--color-border)", background: "rgba(255,255,255,0.7)" }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/survey" className="btn-outline" style={{ fontSize: 14, padding: "10px 20px", borderRadius: 100, background: "rgba(255,255,255,0.7)" }}>
                ðŸ“… Site Survey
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
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 28 }}>
              {shown.map((s) => {
                const added = has(s.id);
                const isEngineering = s.division.includes("Engineering");
                const isConstruction = s.division.includes("Construction");

                return (
                  <div
                    key={s.id}
                    className="glass"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      padding: "28px 24px",
                      borderRadius: 16,
                      borderTop: `4px solid ${isEngineering ? "var(--color-primary)" : isConstruction ? "#c99738" : "#2d3748"}`,
                      transition: "all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)",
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
                    {s.image && (
                      <div style={{ margin: "-28px -24px 20px", height: 180, overflow: "hidden", borderRadius: "16px 16px 0 0" }}>
                        <img src={s.image} alt={s.title} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }} className="card-img" / loading="lazy">
                      </div>
                    )}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>

                      <span className="tag" style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.5, borderRadius: 100 }}>
                        {s.category || s.division.replace(" Division", "")}
                      </span>
                      <span style={{ fontSize: 11, color: "var(--color-text-muted)", fontWeight: 600, textTransform: "uppercase" }}>
                        {s.division.replace(" Division", "")}
                      </span>
                    </div>

                    <h3 style={{ fontSize: 19, margin: "8px 0 12px", lineHeight: 1.3, fontWeight: 700 }}>{s.title}</h3>
                    <p style={{ fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.6, flexGrow: 1, marginBottom: 20 }}>
                      {s.text}
                    </p>

                    {s.specs && s.specs.length > 0 && (
                      <div style={{ marginBottom: 24, background: "rgba(0,0,0,0.03)", padding: "14px 16px", borderRadius: 8, border: "1px solid var(--color-border)" }}>
                        <strong style={{ display: "block", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, color: "var(--color-text)", marginBottom: 8, fontWeight: 700 }}>
                          Technical Highlights:
                        </strong>
                        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                          {s.specs.map((sp) => (
                            <li key={sp}>{sp}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: "auto" }}>
                      <button
                        className={added ? "btn-outline" : "btn"}
                        style={{ padding: "10px 16px", fontSize: 14, flexGrow: 1, borderRadius: 100, transition: "all 0.3s" }}
                        onClick={() => (added ? remove(s.id) : add(s))}
                      >
                        {added ? "Added âœ“ (Remove)" : "+ Add to Quote"}
                      </button>
                      <WhatsAppLink service={s.title} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

