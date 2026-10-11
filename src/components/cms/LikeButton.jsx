import { useState, useEffect } from "react";
import { getLikes, toggleLike } from "../../data/cmsStore";

export default function LikeButton({ targetId, initialCount = 0, type = "post" }) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    setLiked(getLikes(targetId));
    setCount(initialCount);
  }, [targetId, initialCount]);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setAnimating(true);
    const result = toggleLike(targetId, type);
    setLiked(result.isLiked);
    setCount(result.count);
    setTimeout(() => setAnimating(false), 400);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Like"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "6px 14px",
        borderRadius: 100,
        background: liked ? "rgba(225, 29, 72, 0.1)" : "rgba(0,0,0,0.04)",
        border: `1px solid ${liked ? "rgba(225, 29, 72, 0.3)" : "rgba(0,0,0,0.08)"}`,
        color: liked ? "#e11d48" : "var(--color-text-muted)",
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        transform: animating ? "scale(1.15)" : "scale(1)",
      }}
      onMouseEnter={(e) => {
        if (!liked) {
          e.currentTarget.style.background = "rgba(225, 29, 72, 0.06)";
          e.currentTarget.style.borderColor = "rgba(225, 29, 72, 0.2)";
        }
      }}
      onMouseLeave={(e) => {
        if (!liked) {
          e.currentTarget.style.background = "rgba(0,0,0,0.04)";
          e.currentTarget.style.borderColor = "rgba(0,0,0,0.08)";
        }
      }}
    >
      <span style={{ fontSize: 15, transition: "transform 0.2s", display: "inline-block" }}>
        {liked ? "❤️" : "🤍"}
      </span>
      <span>{count}</span>
    </button>
  );
}
