import { useState, useEffect, useRef } from "react";
import { Share2, Copy, Check, Mail, ExternalLink } from "lucide-react";
import {
  getShareableUrl,
  copyToClipboard,
  shareToLinkedIn,
  shareToWhatsApp,
  shareToTwitter,
  shareToFacebook,
  shareViaEmail,
  triggerNativeShare,
} from "../../utils/socialShare";

export default function ShareButton({
  targetId,
  title,
  summary,
  client,
  type = "project",
  path = "",
  variant = "pill", // "pill" | "text" | "icon"
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [menuLeft, setMenuLeft] = useState(0);
  const menuRef = useRef(null);

  const defaultPath = path || (type === "project" ? `/projects#${targetId}` : `/news#${targetId}`);
  const shareUrl = getShareableUrl(defaultPath, "", type);

  // Click outside listener to dismiss popover
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  // Open the menu next to the button, moved sideways when it would run off a small screen.
  const toggleMenu = (e) => {
    e.stopPropagation();
    if (!open && menuRef.current) {
      const { left } = menuRef.current.getBoundingClientRect();
      const lastFit = document.documentElement.clientWidth - MENU_WIDTH - 8;
      setMenuLeft(Math.max(8, Math.min(left, lastFit)) - left);
    }
    setOpen(!open);
  };

  const handleCopy = async (e) => {
    e.stopPropagation();
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleLinkedIn = (e) => {
    e.stopPropagation();
    shareToLinkedIn({ url: shareUrl, title, summary });
    setOpen(false);
  };

  const handleWhatsApp = (e) => {
    e.stopPropagation();
    shareToWhatsApp({ url: shareUrl, title, summary, client });
    setOpen(false);
  };

  const handleTwitter = (e) => {
    e.stopPropagation();
    shareToTwitter({ url: shareUrl, title });
    setOpen(false);
  };

  const handleFacebook = (e) => {
    e.stopPropagation();
    shareToFacebook({ url: shareUrl });
    setOpen(false);
  };

  const handleEmail = (e) => {
    e.stopPropagation();
    shareViaEmail({ title, summary, client, url: shareUrl });
    setOpen(false);
  };

  return (
    <div style={{ position: "relative", display: "inline-block" }} ref={menuRef}>
      {variant === "pill" ? (
        <button
          type="button"
          onClick={toggleMenu}
          aria-expanded={open}
          aria-label="Share this"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 14px",
            borderRadius: 100,
            background: open ? "rgba(1, 70, 139, 0.12)" : "rgba(0,0,0,0.04)",
            border: `1px solid ${open ? "var(--color-primary)" : "rgba(0,0,0,0.08)"}`,
            color: open ? "var(--color-primary)" : "var(--color-text-muted)",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
          onMouseEnter={(e) => {
            if (!open) {
              e.currentTarget.style.background = "rgba(1, 70, 139, 0.08)";
              e.currentTarget.style.borderColor = "rgba(1, 70, 139, 0.2)";
              e.currentTarget.style.color = "var(--color-primary)";
            }
          }}
          onMouseLeave={(e) => {
            if (!open) {
              e.currentTarget.style.background = "rgba(0,0,0,0.04)";
              e.currentTarget.style.borderColor = "rgba(0,0,0,0.08)";
              e.currentTarget.style.color = "var(--color-text-muted)";
            }
          }}
        >
          <Share2 size={13} />
          <span>Share</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={toggleMenu}
          aria-expanded={open}
          style={{
            background: "none",
            border: "none",
            color: "var(--color-primary)",
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: 0,
          }}
        >
          <Share2 size={13} /> Share
        </button>
      )}

      {/* Dropdown Menu */}
      {open && (
        <div
          className="share-menu"
          style={{
            position: "absolute",
            bottom: "calc(100% + 8px)",
            left: menuLeft,
            zIndex: 1000,
            width: MENU_WIDTH,
            background: "var(--color-bg)",
            borderRadius: 14,
            border: "1px solid var(--color-border)",
            boxShadow: "0 16px 36px rgba(10, 22, 40, 0.16)",
            padding: "8px 6px",
            animation: "fadeIn 0.15s ease",
            color: "var(--color-text)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            style={{
              padding: "6px 10px 8px",
              borderBottom: "1px solid rgba(0,0,0,0.06)",
              marginBottom: 4,
            }}
          >
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: 0.8,
                color: "var(--color-text-muted)",
              }}
            >
              Share
            </span>
          </div>

          {/* LinkedIn */}
          <button
            type="button"
            onClick={handleLinkedIn}
            style={menuItemStyle}
            onMouseEnter={handleItemEnter}
            onMouseLeave={handleItemLeave}
          >
            <span style={{ ...iconBadgeStyle, background: "#0077b5", color: "white" }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>
            </span>
            <span>LinkedIn (B2B Network)</span>
          </button>

          {/* WhatsApp */}
          <button
            type="button"
            onClick={handleWhatsApp}
            style={menuItemStyle}
            onMouseEnter={handleItemEnter}
            onMouseLeave={handleItemLeave}
          >
            <span style={{ ...iconBadgeStyle, background: "#25D366", color: "white" }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </span>
            <span>WhatsApp (Direct Forward)</span>
          </button>

          {/* Twitter / X */}
          <button
            type="button"
            onClick={handleTwitter}
            style={menuItemStyle}
            onMouseEnter={handleItemEnter}
            onMouseLeave={handleItemLeave}
          >
            <span style={{ ...iconBadgeStyle, background: "#000", color: "white" }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </span>
            <span>X (Twitter)</span>
          </button>

          {/* Facebook */}
          <button
            type="button"
            onClick={handleFacebook}
            style={menuItemStyle}
            onMouseEnter={handleItemEnter}
            onMouseLeave={handleItemLeave}
          >
            <span style={{ ...iconBadgeStyle, background: "#1877f2", color: "white" }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" />
              </svg>
            </span>
            <span>Facebook</span>
          </button>

          {/* Email */}
          <button
            type="button"
            onClick={handleEmail}
            style={menuItemStyle}
            onMouseEnter={handleItemEnter}
            onMouseLeave={handleItemLeave}
          >
            <span style={{ ...iconBadgeStyle, background: "#0a1628", color: "white" }}>
              <Mail size={12} />
            </span>
            <span>Forward via Email</span>
          </button>

          <div
            style={{
              margin: "4px 0",
              borderTop: "1px solid rgba(0,0,0,0.06)",
            }}
          />

          {/* Copy Link */}
          <button
            type="button"
            onClick={handleCopy}
            style={{
              ...menuItemStyle,
              background: copied ? "rgba(16, 185, 129, 0.1)" : "transparent",
              color: copied ? "#059669" : "var(--color-text)",
              fontWeight: copied ? 700 : 500,
            }}
            onMouseEnter={(e) => {
              if (!copied) handleItemEnter(e);
            }}
            onMouseLeave={(e) => {
              if (!copied) handleItemLeave(e);
            }}
          >
            <span
              style={{
                ...iconBadgeStyle,
                background: copied ? "#10b981" : "rgba(0,0,0,0.06)",
                color: copied ? "white" : "var(--color-text)",
              }}
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
            </span>
            <span>{copied ? "Link copied" : "Copy link"}</span>
          </button>
        </div>
      )}
    </div>
  );
}

const MENU_WIDTH = 230;

const menuItemStyle = {
  width: "100%",
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "8px 10px",
  borderRadius: 8,
  background: "transparent",
  border: "none",
  textAlign: "left",
  fontSize: 12.5,
  fontWeight: 500,
  color: "var(--color-text)",
  cursor: "pointer",
  transition: "background 0.15s ease",
};

const iconBadgeStyle = {
  width: 24,
  height: 24,
  borderRadius: 6,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

function handleItemEnter(e) {
  e.currentTarget.style.background = "rgba(1, 70, 139, 0.08)";
}

function handleItemLeave(e) {
  e.currentTarget.style.background = "transparent";
}
