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
          {/* ── TOP FILTER BAR ────────────────────────────────────── */}
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "var(--radius)",
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              marginBottom: 32,
              display: "flex",
              flexWrap: "wrap",
              gap: 16,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center" }}>
              <label style={{ fontSize: 14, fontWeight: 600 }}>
                Division:{" "}
                <select
                  className="field"
                  style={{ width: "auto", minWidth: 200, padding: "8px 12px" }}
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

              <label style={{ fontSize: 14, fontWeight: 600 }}>
                Industry:{" "}
                <select
                  className="field"
                  style={{ width: "auto", minWidth: 220, padding: "8px 12px" }}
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
                placeholder="Search capability or equipment..."
                style={{ width: 220, padding: "8px 12px" }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link to="/survey" className="btn-outline" style={{ fontSize: 13, padding: "8px 16px" }}>
                📅 Site Survey
              </Link>
              <Link to="/quote" className="btn" style={{ fontSize: 13, padding: "8px 18px" }}>
                Quote List ({items.length})
              </Link>
            </div>
          </div>

          {/* ── DIVISION OVERVIEW BANNER (IF FILTERED) ─────────────── */}
          {division !== "All" && (
            <div
              style={{
                background: "var(--color-bg-alt)",
                borderLeft: "4px solid var(--color-primary)",
                padding: "16px 20px",
                borderRadius: 6,
                marginBottom: 28,
              }}
            >
              <h3 style={{ margin: "0 0 6px", fontSize: 18 }}>{division}</h3>
              <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-muted)" }}>
                {divisions.find((d) => d.title === division)?.text}
              </p>
            </div>
          )}

          {/* ── SERVICES GRID ─────────────────────────────────────── */}
          {shown.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 20px" }}>
              <h3>No capabilities match your selected filters.</h3>
              <p style={{ color: "var(--color-text-muted)" }}>Try clearing the search or choosing another division.</p>
              <button
                className="btn-outline"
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
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 26 }}>
              {shown.map((s) => {
                const added = has(s.id);
                const isEngineering = s.division.includes("Engineering");
                const isConstruction = s.division.includes("Construction");

                return (
                  <div
                    key={s.id}
                    className="card"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      padding: 24,
                      borderTop: `3px solid ${isEngineering ? "var(--color-primary)" : isConstruction ? "#c99738" : "#2d3748"}`,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                      <span className="tag" style={{ fontSize: 11 }}>
                        {s.category || s.division.replace(" Division", "")}
                      </span>
                      <span style={{ fontSize: 11, color: "var(--color-text-muted)" }}>{s.division.replace(" Division", "")}</span>
                    </div>

                    <h3 style={{ fontSize: 18, margin: "6px 0 10px", lineHeight: 1.3 }}>{s.title}</h3>
                    <p style={{ fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.5, flexGrow: 1, marginBottom: 16 }}>
                      {s.text}
                    </p>

                    {s.specs && s.specs.length > 0 && (
                      <div style={{ marginBottom: 18, background: "var(--color-bg-alt)", padding: "10px 14px", borderRadius: 6 }}>
                        <strong style={{ display: "block", fontSize: 11, textTransform: "uppercase", letterSpacing: 0.5, color: "#4a5568", marginBottom: 4 }}>
                          Technical Highlights:
                        </strong>
                        <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                          {s.specs.map((sp) => (
                            <li key={sp}>{sp}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: "auto" }}>
                      <button
                        className={added ? "btn-outline" : "btn"}
                        style={{ padding: "9px 16px", fontSize: 13, flexGrow: 1 }}
                        onClick={() => (added ? remove(s.id) : add(s))}
                      >
                        {added ? "Added ✓ (Remove)" : "+ Add to Quote"}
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
