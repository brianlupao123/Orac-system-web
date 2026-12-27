import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuote } from "../context/QuoteContext";
import ShareButton from "./cms/ShareButton";
import { copyToClipboard } from "../utils/socialShare";
import { Copy, Check, Calendar, Plus, CheckCircle } from "lucide-react";

export default function ServiceDetailModal({ service, onClose }) {
  const { add, remove, has } = useQuote();
  const [copiedPitch, setCopiedPitch] = useState(false);

  useEffect(() => {
    if (!service) return undefined;
    const onKeyDown = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [service, onClose]);

  if (!service) return null;
  const added = has(service.id);

  const handleCopyPitch = async () => {
    const pitch = `*ORAC SYSTEMS — ENGINEERING CAPABILITY BRIEF*\n` +
      `📌 *Service:* ${service.title}\n` +
      `🏢 *Division:* ${service.division}\n` +
      `📋 *Overview:* ${service.text}\n` +
      (service.specs && service.specs.length > 0 ? `\n⚙️ *Key Specs:*\n${service.specs.map(s => `• ${s}`).join("\n")}\n` : "") +
      `\n📞 Inquiries & 24/7 Desk: +263 777 851 134 / +263 789 020 622\n` +
      `🌐 https://oracsystems.co.zw/services`;

    const ok = await copyToClipboard(pitch);
    if (ok) {
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2500);
    }
  };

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
        role="dialog"
        aria-modal="true"
        aria-labelledby="service-detail-title"
        style={{
          width: "100%",
          maxWidth: 720,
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
              type="button"
              aria-label="Close service details"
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
        <div style={{ padding: "clamp(20px, 5vw, 32px)" }}>
          {!service.image && (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                aria-label="Close service details"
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

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
            <h2 id="service-detail-title" style={{ fontSize: 24, margin: 0, fontWeight: 700, color: "var(--color-text)", lineHeight: 1.3 }}>
              {service.title}
            </h2>
            <ShareButton
              targetId={service.id || "service"}
              title={`Orac Systems — ${service.title}`}
              summary={service.text}
              type="service"
              path={`/services#${service.id || ""}`}
            />
          </div>

          <p style={{ fontSize: 15, color: "var(--color-text-muted)", lineHeight: 1.7, marginBottom: 24 }}>
            {service.text}
          </p>

          {service.specs && service.specs.length > 0 && (
            <div
              style={{
                marginBottom: 24,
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
                Detailed Technical Specifications &amp; Tolerances
              </h4>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: "var(--color-text)", lineHeight: 1.8 }}>
                {service.specs.map((sp) => (
                  <li key={sp}>{sp}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Quick Tender Pitch Copy */}
          <div
            style={{
              marginBottom: 24,
              padding: "12px 16px",
              background: "rgba(1, 70, 139, 0.05)",
              border: "1px dashed rgba(1, 70, 139, 0.25)",
              borderRadius: 10,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: 12.5, color: "var(--color-text)", fontWeight: 600 }}>
              Need this capability spec for a tender document or RFQ schedule?
            </span>
            <button
              type="button"
              onClick={handleCopyPitch}
              style={{
                background: copiedPitch ? "#10b981" : "var(--color-primary)",
                color: "white",
                border: "none",
                borderRadius: 100,
                padding: "6px 14px",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                transition: "background 0.2s",
              }}
            >
              {copiedPitch ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedPitch ? "Spec Copied!" : "Copy Spec Brief"}</span>
            </button>
          </div>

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
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
              onClick={onClose}
            >
              <Calendar size={14} /> Book Site Survey
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
