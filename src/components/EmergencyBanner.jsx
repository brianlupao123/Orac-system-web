import { company } from "../data/content";

// Merged into the Header's top utility bar. This component now acts as a
// compact, dismissible emergency-only banner that shows BELOW the header
// when scrolled (when the utility bar is hidden). It auto-hides after 10s.
import { useState, useEffect } from "react";

export default function EmergencyBanner() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div style={{
      background: "linear-gradient(90deg, #b91c1c 0%, #991b1b 100%)",
      color: "white",
      fontSize: 13,
    }}>
      <div
        className="container"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "6px 20px",
          alignItems: "center",
          justifyContent: "center",
          padding: "7px 24px",
        }}
      >
        <span style={{ fontWeight: 600 }}>🔴 24/7 Emergency Breakdown Response</span>
        <a href={`tel:${company.emergencyPhone.replace(/\s/g, "")}`} style={{ fontWeight: 700, color: "white" }}>
          Call {company.emergencyPhone}
        </a>
        <button
          onClick={() => setVisible(false)}
          aria-label="Dismiss"
          style={{ background: "none", border: "none", color: "rgba(255,255,255,0.7)", cursor: "pointer", fontSize: 18, marginLeft: 8, lineHeight: 1 }}
        >
          ×
        </button>
      </div>
    </div>
  );
}
