import { useState, useEffect } from "react";

// A brief browser-storage notice. No optional analytics are loaded by this site.
export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("orac_cookie_consent");
    if (!consent) {
      // Small delay so it doesn't flash on initial load
      const timer = setTimeout(() => setVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem("orac_cookie_consent", "acknowledged");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="status"
      className="browser-storage-notice"
      style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 1500,
        background: "linear-gradient(135deg, #0a1628 0%, #1c2b42 100%)",
        color: "white",
        padding: "12px 20px",
        display: "flex", alignItems: "center", justifyContent: "center",
        gap: 12, flexWrap: "wrap",
        boxShadow: "0 -4px 20px rgba(0,0,0,0.3)",
        animation: "slideUp 0.4s ease",
      }}
    >
      <p style={{ margin: 0, fontSize: 14, opacity: 0.9, maxWidth: 720, lineHeight: 1.5 }}>
        This site saves your display preference, your quote list and the reference of an unfinished enquiry in this browser.
      </p>
      <div style={{ display: "flex", gap: 10 }}>
        <button
          onClick={dismiss}
          style={{
            minHeight: 44, padding: "10px 24px", borderRadius: 100, fontSize: 14, fontWeight: 700,
            background: "var(--color-primary)", color: "white",
            border: "none", cursor: "pointer",
            boxShadow: "0 2px 10px rgba(58,134,192,0.4)",
          }}
        >
          Got it
        </button>
      </div>
    </div>
  );
}
