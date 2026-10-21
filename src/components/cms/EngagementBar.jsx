import { useState, useEffect } from "react";
import { MessageSquare, Award, Megaphone } from "lucide-react";
import LikeButton from "./LikeButton";
import ShareButton from "./ShareButton";
import { getComments } from "../../data/cmsStore";

/**
 * Reusable Enterprise B2B Engagement Action Bar
 * Unifies Like, Comments/Inquiries, Social Media Sharing, and Capability Briefs.
 */
export default function EngagementBar({
  targetId,
  title,
  summary,
  client,
  type = "project",
  initialLikes = 0,
  commentsOpen = false,
  onToggleComments,
  onOpenAd,
  adButtonLabel = "Capability Brief",
}) {
  const [commentCount, setCommentCount] = useState(0);

  useEffect(() => {
    const list = getComments(targetId);
    setCommentCount(list.length);
  }, [targetId, commentsOpen]);

  return (
    <div
      style={{
        marginTop: "auto",
        borderTop: "1px solid rgba(0,0,0,0.06)",
        paddingTop: 14,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
      }}
    >
      {/* Left group: Like + Share */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <LikeButton targetId={targetId} initialCount={initialLikes} type={type} />
        
        <ShareButton
          targetId={targetId}
          title={title}
          summary={summary}
          client={client}
          type={type}
        />
      </div>

      {/* Right group: Comments / Discussion + Capability Ad Trigger */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {onOpenAd && (
          <button
            type="button"
            onClick={onOpenAd}
            title="View Executive Capability Brief & Pitch"
            style={{
              background: "rgba(1, 70, 139, 0.08)",
              border: "1px solid rgba(1, 70, 139, 0.2)",
              color: "var(--color-primary)",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              padding: "5px 12px",
              borderRadius: 100,
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--color-primary)";
              e.currentTarget.style.color = "white";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(1, 70, 139, 0.08)";
              e.currentTarget.style.color = "var(--color-primary)";
            }}
          >
            <Megaphone size={12} />
            <span>{adButtonLabel}</span>
          </button>
        )}

        {onToggleComments && (
          <button
            type="button"
            onClick={onToggleComments}
            style={{
              background: "none",
              border: "none",
              color: "var(--color-primary)",
              fontSize: 12.5,
              fontWeight: 700,
              cursor: "pointer",
              padding: 0,
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <MessageSquare size={13} />
            <span>
              {commentsOpen
                ? "Hide"
                : commentCount > 0
                ? `Discuss (${commentCount})`
                : type === "project"
                ? "Inquire"
                : "Comments"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
