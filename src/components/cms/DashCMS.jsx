import { useState, useEffect } from "react";
import {
  getPosts,
  savePost,
  deletePost,
  getProjects,
  saveProject,
  deleteProject,
  getComments,
  deleteComment,
} from "../../data/cmsStore";

export default function DashCMS() {
  const [tab, setTab] = useState("posts"); // 'posts' | 'projects' | 'comments'
  const [posts, setPosts] = useState([]);
  const [projects, setProjects] = useState([]);
  const [comments, setComments] = useState([]);

  // Post form state
  const [editingPost, setEditingPost] = useState(null);
  const [postTitle, setPostTitle] = useState("");
  const [postCategory, setPostCategory] = useState("Operational Update");
  const [postImage, setPostImage] = useState("");
  const [postExcerpt, setPostExcerpt] = useState("");

  // Project form state
  const [editingProject, setEditingProject] = useState(null);
  const [projClient, setProjClient] = useState("");
  const [projTitle, setProjTitle] = useState("");
  const [projSector, setProjSector] = useState("Mining & Heavy Industry");
  const [projImage, setProjImage] = useState("");
  const [projSummary, setProjSummary] = useState("");
  const [projResult, setProjResult] = useState("");

  const refreshAll = () => {
    setPosts(getPosts());
    setProjects(getProjects());
    setComments(getComments());
  };

  useEffect(() => {
    refreshAll();
  }, []);

  // Post handlers
  const handleSavePost = (e) => {
    e.preventDefault();
    if (!postTitle.trim() || !postExcerpt.trim()) return;

    savePost({
      id: editingPost ? editingPost.id : undefined,
      title: postTitle,
      category: postCategory,
      image: postImage || "https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg",
      excerpt: postExcerpt,
    });

    setEditingPost(null);
    setPostTitle("");
    setPostImage("");
    setPostExcerpt("");
    refreshAll();
  };

  const startEditPost = (p) => {
    setEditingPost(p);
    setPostTitle(p.title);
    setPostCategory(p.category || "Operational Update");
    setPostImage(p.image || "");
    setPostExcerpt(p.excerpt);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeletePost = (id) => {
    if (confirm("Delete this post? It will be removed from the public website.")) {
      deletePost(id);
      refreshAll();
    }
  };

  // Project handlers
  const handleSaveProject = (e) => {
    e.preventDefault();
    if (!projClient.trim() || !projTitle.trim()) return;

    saveProject({
      id: editingProject ? editingProject.id : undefined,
      client: projClient,
      title: projTitle,
      sector: projSector,
      image: projImage || "https://oracsystems.co.zw/wp-content/uploads/2026/06/convyor2-min.jpg",
      summary: projSummary,
      result: projResult,
    });

    setEditingProject(null);
    setProjClient("");
    setProjTitle("");
    setProjImage("");
    setProjSummary("");
    setProjResult("");
    refreshAll();
  };

  const startEditProject = (pr) => {
    setEditingProject(pr);
    setProjClient(pr.client);
    setProjTitle(pr.title);
    setProjSector(pr.sector || "Mining & Heavy Industry");
    setProjImage(pr.image || "");
    setProjSummary(pr.summary);
    setProjResult(pr.result || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteProject = (id) => {
    if (confirm("Delete this project from public portfolio?")) {
      deleteProject(id);
      refreshAll();
    }
  };

  const handleDeleteComment = (id) => {
    if (confirm("Remove this comment?")) {
      deleteComment(id);
      refreshAll();
    }
  };

  return (
    <div style={{ marginTop: 20 }}>
      {/* CMS Sub-nav */}
      <div style={{ display: "flex", gap: 10, borderBottom: "2px solid var(--color-border)", paddingBottom: 14, marginBottom: 28 }}>
        <button
          type="button"
          onClick={() => setTab("posts")}
          className={tab === "posts" ? "btn" : "btn-outline"}
          style={{ padding: "8px 20px", fontSize: 13, borderRadius: 100 }}
        >
          📰 Manage Posts ({posts.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("projects")}
          className={tab === "projects" ? "btn" : "btn-outline"}
          style={{ padding: "8px 20px", fontSize: 13, borderRadius: 100 }}
        >
          🏗️ Manage Projects ({projects.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("comments")}
          className={tab === "comments" ? "btn" : "btn-outline"}
          style={{ padding: "8px 20px", fontSize: 13, borderRadius: 100 }}
        >
          💬 Moderate Comments ({comments.length})
        </button>
      </div>

      {/* ─── TAB 1: POSTS ────────────────────────────────────── */}
      {tab === "posts" && (
        <div style={{ display: "grid", gap: 28 }}>
          {/* Post Form */}
          <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700 }}>
              {editingPost ? "✏️ Edit News Post" : "➕ Create Facebook-Style News Post"}
            </h3>
            <form onSubmit={handleSavePost} style={{ display: "grid", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 14 }}>
                <input
                  type="text"
                  className="field"
                  placeholder="Post Headline (e.g. Expanded Machining Capacity at Bluffhill Hub)"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  required
                />
                <select
                  className="field"
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value)}
                >
                  <option value="Operational Update">Operational Update</option>
                  <option value="Project Milestone">Project Milestone</option>
                  <option value="Equipment Arrival">Equipment Arrival</option>
                  <option value="SHEQ & Safety">SHEQ & Safety</option>
                </select>
              </div>

              <input
                type="url"
                className="field"
                placeholder="Image URL (e.g. https://oracsystems.co.zw/wp-content/uploads/2026/06/OSP004.jpg)"
                value={postImage}
                onChange={(e) => setPostImage(e.target.value)}
              />

              <textarea
                className="field"
                rows={3}
                placeholder="Post Excerpt / Briefing..."
                value={postExcerpt}
                onChange={(e) => setPostExcerpt(e.target.value)}
                required
              />

              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn" style={{ padding: "10px 24px", fontSize: 13 }}>
                  {editingPost ? "Save Changes" : "Publish to Website Feed"}
                </button>
                {editingPost && (
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: "10px 20px", fontSize: 13 }}
                    onClick={() => {
                      setEditingPost(null);
                      setPostTitle("");
                      setPostImage("");
                      setPostExcerpt("");
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Posts Table */}
          <div className="glass" style={{ padding: 24, borderRadius: 16, overflowX: "auto" }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700 }}>Published Articles</h3>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--color-border)", textAlign: "left" }}>
                  <th style={{ padding: "10px 8px" }}>Title</th>
                  <th style={{ padding: "10px 8px" }}>Category</th>
                  <th style={{ padding: "10px 8px" }}>Date</th>
                  <th style={{ padding: "10px 8px" }}>Likes</th>
                  <th style={{ padding: "10px 8px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p.id} style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                    <td style={{ padding: "12px 8px", fontWeight: 600 }}>{p.title}</td>
                    <td style={{ padding: "12px 8px" }}>
                      <span className="tag" style={{ fontSize: 10 }}>{p.category}</span>
                    </td>
                    <td style={{ padding: "12px 8px", color: "var(--color-text-muted)" }}>{p.date}</td>
                    <td style={{ padding: "12px 8px", color: "#e11d48", fontWeight: 700 }}>❤️ {p.likes || 0}</td>
                    <td style={{ padding: "12px 8px", textAlign: "right", whiteSpace: "nowrap" }}>
                      <button
                        type="button"
                        onClick={() => startEditPost(p)}
                        style={{ marginRight: 8, padding: "4px 10px", borderRadius: 4, background: "none", border: "1px solid var(--color-primary)", color: "var(--color-primary)", cursor: "pointer", fontSize: 12 }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePost(p.id)}
                        style={{ padding: "4px 10px", borderRadius: 4, background: "none", border: "1px solid #e11d48", color: "#e11d48", cursor: "pointer", fontSize: 12 }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── TAB 2: PROJECTS ─────────────────────────────────── */}
      {tab === "projects" && (
        <div style={{ display: "grid", gap: 28 }}>
          {/* Project Form */}
          <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700 }}>
              {editingProject ? "✏️ Edit Project" : "➕ Add Completed Engineering Project"}
            </h3>
            <form onSubmit={handleSaveProject} style={{ display: "grid", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1fr", gap: 14 }}>
                <input
                  type="text"
                  className="field"
                  placeholder="Client (e.g. Zimplats)"
                  value={projClient}
                  onChange={(e) => setProjClient(e.target.value)}
                  required
                />
                <input
                  type="text"
                  className="field"
                  placeholder="Project Title (e.g. Overland Conveyor Structure)"
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  required
                />
                <select
                  className="field"
                  value={projSector}
                  onChange={(e) => setProjSector(e.target.value)}
                >
                  <option value="Platinum & Mining">Platinum & Mining</option>
                  <option value="Power Generation">Power Generation</option>
                  <option value="Civil Infrastructure">Civil Infrastructure</option>
                  <option value="Gold Processing">Gold Processing</option>
                </select>
              </div>

              <input
                type="url"
                className="field"
                placeholder="Image URL"
                value={projImage}
                onChange={(e) => setProjImage(e.target.value)}
              />

              <textarea
                className="field"
                rows={2}
                placeholder="Project Summary..."
                value={projSummary}
                onChange={(e) => setProjSummary(e.target.value)}
                required
              />

              <input
                type="text"
                className="field"
                placeholder="Verified Outcome & Impact (e.g. Commissioned on time with zero incidents)"
                value={projResult}
                onChange={(e) => setProjResult(e.target.value)}
              />

              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn" style={{ padding: "10px 24px", fontSize: 13 }}>
                  {editingProject ? "Save Project" : "Add to Live Portfolio"}
                </button>
                {editingProject && (
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: "10px 20px", fontSize: 13 }}
                    onClick={() => {
                      setEditingProject(null);
                      setProjClient("");
                      setProjTitle("");
                      setProjImage("");
                      setProjSummary("");
                      setProjResult("");
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Projects Table */}
          <div className="glass" style={{ padding: 24, borderRadius: 16, overflowX: "auto" }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700 }}>Portfolio Case Studies</h3>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--color-border)", textAlign: "left" }}>
                  <th style={{ padding: "10px 8px" }}>Client</th>
                  <th style={{ padding: "10px 8px" }}>Title</th>
                  <th style={{ padding: "10px 8px" }}>Sector</th>
                  <th style={{ padding: "10px 8px" }}>Likes</th>
                  <th style={{ padding: "10px 8px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((pr) => (
                  <tr key={pr.id} style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                    <td style={{ padding: "12px 8px", fontWeight: 700, color: "var(--color-primary)" }}>{pr.client}</td>
                    <td style={{ padding: "12px 8px" }}>{pr.title}</td>
                    <td style={{ padding: "12px 8px" }}>
                      <span className="tag" style={{ fontSize: 10 }}>{pr.sector}</span>
                    </td>
                    <td style={{ padding: "12px 8px", color: "#e11d48", fontWeight: 700 }}>❤️ {pr.likes || 0}</td>
                    <td style={{ padding: "12px 8px", textAlign: "right", whiteSpace: "nowrap" }}>
                      <button
                        type="button"
                        onClick={() => startEditProject(pr)}
                        style={{ marginRight: 8, padding: "4px 10px", borderRadius: 4, background: "none", border: "1px solid var(--color-primary)", color: "var(--color-primary)", cursor: "pointer", fontSize: 12 }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(pr.id)}
                        style={{ padding: "4px 10px", borderRadius: 4, background: "none", border: "1px solid #e11d48", color: "#e11d48", cursor: "pointer", fontSize: 12 }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─── TAB 3: COMMENTS MODERATION ──────────────────────── */}
      {tab === "comments" && (
        <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700 }}>Visitor Inquiries & Comments Queue</h3>
          {comments.length === 0 ? (
            <p style={{ color: "var(--color-text-muted)", fontStyle: "italic" }}>No comments in the moderation queue.</p>
          ) : (
            <div style={{ display: "grid", gap: 14 }}>
              {comments.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: "16px 20px",
                    background: "var(--color-bg)",
                    borderRadius: 12,
                    border: "1px solid var(--color-border)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                      <strong style={{ fontSize: 14 }}>{c.name}</strong>
                      {c.company && (
                        <span style={{ fontSize: 12, color: "var(--color-primary)", fontWeight: 600 }}>
                          ({c.company})
                        </span>
                      )}
                      <span style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                        {new Date(c.createdAt).toLocaleString("en-GB")}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-muted)" }}>{c.text}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteComment(c.id)}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 100,
                      background: "none",
                      border: "1px solid #e11d48",
                      color: "#e11d48",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
