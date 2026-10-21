import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Share2,
  Copy,
  Check,
  Building2,
  Award,
  ShieldCheck,
  ExternalLink,
  ChevronRight,
  FileText,
  Send,
  Calendar,
} from "lucide-react";
import { buildCapabilityAd } from "../data/marketingAds";
import {
  copyToClipboard,
  shareToLinkedIn,
  shareToWhatsApp,
  getShareableUrl,
} from "../utils/socialShare";

export default function CapabilityAdModal({ item, type = "project", onClose }) {
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!item) return null;
  const ad = buildCapabilityAd(item, type);
  const shareUrl = getShareableUrl(type === "project" ? `/projects#${ad.id}` : `/services#${ad.id}`);

  const handleCopyPitch = async () => {
    const ok = await copyToClipboard(ad.pitchText);
    if (ok) {
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 3000);
    }
  };

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleWhatsAppForward = () => {
    shareToWhatsApp({
      url: shareUrl,
      title: ad.title,
      summary: ad.headline,
      client: ad.client,
    });
  };

  const handleLinkedInShare = () => {
    shareToLinkedIn({
      url: shareUrl,
      title: ad.title,
      summary: ad.headline,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="capability-ad-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2600,
        background: "rgba(10, 22, 40, 0.8)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
      onClick={onClose}
    >
      <article
        style={{
          width: "100%",
          maxWidth: 820,
          maxHeight: "92vh",
          overflowY: "auto",
          background: "var(--color-bg)",
          borderRadius: 20,
          boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.4)",
          position: "relative",
          animation: "fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Banner */}
        <div
          style={{
            background: "linear-gradient(135deg, #0a1628 0%, #15253e 100%)",
            color: "white",
            padding: "24px 28px",
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            position: "relative",
            overflow: "hidden",
            borderBottom: "3px solid var(--color-primary)",
          }}
        >
          {/* Subtle radial sheen */}
          <div
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: 300,
              height: 200,
              background: "radial-gradient(circle, rgba(58,134,192,0.25) 0%, transparent 70%)",
              pointerEvents: "none",
            }}
          />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
                <span
                  style={{
                    background: "rgba(58, 134, 192, 0.25)",
                    border: "1px solid rgba(58, 134, 192, 0.5)",
                    color: "#93c5fd",
                    fontSize: 10,
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                    padding: "3px 10px",
                    borderRadius: 100,
                  }}
                >
                  B2B Capability Brief
                </span>
                <span
                  style={{
                    background: "rgba(255, 255, 255, 0.1)",
                    color: "#e2e8f0",
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "3px 10px",
                    borderRadius: 100,
                  }}
                >
                  {ad.division}
                </span>
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", fontWeight: 600 }}>
                  Client / Contract: <strong>{ad.client}</strong>
                </span>
              </div>

              <h2
                id="capability-ad-title"
                style={{ fontSize: "clamp(20px, 3vw, 24px)", margin: "0 0 6px", fontWeight: 700, lineHeight: 1.3 }}
              >
                {ad.title}
              </h2>
              <p style={{ margin: 0, fontSize: 13, color: "rgba(255,255,255,0.8)", fontWeight: 500 }}>
                {ad.tagline}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close capability advert"
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.15)",
                border: "none",
                color: "white",
                fontSize: 18,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.3)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.15)")}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div style={{ padding: "28px" }}>
          {/* Executive Headline */}
          <div
            style={{
              padding: "16px 20px",
              background: "rgba(1, 70, 139, 0.05)",
              borderLeft: "4px solid var(--color-primary)",
              borderRadius: 8,
              marginBottom: 24,
            }}
          >
            <strong
              style={{
                display: "block",
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: 0.8,
                color: "var(--color-primary)",
                fontWeight: 800,
                marginBottom: 4,
              }}
            >
              Executive Summary &amp; Scope
            </strong>
            <p style={{ margin: 0, fontSize: 14.5, color: "var(--color-text)", lineHeight: 1.6, fontWeight: 500 }}>
              {ad.headline}
            </p>
          </div>

          {/* 3-Part Industrial Scorecard */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
              marginBottom: 24,
            }}
          >
            {/* 1. Operating Challenge */}
            <div
              style={{
                background: "var(--color-bg-alt)",
                border: "1px solid var(--color-border)",
                borderRadius: 12,
                padding: "18px 16px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span
                  style={{
                    background: "rgba(225, 29, 72, 0.12)",
                    color: "#e11d48",
                    padding: "4px 8px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 800,
                    textTransform: "uppercase",
                  }}
                >
                  Operating Challenge
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.55 }}>
                {ad.problem}
              </p>
            </div>

            {/* 2. Engineering Solution */}
            <div
              style={{
                background: "var(--color-bg-alt)",
                border: "1px solid var(--color-border)",
                borderRadius: 12,
                padding: "18px 16px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span
                  style={{
                    background: "rgba(1, 70, 139, 0.12)",
                    color: "var(--color-primary)",
                    padding: "4px 8px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 800,
                    textTransform: "uppercase",
                  }}
                >
                  Orac Engineering Scope
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.55 }}>
                {ad.solution}
              </p>
            </div>

            {/* 3. Verified Commercial Outcome */}
            <div
              style={{
                background: "rgba(16, 185, 129, 0.05)",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                borderRadius: 12,
                padding: "18px 16px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span
                  style={{
                    background: "rgba(16, 185, 129, 0.2)",
                    color: "#059669",
                    padding: "4px 8px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 800,
                    textTransform: "uppercase",
                  }}
                >
                  Verified Commercial Impact
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "var(--color-text)", fontWeight: 600, lineHeight: 1.55 }}>
                {ad.impact}
              </p>
            </div>
          </div>

          {/* Technical Specs Pills */}
          {ad.specs && ad.specs.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <strong
                style={{
                  display: "block",
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: 0.8,
                  color: "var(--color-text-muted)",
                  fontWeight: 800,
                  marginBottom: 10,
                }}
              >
                Key Technical Tolerances &amp; Standards
              </strong>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {ad.specs.map((sp, idx) => (
                  <span
                    key={idx}
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      background: "rgba(1, 70, 139, 0.08)",
                      color: "var(--color-primary)",
                      padding: "6px 12px",
                      borderRadius: 100,
                      border: "1px solid rgba(1, 70, 139, 0.15)",
                    }}
                  >
                    ✓ {sp}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Proof Metric Tag */}
          <div
            style={{
              padding: "12px 18px",
              background: "rgba(10, 22, 40, 0.04)",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <ShieldCheck size={18} color="var(--color-primary)" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--color-text)" }}>
              {ad.metrics}
            </span>
          </div>

          {/* One-Click Executive Pitch Generator */}
          <div
            style={{
              background: "var(--color-bg-alt)",
              border: "1px dashed var(--color-primary)",
              borderRadius: 12,
              padding: "16px 20px",
              marginBottom: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <div>
              <strong style={{ fontSize: 13, color: "var(--color-text)", display: "block" }}>
                Need to Forward This Capability to Management or Procurement?
              </strong>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--color-text-muted)" }}>
                Copies an executive-formatted capability brief ready to paste directly into your email or WhatsApp proposal.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyPitch}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 18px",
                borderRadius: 100,
                background: copiedPitch ? "#10b981" : "var(--color-primary)",
                color: "white",
                border: "none",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              {copiedPitch ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedPitch ? "Executive Pitch Copied!" : "Copy Executive Brief"}</span>
            </button>
          </div>

          {/* Bottom Primary Action Bar */}
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              borderTop: "1px solid var(--color-border)",
              paddingTop: 20,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link
                to={`/quote?service=${encodeURIComponent(ad.title)}`}
                className="btn btn-glow"
                style={{
                  padding: "12px 24px",
                  borderRadius: 100,
                  fontSize: 14,
                  fontWeight: 700,
                  textDecoration: "none",
                }}
                onClick={onClose}
              >
                Request Proposal / RFQ
              </Link>

              <Link
                to="/survey"
                className="btn-outline"
                style={{
                  padding: "12px 20px",
                  borderRadius: 100,
                  fontSize: 14,
                  fontWeight: 600,
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
                onClick={onClose}
              >
                <Calendar size={14} /> Book Site Survey
              </Link>
            </div>

            {/* Social Share Buttons */}
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button
                type="button"
                onClick={handleLinkedInShare}
                style={{
                  ...actionIconBtn,
                  background: "#0077b5",
                  color: "white",
                  borderColor: "#0077b5",
                }}
                title="Share on LinkedIn"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={handleWhatsAppForward}
                style={{
                  ...actionIconBtn,
                  background: "#25D366",
                  color: "white",
                  borderColor: "#25D366",
                }}
                title="Forward on WhatsApp"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                style={{
                  ...actionIconBtn,
                  background: copiedLink ? "#10b981" : "rgba(0,0,0,0.05)",
                  color: copiedLink ? "white" : "var(--color-text)",
                  borderColor: copiedLink ? "#10b981" : "rgba(0,0,0,0.1)",
                }}
                title={copiedLink ? "Link Copied!" : "Copy Canonical Link"}
              >
                {copiedLink ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

const actionIconBtn = {
  width: 40,
  height: 40,
  borderRadius: 100,
  border: "1px solid",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "transform 0.15s ease",
};
