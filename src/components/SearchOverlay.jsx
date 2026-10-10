import { useState, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import { services, caseStudies, divisions, newsPosts } from "../data/content";

/**
 * Full-screen search overlay triggered from the header.
 * Searches across services, case studies, divisions, and news.
 */
export default function SearchOverlay({ open, onClose }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  // Focus input when overlay opens
  if (open && inputRef.current) {
    setTimeout(() => inputRef.current?.focus(), 100);
  }

  const results = useMemo(() => {
    if (!query || query.length < 2) return [];
    const q = query.toLowerCase();
    const out = [];

    // Search services
    services.forEach((s) => {
      const match =
        s.title.toLowerCase().includes(q) ||
        s.text.toLowerCase().includes(q) ||
        s.category?.toLowerCase().includes(q) ||
        s.specs?.some((sp) => sp.toLowerCase().includes(q));
      if (match) out.push({ type: "Service", title: s.title, sub: s.division, link: `/services?q=${encodeURIComponent(query)}` });
    });

    // Search case studies
    caseStudies.forEach((c) => {
      const match =
        c.title.toLowerCase().includes(q) ||
        c.client.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.sector.toLowerCase().includes(q);
      if (match) out.push({ type: "Project", title: c.client, sub: c.title, link: "/projects" });
    });

    // Search divisions
    divisions.forEach((d) => {
      if (d.title.toLowerCase().includes(q) || d.text.toLowerCase().includes(q)) {
        out.push({ type: "Division", title: d.title, sub: d.subtitle, link: `/services?div=${encodeURIComponent(d.title)}` });
      }
    });

    // Search news
    newsPosts.forEach((n) => {
      if (n.title.toLowerCase().includes(q) || n.excerpt.toLowerCase().includes(q)) {
        out.push({ type: "News", title: n.title, sub: n.date, link: "/news" });
      }
    });

    return out.slice(0, 12);
  }, [query]);

  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 2000,
        background: "rgba(10, 22, 40, 0.92)",
        backdropFilter: "blur(12px)",
        display: "flex", flexDirection: "column", alignItems: "center",
        padding: "80px 20px 40px",
        animation: "fadeIn 0.2s ease",
      }}
      onClick={onClose}
    >
      <div
        style={{ width: "100%", maxWidth: 720 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div style={{ position: "relative", marginBottom: 32 }}>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search services, projects, divisions..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            style={{
              width: "100%", padding: "20px 60px 20px 24px",
              fontSize: 20, fontWeight: 500,
              borderRadius: 100, border: "2px solid rgba(255,255,255,0.2)",
              background: "rgba(255,255,255,0.08)", color: "white",
              outline: "none",
            }}
          />
          <button
            onClick={onClose}
            style={{
              position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", color: "rgba(255,255,255,0.6)",
              fontSize: 28, cursor: "pointer", lineHeight: 1,
            }}
            aria-label="Close search"
          >
            ✕
          </button>
        </div>

        {/* Results */}
        {query.length >= 2 && (
          <div>
            {results.length === 0 ? (
              <p style={{ color: "rgba(255,255,255,0.5)", textAlign: "center", fontSize: 16 }}>
                No results found for "{query}"
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
                  {results.length} result{results.length !== 1 ? "s" : ""}
                </p>
                {results.map((r, i) => (
                  <Link
                    key={i}
                    to={r.link}
                    onClick={onClose}
                    style={{
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      padding: "16px 20px", borderRadius: 12,
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      color: "white", textDecoration: "none",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(58,134,192,0.15)"; e.currentTarget.style.borderColor = "rgba(58,134,192,0.3)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
                  >
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{r.title}</div>
                      <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)" }}>{r.sub}</div>
                    </div>
                    <span
                      style={{
                        fontSize: 11, fontWeight: 700, textTransform: "uppercase",
                        padding: "4px 10px", borderRadius: 100,
                        background: "rgba(58,134,192,0.2)", color: "rgba(58,134,192,1)",
                        letterSpacing: 0.5, flexShrink: 0,
                      }}
                    >
                      {r.type}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick links when empty */}
        {query.length < 2 && (
          <div style={{ textAlign: "center" }}>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginBottom: 20 }}>
              Try searching for "conveyor", "Zimplats", "pavers", or "crane"
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              {["Conveyor", "SMPP", "Pavers", "Crane", "Zimplats"].map((term) => (
                <button
                  key={term}
                  onClick={() => setQuery(term)}
                  style={{
                    padding: "8px 18px", borderRadius: 100, fontSize: 13, fontWeight: 600,
                    background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.7)",
                    border: "1px solid rgba(255,255,255,0.12)", cursor: "pointer",
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
