import { useState, useEffect } from "react";

/**
 * GDPR/POPIA-style cookie consent banner.
 * Remembers the user's choice in localStorage so it only shows once.
 */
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

  const accept = () => {
    localStorage.setItem("orac_cookie_consent", "accepted");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 1500,
        background: "linear-gradient(135deg, #0a1628 0%, #1c2b42 100%)",
        color: "white",
        padding: "18px 24px",
        display: "flex", alignItems: "center", justifyContent: "center",
        gap: 20, flexWrap: "wrap",
        boxShadow: "0 -4px 20px rgba(0,0,0,0.3)",
        animation: "slideUp 0.4s ease",
      }}
    >
      <p style={{ margin: 0, fontSize: 14, opacity: 0.85, maxWidth: 600, lineHeight: 1.5 }}>
        🍪 This website uses cookies to enhance your browsing experience and analyse site traffic. 
        By continuing to use this site, you agree to our use of cookies.
      </p>
      <div style={{ display: "flex", gap: 10 }}>
        <button
          onClick={accept}
          style={{
            padding: "10px 24px", borderRadius: 100, fontSize: 14, fontWeight: 700,
            background: "var(--color-primary)", color: "white",
            border: "none", cursor: "pointer",
            boxShadow: "0 2px 10px rgba(58,134,192,0.4)",
          }}
        >
          Accept All
        </button>
        <button
          onClick={accept}
          style={{
            padding: "10px 24px", borderRadius: 100, fontSize: 14, fontWeight: 600,
            background: "transparent", color: "rgba(255,255,255,0.7)",
            border: "1px solid rgba(255,255,255,0.2)", cursor: "pointer",
          }}
        >
          Essential Only
        </button>
      </div>
    </div>
  );
}
