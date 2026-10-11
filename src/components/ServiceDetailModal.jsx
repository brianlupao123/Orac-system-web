import { Link } from "react-router-dom";
import { useQuote } from "../context/QuoteContext";

export default function ServiceDetailModal({ service, onClose }) {
  const { add, remove, has } = useQuote();
  if (!service) return null;

  const added = has(service.id);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2500,
        background: "rgba(10, 22, 40, 0.75)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
      onClick={onClose}
    >
      <div
        className="glass"
        style={{
          width: "100%",
          maxWidth: 700,
          maxHeight: "90vh",
          overflowY: "auto",
          background: "var(--color-bg)",
          borderRadius: 20,
          padding: 0,
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          position: "relative",
          animation: "fadeIn 0.2s ease",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Image */}
        {service.image && (
          <div style={{ position: "relative", height: 260, width: "100%", overflow: "hidden" }}>
            <img
              src={service.image}
              alt={service.title}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <button
              onClick={onClose}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "rgba(0,0,0,0.6)",
                color: "white",
                border: "none",
                fontSize: 18,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              ✕
            </button>
            <div
              style={{
                position: "absolute",
                bottom: 16,
                left: 20,
                display: "flex",
                gap: 8,
              }}
            >
              <span
                style={{
                  background: "var(--color-primary)",
                  color: "white",
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  padding: "4px 12px",
                  borderRadius: 100,
                }}
              >
                {service.division}
              </span>
              {service.category && (
                <span
                  style={{
                    background: "rgba(255,255,255,0.9)",
                    color: "var(--color-text)",
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    padding: "4px 12px",
                    borderRadius: 100,
                  }}
                >
                  {service.category}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Content */}
        <div style={{ padding: "28px 32px" }}>
          {!service.image && (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={onClose}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: 22,
                  cursor: "pointer",
                  color: "var(--color-text-muted)",
                }}
              >
                ✕
              </button>
            </div>
          )}

          <h2 style={{ fontSize: 24, margin: "0 0 12px", fontWeight: 700, color: "var(--color-text)" }}>
            {service.title}
          </h2>

          <p style={{ fontSize: 15, color: "var(--color-text-muted)", lineHeight: 1.7, marginBottom: 24 }}>
            {service.text}
          </p>

          {service.specs && service.specs.length > 0 && (
            <div
              style={{
                marginBottom: 28,
                background: "var(--color-bg-alt)",
                padding: "20px 24px",
                borderRadius: 12,
                border: "1px solid var(--color-border)",
              }}
            >
              <h4
                style={{
                  margin: "0 0 12px",
                  fontSize: 13,
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  color: "var(--color-primary)",
                  fontWeight: 800,
                }}
              >
                Detailed Technical Specifications & Tolerances
              </h4>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: "var(--color-text)", lineHeight: 1.8 }}>
                {service.specs.map((sp) => (
                  <li key={sp}>{sp}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Footer */}
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", borderTop: "1px solid var(--color-border)", paddingTop: 20 }}>
            <button
              type="button"
              className={added ? "btn-outline" : "btn"}
              style={{
                padding: "12px 28px",
                fontSize: 14,
                borderRadius: 100,
                flexGrow: 1,
                fontWeight: 700,
              }}
              onClick={() => (added ? remove(service.id) : add(service))}
            >
              {added ? "✓ Remove from Quote List" : "+ Add to Quote List"}
            </button>
            <Link
              to="/survey"
              className="btn-outline"
              style={{
                padding: "12px 24px",
                fontSize: 14,
                borderRadius: 100,
                textDecoration: "none",
                fontWeight: 600,
              }}
              onClick={onClose}
            >
              📅 Book Site Survey
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
