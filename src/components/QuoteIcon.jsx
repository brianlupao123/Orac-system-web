/**
 * OracQuoteIcon — Custom SVG icon blending the WooCommerce "Cart PDF & Quote"
 * concept with the authentic Orac Systems industrial gear logo motif.
 *
 * Features:
 * - Crisp quotation sheet in the background with "QUOTE" gold header banner and verified star seal
 * - Heavy industrial shopping cart in Orac Deep Navy (#1F3B5B) and Gear Blue (#3A86C0)
 * - Authentic Orac 8-tooth gear cogs as the cart wheels
 */
export default function QuoteIcon({ size = 28, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ overflow: "visible", display: "inline-block", verticalAlign: "middle" }}
      aria-hidden="true"
    >
      {/* ── QUOTE DOCUMENT SHEET (in background) ── */}
      <g id="quote-document">
        {/* Document Shadow */}
        <rect x="15" y="4" width="22" height="28" rx="2.5" fill="rgba(0,0,0,0.12)" />
        
        {/* White Document Base with Gear Blue Border */}
        <rect
          x="14"
          y="3"
          width="22"
          height="28"
          rx="2.5"
          fill="#FFFFFF"
          stroke="#3A86C0"
          strokeWidth="1.8"
        />

        {/* Top "QUOTE" Header Pill (Gold #c99738) */}
        <rect
          x="17.5"
          y="6.5"
          width="15"
          height="5.5"
          rx="1.5"
          fill="#c99738"
        />
        <text
          x="25"
          y="10.8"
          fontSize="4"
          fontWeight="900"
          fill="#FFFFFF"
          textAnchor="middle"
          fontFamily="Inter, system-ui, -apple-system, sans-serif"
          letterSpacing="0.5"
        >
          QUOTE
        </text>

        {/* Technical Specification Lines on Document */}
        <line x1="17.5" y1="15.5" x2="28" y2="15.5" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="17.5" y1="19" x2="25" y2="19" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />

        {/* Gold Approved Seal / Badge */}
        <circle cx="29.5" cy="22.5" r="3.2" fill="#c99738" />
        {/* Star in seal */}
        <path
          d="M29.5 20.8L30 21.8L31.1 22L30.3 22.8L30.5 23.9L29.5 23.4L28.5 23.9L28.7 22.8L27.9 22L29 21.8Z"
          fill="#FFFFFF"
        />
      </g>

      {/* ── INDUSTRIAL BASKET & CART (in foreground) ── */}
      <g id="shopping-cart">
        {/* Cart Handle & Frame (Orac Logo Deep Navy #1F3B5B) */}
        <path
          d="M5 14H9.5L13.5 29.5H35.5L39 16H11"
          stroke="#1F3B5B"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Cart Crossbars / Mesh (Gear Blue #3A86C0) */}
        <line x1="14" y1="22.5" x2="37" y2="22.5" stroke="#3A86C0" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="21" y1="16.5" x2="19.5" y2="29" stroke="#3A86C0" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="29" y1="16.5" x2="28" y2="29" stroke="#3A86C0" strokeWidth="1.5" strokeLinecap="round" />

        {/* ── LEFT WHEEL: ORAC 8-TOOTH GEAR COG ── */}
        <g transform="translate(18, 36.5)">
          {/* Radiating gear teeth */}
          <rect x="-4.2" y="-1" width="8.4" height="2" rx="0.4" fill="#3A86C0" />
          <rect x="-1" y="-4.2" width="2" height="8.4" rx="0.4" fill="#3A86C0" />
          <rect x="-4.2" y="-1" width="8.4" height="2" rx="0.4" fill="#3A86C0" transform="rotate(45)" />
          <rect x="-4.2" y="-1" width="8.4" height="2" rx="0.4" fill="#3A86C0" transform="rotate(-45)" />
          {/* Outer circle rim */}
          <circle cx="0" cy="0" r="3.2" fill="#3A86C0" stroke="#1F3B5B" strokeWidth="0.8" />
          {/* Center hub */}
          <circle cx="0" cy="0" r="1.3" fill="#FFFFFF" />
        </g>

        {/* ── RIGHT WHEEL: ORAC 8-TOOTH GEAR COG ── */}
        <g transform="translate(32, 36.5)">
          {/* Radiating gear teeth */}
          <rect x="-4.2" y="-1" width="8.4" height="2" rx="0.4" fill="#3A86C0" />
          <rect x="-1" y="-4.2" width="2" height="8.4" rx="0.4" fill="#3A86C0" />
          <rect x="-4.2" y="-1" width="8.4" height="2" rx="0.4" fill="#3A86C0" transform="rotate(45)" />
          <rect x="-4.2" y="-1" width="8.4" height="2" rx="0.4" fill="#3A86C0" transform="rotate(-45)" />
          {/* Outer circle rim */}
          <circle cx="0" cy="0" r="3.2" fill="#3A86C0" stroke="#1F3B5B" strokeWidth="0.8" />
          {/* Center hub */}
          <circle cx="0" cy="0" r="1.3" fill="#FFFFFF" />
        </g>
      </g>
    </svg>
  );
}
