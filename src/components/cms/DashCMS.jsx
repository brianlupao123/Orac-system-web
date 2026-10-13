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
  getPages,
  savePage,
  resetPage,
  COMMON_ORAC_IMAGES,
  getWpConfig,
  saveWpConfig,
  testWpConnection,
  syncWpPostsToLocal,
} from "../../data/cmsStore";
import {
  FileText,
  Briefcase,
  MessageSquare,
  Layout,
  Plus,
  Trash2,
  Edit3,
  Check,
  Globe,
  RefreshCw,
  ExternalLink,
  Settings,
  Wifi,
  CloudDownload,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function DashCMS() {
  const [tab, setTab] = useState("posts"); // 'posts' | 'projects' | 'pages' | 'comments'
  const [posts, setPosts] = useState([]);
  const [projects, setProjects] = useState([]);
  const [comments, setComments] = useState([]);
  const [pages, setPages] = useState([]);

  // WordPress live sync state
  const [wpConfig, setWpConfig] = useState(getWpConfig);
  const [showWpSettings, setShowWpSettings] = useState(false);
  const [wpTesting, setWpTesting] = useState(false);
  const [wpSyncing, setWpSyncing] = useState(false);
  const [wpStatusMsg, setWpStatusMsg] = useState(null);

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

  // Page manager state
  const [selectedPageId, setSelectedPageId] = useState("home");
  const [pageForm, setPageForm] = useState(null);
  const [pageSavedMessage, setPageSavedMessage] = useState("");

  const refreshAll = () => {
    setPosts(getPosts());
    setProjects(getProjects());
    setComments(getComments());
    const allPages = getPages();
    setPages(allPages);
    const curr = allPages.find((p) => p.id === selectedPageId) || allPages[0];
    if (curr) setPageForm({ ...curr });
  };

  useEffect(() => {
    refreshAll();
  }, []);

  useEffect(() => {
    const curr = pages.find((p) => p.id === selectedPageId);
    if (curr) setPageForm({ ...curr });
    setPageSavedMessage("");
  }, [selectedPageId]);

  // ── Post Handlers ──────────────────────────────────────────────
  const handleSavePost = (e) => {
    e.preventDefault();
    if (!postTitle.trim() || !postExcerpt.trim()) return;

    savePost({
      id: editingPost ? editingPost.id : undefined,
      title: postTitle,
      category: postCategory,
      image: postImage || COMMON_ORAC_IMAGES[0].url,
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
    if (confirm("Delete this post? It will be removed from the public website feed.")) {
      deletePost(id);
      refreshAll();
    }
  };

  // ── Project Handlers ───────────────────────────────────────────
  const handleSaveProject = (e) => {
    e.preventDefault();
    if (!projClient.trim() || !projTitle.trim()) return;

    saveProject({
      id: editingProject ? editingProject.id : undefined,
      client: projClient,
      title: projTitle,
      sector: projSector,
      image: projImage || COMMON_ORAC_IMAGES[1].url,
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

  // ── Page Manager Handlers ──────────────────────────────────────
  const handleSavePage = (e) => {
    e.preventDefault();
    if (!pageForm) return;
    savePage(pageForm);
    setPageSavedMessage("✓ Page details updated and published to live website!");
    refreshAll();
    setTimeout(() => setPageSavedMessage(""), 4000);
  };

  const handleResetPage = () => {
    if (confirm(`Reset page "${pageForm?.name}" to factory default settings?`)) {
      resetPage(selectedPageId);
      refreshAll();
      setPageSavedMessage("Page reset to defaults.");
      setTimeout(() => setPageSavedMessage(""), 3000);
    }
  };

  // ── Comment Handlers ───────────────────────────────────────────
  const handleDeleteComment = (id) => {
    if (confirm("Remove this comment permanently?")) {
      deleteComment(id);
      refreshAll();
    }
  };

  // ── WordPress REST API Handlers ───────────────────────────────
  const handleTestWp = async () => {
    setWpTesting(true);
    setWpStatusMsg(null);
    const res = await testWpConnection(wpConfig.apiUrl);
    setWpTesting(false);
    setWpStatusMsg(res);
  };

  const handleSyncWp = async () => {
    setWpSyncing(true);
    setWpStatusMsg(null);
    try {
      const res = await syncWpPostsToLocal();
      setWpSyncing(false);
      setWpStatusMsg({
        ok: res.ok,
        message: res.ok
          ? `✓ Successfully synced ${res.count} articles from live WordPress REST API!`
          : res.message,
      });
      refreshAll();
    } catch (err) {
      setWpSyncing(false);
      setWpStatusMsg({
        ok: false,
        message: `Sync connection error: ${err.message}. Check WordPress endpoint or network.`,
      });
    }
  };

  const handleSaveWpConfig = (e) => {
    e.preventDefault();
    saveWpConfig(wpConfig);
    setWpStatusMsg({ ok: true, message: "WordPress REST API configuration saved." });
    setTimeout(() => setShowWpSettings(false), 2000);
  };

  // ── WordPress Export ───────────────────────────────────────────
  const handleExportWordpressJson = () => {
    const payload = {
      site: "Orac Systems",
      exportedAt: new Date().toISOString(),
      posts: posts,
      projects: projects,
      pages: pages,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orac-systems-cms-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ marginTop: 10 }}>
      {/* WordPress & CMS Status Banner */}
      <div
        className="glass"
        style={{
          padding: "18px 22px",
          borderRadius: 14,
          marginBottom: 24,
          borderLeft: "4px solid var(--color-primary)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Globe size={18} color="var(--color-primary)" />
              <strong style={{ fontSize: 14 }}>Orac Systems Enterprise CMS Engine</strong>
              <span
                style={{
                  fontSize: 11,
                  background: "rgba(58, 134, 192, 0.15)",
                  color: "var(--color-primary)",
                  padding: "2px 8px",
                  borderRadius: 100,
                  fontWeight: 700,
                }}
              >
                WordPress REST API Ready
              </span>
            </div>
            <p style={{ margin: "4px 0 0", fontSize: 12.5, color: "var(--color-text-muted)" }}>
              Endpoint: <code style={{ fontSize: 12, background: "rgba(0,0,0,0.05)", padding: "1px 6px", borderRadius: 4 }}>{wpConfig.apiUrl}</code>
              {wpConfig.lastSync && (
                <span> · Last Sync: {new Date(wpConfig.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              )}
            </p>
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={handleSyncWp}
              disabled={wpSyncing}
              className="btn btn-glow"
              style={{ padding: "8px 16px", fontSize: 12, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <CloudDownload size={13} />
              {wpSyncing ? "Syncing..." : "Sync from WordPress"}
            </button>

            <button
              type="button"
              onClick={handleTestWp}
              disabled={wpTesting}
              className="btn-outline"
              style={{ padding: "8px 14px", fontSize: 12, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Wifi size={13} />
              {wpTesting ? "Testing..." : "Test WP Connection"}
            </button>

            <button
              type="button"
              onClick={() => setShowWpSettings(!showWpSettings)}
              className="btn-outline"
              style={{ padding: "8px 12px", fontSize: 12, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 6 }}
              title="Configure WordPress Endpoint & Credentials"
            >
              <Settings size={13} />
              Settings
            </button>

            <button
              type="button"
              onClick={handleExportWordpressJson}
              className="btn-outline"
              style={{ padding: "8px 14px", fontSize: 12, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <ExternalLink size={13} /> Export JSON
            </button>
          </div>
        </div>

        {/* Live Feedback Message */}
        {wpStatusMsg && (
          <div
            style={{
              marginTop: 14,
              padding: "10px 14px",
              borderRadius: 8,
              fontSize: 12.5,
              fontWeight: 600,
              background: wpStatusMsg.ok ? "rgba(112, 163, 9, 0.12)" : "rgba(239, 68, 68, 0.12)",
              color: wpStatusMsg.ok ? "#3f6212" : "#991b1b",
              border: `1px solid ${wpStatusMsg.ok ? "rgba(112, 163, 9, 0.3)" : "rgba(239, 68, 68, 0.3)"}`,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            {wpStatusMsg.ok ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{wpStatusMsg.message}</span>
          </div>
        )}

        {/* Expandable WordPress REST API Configuration Form */}
        {showWpSettings && (
          <form
            onSubmit={handleSaveWpConfig}
            style={{
              marginTop: 16,
              paddingTop: 16,
              borderTop: "1px solid var(--color-border)",
              display: "grid",
              gap: 12,
            }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                  WordPress REST API Endpoint:
                </label>
                <input
                  type="url"
                  className="field"
                  value={wpConfig.apiUrl}
                  onChange={(e) => setWpConfig({ ...wpConfig, apiUrl: e.target.value })}
                  placeholder="https://oracsystems.co.zw/wp-json/wp/v2"
                  required
                  style={{ width: "100%", padding: "8px 12px", fontSize: 13, borderRadius: 6 }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                  WP Username (Optional for Publishing):
                </label>
                <input
                  type="text"
                  className="field"
                  value={wpConfig.username}
                  onChange={(e) => setWpConfig({ ...wpConfig, username: e.target.value })}
                  placeholder="admin or editor username"
                  style={{ width: "100%", padding: "8px 12px", fontSize: 13, borderRadius: 6 }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                  Application Password (Optional):
                </label>
                <input
                  type="password"
                  className="field"
                  value={wpConfig.appPassword}
                  onChange={(e) => setWpConfig({ ...wpConfig, appPassword: e.target.value })}
                  placeholder="xxxx xxxx xxxx xxxx"
                  style={{ width: "100%", padding: "8px 12px", fontSize: 13, borderRadius: 6 }}
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <button type="submit" className="btn btn-glow" style={{ padding: "8px 20px", fontSize: 12, borderRadius: 100 }}>
                Save Settings
              </button>
              <button
                type="button"
                onClick={() => setShowWpSettings(false)}
                className="btn-outline"
                style={{ padding: "8px 16px", fontSize: 12, borderRadius: 100 }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Main CMS Tab Navigation */}
      <div
        style={{
          display: "flex",
          gap: 8,
          borderBottom: "2px solid var(--color-border)",
          paddingBottom: 14,
          marginBottom: 28,
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          onClick={() => setTab("posts")}
          className={tab === "posts" ? "btn" : "btn-outline"}
          style={{ padding: "9px 20px", fontSize: 13, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 7 }}
        >
          <FileText size={15} /> News &amp; Updates ({posts.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("projects")}
          className={tab === "projects" ? "btn" : "btn-outline"}
          style={{ padding: "9px 20px", fontSize: 13, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 7 }}
        >
          <Briefcase size={15} /> Projects &amp; Case Studies ({projects.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("pages")}
          className={tab === "pages" ? "btn" : "btn-outline"}
          style={{ padding: "9px 20px", fontSize: 13, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 7 }}
        >
          <Layout size={15} /> Page Banners &amp; Copy ({pages.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("comments")}
          className={tab === "comments" ? "btn" : "btn-outline"}
          style={{ padding: "9px 20px", fontSize: 13, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 7 }}
        >
          <MessageSquare size={15} /> Moderate Comments ({comments.length})
        </button>
      </div>

      {/* ─── TAB 1: POSTS (NEWS & UPDATES) ────────────────────── */}
      {tab === "posts" && (
        <div style={{ display: "grid", gap: 28 }}>
          {/* Facebook-style composer */}
          <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: "var(--color-primary)",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: 14,
                }}
              >
                OS
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                  {editingPost ? "Edit News Article" : "Create Facebook-Style Post"}
                </h3>
                <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                  Broadcast equipment updates, project completions, or company announcements
                </span>
              </div>
            </div>

            <form onSubmit={handleSavePost} style={{ display: "grid", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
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
                  <option value="SHEQ & Safety">SHEQ &amp; Safety</option>
                  <option value="Mining Reliability">Mining Reliability</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "var(--color-text-muted)", marginBottom: 6, display: "block" }}>
                  Attach Photo (Select 1-click thumbnail or enter custom URL):
                </label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                  {COMMON_ORAC_IMAGES.map((img) => (
                    <button
                      key={img.label}
                      type="button"
                      onClick={() => setPostImage(img.url)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "4px 10px",
                        borderRadius: 100,
                        border: postImage === img.url ? "2px solid var(--color-primary)" : "1px solid var(--color-border)",
                        background: postImage === img.url ? "rgba(1, 70, 139, 0.1)" : "var(--color-bg)",
                        cursor: "pointer",
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      <img src={img.url} alt="" style={{ width: 16, height: 16, borderRadius: "50%", objectFit: "cover" }} />
                      {img.label}
                    </button>
                  ))}
                </div>
                <input
                  type="url"
                  className="field"
                  placeholder="Or enter custom Image URL..."
                  value={postImage}
                  onChange={(e) => setPostImage(e.target.value)}
                />
              </div>

              <textarea
                className="field"
                rows={3}
                placeholder="Post Excerpt / Briefing details..."
                value={postExcerpt}
                onChange={(e) => setPostExcerpt(e.target.value)}
                required
              />

              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <button type="submit" className="btn" style={{ padding: "10px 24px", fontSize: 13, borderRadius: 100 }}>
                  {editingPost ? "Save Changes" : "Publish to News Feed"}
                </button>
                {editingPost && (
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: "10px 20px", fontSize: 13, borderRadius: 100 }}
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
            <h3 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700 }}>Published Articles ({posts.length})</h3>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--color-border)", textAlign: "left" }}>
                  <th style={{ padding: "10px 8px" }}>Photo</th>
                  <th style={{ padding: "10px 8px" }}>Headline</th>
                  <th style={{ padding: "10px 8px" }}>Category</th>
                  <th style={{ padding: "10px 8px" }}>Date</th>
                  <th style={{ padding: "10px 8px" }}>Likes</th>
                  <th style={{ padding: "10px 8px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p.id} style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                    <td style={{ padding: "10px 8px" }}>
                      <img src={p.image} alt="" style={{ width: 44, height: 32, borderRadius: 6, objectFit: "cover" }} />
                    </td>
                    <td style={{ padding: "12px 8px", fontWeight: 600, maxWidth: 300 }}>{p.title}</td>
                    <td style={{ padding: "12px 8px" }}>
                      <span className="tag" style={{ fontSize: 10 }}>{p.category}</span>
                    </td>
                    <td style={{ padding: "12px 8px", color: "var(--color-text-muted)" }}>{p.date}</td>
                    <td style={{ padding: "12px 8px", fontWeight: 700, color: "var(--color-primary)" }}>❤️ {p.likes || 0}</td>
                    <td style={{ padding: "12px 8px", textAlign: "right", whiteSpace: "nowrap" }}>
                      <button
                        type="button"
                        onClick={() => startEditPost(p)}
                        className="btn-outline"
                        style={{ padding: "4px 10px", fontSize: 11, borderRadius: 6, marginRight: 6 }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePost(p.id)}
                        style={{ padding: "4px 10px", fontSize: 11, borderRadius: 6, background: "rgba(239, 68, 68, 0.1)", color: "#b00020", border: "1px solid rgba(239, 68, 68, 0.3)", cursor: "pointer" }}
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

      {/* ─── TAB 2: PROJECTS (CASE STUDIES) ──────────────────── */}
      {tab === "projects" && (
        <div style={{ display: "grid", gap: 28 }}>
          {/* Project Form */}
          <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700 }}>
              {editingProject ? "✏️ Edit Project Case Study" : "➕ Add Completed Project / Case Study"}
            </h3>
            <form onSubmit={handleSaveProject} style={{ display: "grid", gap: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
                <input
                  type="text"
                  className="field"
                  placeholder="Client Name (e.g. Zimplats, Mimosa Mining, Metallon)"
                  value={projClient}
                  onChange={(e) => setProjClient(e.target.value)}
                  required
                />
                <input
                  type="text"
                  className="field"
                  placeholder="Project Title (e.g. Tailings Slurry Pipeline Installation)"
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  required
                />
                <input
                  type="text"
                  className="field"
                  placeholder="Sector (e.g. Platinum Extraction / Heavy Gold Mining)"
                  value={projSector}
                  onChange={(e) => setProjSector(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "var(--color-text-muted)", marginBottom: 6, display: "block" }}>
                  Project Photo (1-click attachment):
                </label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                  {COMMON_ORAC_IMAGES.map((img) => (
                    <button
                      key={img.label}
                      type="button"
                      onClick={() => setProjImage(img.url)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "4px 10px",
                        borderRadius: 100,
                        border: projImage === img.url ? "2px solid var(--color-primary)" : "1px solid var(--color-border)",
                        background: projImage === img.url ? "rgba(1, 70, 139, 0.1)" : "var(--color-bg)",
                        cursor: "pointer",
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      <img src={img.url} alt="" style={{ width: 16, height: 16, borderRadius: "50%", objectFit: "cover" }} />
                      {img.label}
                    </button>
                  ))}
                </div>
                <input
                  type="url"
                  className="field"
                  placeholder="Image URL..."
                  value={projImage}
                  onChange={(e) => setProjImage(e.target.value)}
                />
              </div>

              <textarea
                className="field"
                rows={3}
                placeholder="Scope Summary (What was fabricated, replaced, or installed)..."
                value={projSummary}
                onChange={(e) => setProjSummary(e.target.value)}
                required
              />

              <input
                type="text"
                className="field"
                placeholder="Verified Outcome (e.g. Commissioned on time with zero downtime during shutdown)"
                value={projResult}
                onChange={(e) => setProjResult(e.target.value)}
              />

              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="btn" style={{ padding: "10px 24px", fontSize: 13, borderRadius: 100 }}>
                  {editingProject ? "Update Project" : "Publish Project to Portfolio"}
                </button>
                {editingProject && (
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: "10px 20px", fontSize: 13, borderRadius: 100 }}
                    onClick={() => {
                      setEditingProject(null);
                      setProjClient("");
                      setProjTitle("");
                      setProjImage("");
                      setProjSummary("");
                      setProjResult("");
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Projects Table */}
          <div className="glass" style={{ padding: 24, borderRadius: 16, overflowX: "auto" }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700 }}>Published Project Portfolio ({projects.length})</h3>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--color-border)", textAlign: "left" }}>
                  <th style={{ padding: "10px 8px" }}>Photo</th>
                  <th style={{ padding: "10px 8px" }}>Client</th>
                  <th style={{ padding: "10px 8px" }}>Project Title</th>
                  <th style={{ padding: "10px 8px" }}>Sector</th>
                  <th style={{ padding: "10px 8px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((pr) => (
                  <tr key={pr.id} style={{ borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
                    <td style={{ padding: "10px 8px" }}>
                      <img src={pr.image} alt="" style={{ width: 44, height: 32, borderRadius: 6, objectFit: "cover" }} />
                    </td>
                    <td style={{ padding: "12px 8px", fontWeight: 700, color: "var(--color-primary)" }}>{pr.client}</td>
                    <td style={{ padding: "12px 8px", fontWeight: 600 }}>{pr.title}</td>
                    <td style={{ padding: "12px 8px", color: "var(--color-text-muted)" }}>{pr.sector}</td>
                    <td style={{ padding: "12px 8px", textAlign: "right", whiteSpace: "nowrap" }}>
                      <button
                        type="button"
                        onClick={() => startEditProject(pr)}
                        className="btn-outline"
                        style={{ padding: "4px 10px", fontSize: 11, borderRadius: 6, marginRight: 6 }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(pr.id)}
                        style={{ padding: "4px 10px", fontSize: 11, borderRadius: 6, background: "rgba(239, 68, 68, 0.1)", color: "#b00020", border: "1px solid rgba(239, 68, 68, 0.3)", cursor: "pointer" }}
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

      {/* ─── TAB 3: PAGES & BANNERS MANAGER (NEW) ─────────────── */}
      {tab === "pages" && (
        <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 24, alignItems: "start" }}>
          {/* Page Picker Sidebar */}
          <div className="glass" style={{ padding: 20, borderRadius: 16 }}>
            <h4 style={{ margin: "0 0 14px", fontSize: 15, fontWeight: 700 }}>Select Page to Edit</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {pages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPageId(p.id)}
                  style={{
                    padding: "10px 14px",
                    borderRadius: 8,
                    textAlign: "left",
                    border: selectedPageId === p.id ? "2px solid var(--color-primary)" : "1px solid var(--color-border)",
                    background: selectedPageId === p.id ? "rgba(1, 70, 139, 0.08)" : "transparent",
                    color: selectedPageId === p.id ? "var(--color-primary)" : "var(--color-text)",
                    fontWeight: selectedPageId === p.id ? 700 : 500,
                    cursor: "pointer",
                    fontSize: 13,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>{p.name}</span>
                  <span style={{ fontSize: 11, opacity: 0.7 }}>{p.path}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Page Content Form */}
          {pageForm && (
            <div className="glass" style={{ padding: 28, borderRadius: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 19, fontWeight: 700 }}>
                    Editing: {pageForm.name} ({pageForm.path})
                  </h3>
                  <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                    Updates hero headline, banner image, and lead introductory copy
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleResetPage}
                  className="btn-outline"
                  style={{ padding: "6px 14px", fontSize: 12, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 5 }}
                >
                  <RefreshCw size={12} /> Reset to Default
                </button>
              </div>

              {pageSavedMessage && (
                <div style={{ padding: "10px 16px", background: "rgba(16, 185, 129, 0.15)", color: "#065f46", borderRadius: 8, marginBottom: 16, fontSize: 13, fontWeight: 600 }}>
                  {pageSavedMessage}
                </div>
              )}

              <form onSubmit={handleSavePage} style={{ display: "grid", gap: 16 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, display: "block", marginBottom: 6 }}>
                    Top Badge / Tagline
                  </label>
                  <input
                    type="text"
                    className="field"
                    value={pageForm.heroBadge || ""}
                    onChange={(e) => setPageForm({ ...pageForm, heroBadge: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, display: "block", marginBottom: 6 }}>
                    Page Main Heading
                  </label>
                  <input
                    type="text"
                    className="field"
                    value={pageForm.title || ""}
                    onChange={(e) => setPageForm({ ...pageForm, title: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, display: "block", marginBottom: 6 }}>
                    Subtitle / Banner Description
                  </label>
                  <input
                    type="text"
                    className="field"
                    value={pageForm.subtitle || ""}
                    onChange={(e) => setPageForm({ ...pageForm, subtitle: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, display: "block", marginBottom: 6 }}>
                    Banner Background Image (Select thumbnail or paste URL)
                  </label>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                    {COMMON_ORAC_IMAGES.map((img) => (
                      <button
                        key={img.label}
                        type="button"
                        onClick={() => setPageForm({ ...pageForm, bannerImage: img.url })}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "4px 10px",
                          borderRadius: 100,
                          border: pageForm.bannerImage === img.url ? "2px solid var(--color-primary)" : "1px solid var(--color-border)",
                          background: pageForm.bannerImage === img.url ? "rgba(1, 70, 139, 0.1)" : "var(--color-bg)",
                          cursor: "pointer",
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        <img src={img.url} alt="" style={{ width: 16, height: 16, borderRadius: "50%", objectFit: "cover" }} />
                        {img.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="url"
                    className="field"
                    value={pageForm.bannerImage || ""}
                    onChange={(e) => setPageForm({ ...pageForm, bannerImage: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, display: "block", marginBottom: 6 }}>
                    Lead Introductory Copy
                  </label>
                  <textarea
                    className="field"
                    rows={3}
                    value={pageForm.leadText || ""}
                    onChange={(e) => setPageForm({ ...pageForm, leadText: e.target.value })}
                  />
                </div>

                {/* Banner Live Preview */}
                <div style={{ marginTop: 8 }}>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "var(--color-text-muted)", display: "block", marginBottom: 6 }}>
                    Live Banner Preview
                  </label>
                  <div
                    style={{
                      height: 140,
                      borderRadius: 12,
                      overflow: "hidden",
                      position: "relative",
                      backgroundImage: `url(${pageForm.bannerImage})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      display: "flex",
                      alignItems: "center",
                      padding: "0 24px",
                    }}
                  >
                    <div style={{ position: "absolute", inset: 0, background: "rgba(10, 22, 40, 0.45)" }} />
                    <div style={{ position: "relative", zIndex: 2, color: "white" }}>
                      <span style={{ fontSize: 10, background: "rgba(201, 151, 56, 0.9)", padding: "2px 8px", borderRadius: 100, textTransform: "uppercase", fontWeight: 800 }}>
                        {pageForm.heroBadge}
                      </span>
                      <h4 style={{ margin: "4px 0 2px", fontSize: 18, color: "white" }}>{pageForm.title}</h4>
                      <p style={{ margin: 0, fontSize: 12, opacity: 0.9 }}>{pageForm.subtitle}</p>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-glow"
                  style={{ padding: "12px 28px", fontSize: 14, borderRadius: 100, fontWeight: 700, justifySelf: "start" }}
                >
                  Save Page Settings
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 4: MODERATE COMMENTS ─────────────────────────── */}
      {tab === "comments" && (
        <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700 }}>
            Visitor Technical Discussion &amp; Inquiries ({comments.length})
          </h3>
          {comments.length === 0 ? (
            <p style={{ color: "var(--color-text-muted)" }}>No visitor comments have been posted yet.</p>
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
                    gap: 16,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 6 }}>
                      <strong style={{ fontSize: 14 }}>{c.name}</strong>
                      {c.company && (
                        <span style={{ fontSize: 12, color: "var(--color-primary)", fontWeight: 600 }}>
                          ({c.company})
                        </span>
                      )}
                      <span style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                        · {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                      <span className="tag" style={{ fontSize: 10 }}>Target: {c.targetId}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 13.5, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                      "{c.text}"
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteComment(c.id)}
                    style={{
                      background: "rgba(239, 68, 68, 0.1)",
                      color: "#b00020",
                      border: "1px solid rgba(239, 68, 68, 0.3)",
                      padding: "6px 12px",
                      borderRadius: 6,
                      fontSize: 12,
                      cursor: "pointer",
                      fontWeight: 600,
                    }}
                  >
                    Delete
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
