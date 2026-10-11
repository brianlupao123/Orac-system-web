import { useState, useEffect } from "react";
import { getComments, addComment, deleteComment } from "../../data/cmsStore";

export default function CommentSection({ targetId, title = "Client Inquiries & Comments" }) {
  const [comments, setComments] = useState([]);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setComments(getComments(targetId));
  }, [targetId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;

    setSubmitting(true);
    const newC = addComment({
      targetId,
      name: name.trim(),
      company: company.trim() || "Industry Partner",
      text: text.trim(),
    });

    setComments((prev) => [newC, ...prev]);
    setText("");
    setName("");
    setCompany("");
    setSubmitting(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const handleDelete = (id) => {
    deleteComment(id);
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div
      style={{
        marginTop: 24,
        padding: "24px 20px",
        background: "rgba(0,0,0,0.02)",
        borderRadius: 16,
        border: "1px solid var(--color-border)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "var(--color-text)" }}>
          💬 {title} ({comments.length})
        </h4>
        <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>Public engineering dialogue</span>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12, marginBottom: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <input
            type="text"
            className="field"
            placeholder="Your Name (e.g. Tendai Moyo)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ fontSize: 13, padding: "10px 14px", borderRadius: 8 }}
          />
          <input
            type="text"
            className="field"
            placeholder="Company / Mining Site (e.g. Zimplats)"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            style={{ fontSize: 13, padding: "10px 14px", borderRadius: 8 }}
          />
        </div>
        <textarea
          className="field"
          rows={3}
          placeholder="Ask a technical question or share project feedback..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
          style={{ fontSize: 13, padding: "10px 14px", borderRadius: 8, resize: "vertical" }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          {success ? (
            <span style={{ fontSize: 13, color: "var(--color-secondary)", fontWeight: 600 }}>
              ✓ Comment submitted successfully!
            </span>
          ) : (
            <span></span>
          )}
          <button
            type="submit"
            className="btn"
            disabled={submitting}
            style={{
              padding: "8px 24px",
              fontSize: 13,
              borderRadius: 100,
              background: "var(--color-primary)",
            }}
          >
            {submitting ? "Posting..." : "Post Comment"}
          </button>
        </div>
      </form>

      {/* Comment List */}
      {comments.length === 0 ? (
        <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-muted)", fontStyle: "italic", textAlign: "center" }}>
          No comments yet. Be the first to leave a technical inquiry.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {comments.map((c) => (
            <div
              key={c.id}
              style={{
                padding: "14px 16px",
                background: "var(--color-bg)",
                borderRadius: 12,
                border: "1px solid rgba(0,0,0,0.06)",
                boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                <div>
                  <strong style={{ fontSize: 13, color: "var(--color-text)", fontWeight: 700 }}>{c.name}</strong>
                  {c.company && (
                    <span style={{ fontSize: 11, color: "var(--color-primary)", marginLeft: 8, fontWeight: 600 }}>
                      • {c.company}
                    </span>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                    {new Date(c.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    title="Remove comment"
                    style={{
                      background: "none",
                      border: "none",
                      color: "rgba(0,0,0,0.3)",
                      fontSize: 12,
                      cursor: "pointer",
                      padding: 0,
                    }}
                    onMouseEnter={(e) => (e.target.style.color = "#e11d48")}
                    onMouseLeave={(e) => (e.target.style.color = "rgba(0,0,0,0.3)")}
                  >
                    ✕
                  </button>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-muted)", lineHeight: 1.5 }}>{c.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
