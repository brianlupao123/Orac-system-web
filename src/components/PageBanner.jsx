/**
 * PageBanner — Inner page banner matching the live WordPress site.
 * Every inner page on oracsystems.co.zw uses the SAME blue industrial
 * machinery photo as a background, with the page title overlaid in white Marcellus font.
 */

import Breadcrumbs from "./Breadcrumbs";

const BANNER_IMAGE = "https://oracsystems.co.zw/wp-content/uploads/2026/06/ChatGPT-Image-Jun-1-2026-12_53_51-PM-min.jpg";

export default function PageBanner({ title, subtitle, image }) {
  const bg = image || BANNER_IMAGE;
  return (
    <>
    <div
      style={{
        position: "relative",
        backgroundImage: `url("${bg}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "70px 24px 55px",
        borderBottom: "3px solid var(--color-accent, #c99738)",
      }}
    >
      {/* Dark overlay for text readability */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(135deg, rgba(1,46,92,0.80) 0%, rgba(1,70,139,0.65) 60%, rgba(26,54,93,0.55) 100%)",
        }}
      />
      <div className="container" style={{ position: "relative", zIndex: 1 }}>
        <h1
          style={{
            color: "white",
            margin: 0,
            fontSize: "clamp(28px, 4vw, 42px)",
            fontWeight: 700,
            fontFamily: "var(--font-heading)",
            textShadow: "0 2px 8px rgba(0,0,0,0.3)",
          }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            style={{
              color: "rgba(255,255,255,0.85)",
              margin: "10px 0 0",
              fontSize: "clamp(14px, 1.6vw, 17px)",
              maxWidth: 700,
              textShadow: "0 1px 4px rgba(0,0,0,0.2)",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
    <Breadcrumbs current={title} />
    </>
  );
}
