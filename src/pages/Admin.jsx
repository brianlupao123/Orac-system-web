import { useCallback, useEffect, useState } from "react";
import { downloadCsv, fetchChatGaps, fetchEnquiries, getToken, login, setToken, updateEnquiry } from "../adminApi";
import DashCMS from "../components/cms/DashCMS";
import DashSchedule from "../components/cms/DashSchedule";
import { Inbox, Globe, Download, LogOut, Calendar } from "lucide-react";

const STATUSES = ["new", "contacted", "quoted", "won", "lost"];
const TYPE_LABEL = { quote: "Quote", emergency: "EMERGENCY", contact: "Contact", survey: "Survey", chat: "Chat" };
const STATUS_COLOR = { new: "#b00020", contacted: "#b26a00", quoted: "#01468b", won: "#3d7a00", lost: "#777" };

function Login({ onDone }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(password);
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section">
      <form onSubmit={submit} className="container" style={{ maxWidth: 360, display: "grid", gap: 12 }}>
        <h2>Staff sign in</h2>
        <input className="field" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required />
        {error && <p className="alert">{error}</p>}
        <button className="btn" disabled={busy}>
          {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </section>
  );
}

function EnquiryCard({ e, onSaved, onAuthLost }) {
  const [notes, setNotes] = useState(e.notes || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(patch) {
    setSaving(true);
    setError("");
    try {
      onSaved(await updateEnquiry(e.id, patch));
    } catch (err) {
      if (err.status === 401) onAuthLost();
      else setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const urgent = e.type === "emergency";
  const rows = [
    ["Company", e.company],
    ["Site", e.siteLocation],
    ["Survey", e.surveyType],
    ["Preferred", [e.preferredDate, e.preferredTime].filter(Boolean).join(" ")],
    ["Items", (e.items || []).join(", ")],
    ["Message", e.message],
    ["From page", e.page],
  ].filter(([, v]) => v);

  return (
    <article className="card" style={{ borderLeft: `5px solid ${urgent ? "#b00020" : "var(--color-primary)"}`, gap: 8 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <span className="tag" style={urgent ? { color: "#b00020", borderColor: "#b00020" } : undefined}>
            {TYPE_LABEL[e.type] || e.type}
          </span>{" "}
          <strong>{e.name}</strong>
          <span style={{ color: "var(--color-text-muted)", fontSize: 13 }}> · {new Date(e.createdAt).toLocaleString()} · ref {e.id.slice(0, 8).toUpperCase()}</span>
        </div>
        <select
          className="field"
          style={{ width: "auto", color: STATUS_COLOR[e.status], fontWeight: 600 }}
          value={e.status}
          disabled={saving}
          onChange={(ev) => save({ status: ev.target.value })}
          aria-label="Status"
        >
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: 14 }}>
        {e.phone && <a href={`tel:${e.phone.replace(/\s/g, "")}`} style={{ color: "var(--color-primary)", fontWeight: 600 }}>Call {e.phone}</a>}
        {e.email && <a href={`mailto:${e.email}`} style={{ color: "var(--color-primary)", fontWeight: 600 }}>{e.email}</a>}
      </div>

      {rows.map(([k, v]) => (
        <div key={k} style={{ fontSize: 14 }}>
          <strong>{k}:</strong> <span style={{ whiteSpace: "pre-wrap" }}>{v}</span>
        </div>
      ))}

      <textarea className="field" rows={2} placeholder="Internal notes (who called, what was agreed)" value={notes} onChange={(ev) => setNotes(ev.target.value)} />
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <button className="btn-outline" style={{ padding: "8px 16px" }} disabled={saving || notes === (e.notes || "")} onClick={() => save({ notes })}>
          {saving ? "Saving..." : "Save note"}
        </button>
        {error && <span className="alert">{error}</span>}
      </div>
    </article>
  );
}

function ChatGaps({ onLogout }) {
  const [gaps, setGaps] = useState(null);
  useEffect(() => {
    fetchChatGaps()
      .then((d) => setGaps(d.gaps))
      .catch((err) => err.status === 401 && onLogout());
  }, [onLogout]);
  if (!gaps) return null;
  return (
    <details style={{ marginTop: 32 }}>
      <summary style={{ cursor: "pointer", fontWeight: 600 }}>Questions the chat could not answer ({gaps.length})</summary>
      <p style={{ color: "var(--color-text-muted)", fontSize: 14 }}>
        Add answers for the common ones to <code>server/faqs.json</code> so the chat improves. Only unanswered questions are kept.
      </p>
      <ul>
        {gaps.map((g, i) => (
          <li key={i} className="list-row">
            <span>{g.message}</span>
            <span style={{ color: "var(--color-text-muted)", fontSize: 13, whiteSpace: "nowrap" }}>{new Date(g.at).toLocaleDateString()}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

function Dashboard({ onLogout }) {
  const [mainSection, setMainSection] = useState("enquiries");
  const [filters, setFilters] = useState({ type: "", status: "", q: "" });
  const [data, setData] = useState({ enquiries: [], counts: {}, total: 0 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setData(await fetchEnquiries(filters));
      setError("");
    } catch (err) {
      if (err.status === 401) onLogout();
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, onLogout]);

  useEffect(() => {
    load();
    const t = setInterval(() => !document.hidden && load(), 30000); // pick up new leads
    return () => clearInterval(t);
  }, [load]);

  const set = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const replace = (updated) => setData((d) => ({ ...d, enquiries: d.enquiries.map((x) => (x.id === updated.id ? updated : x)) }));

  return (
    <section className="section">
      <div className="container">
        {/* Navigation Tabs */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginBottom: 28, borderBottom: "2px solid var(--color-border)", paddingBottom: 16 }}>
          <button
            type="button"
            onClick={() => setMainSection("enquiries")}
            className={mainSection === "enquiries" ? "btn" : "btn-outline"}
            style={{ padding: "10px 22px", fontSize: 13, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 8 }}
          >
            <Inbox size={16} /> Leads &amp; Enquiries
          </button>
          <button
            type="button"
            onClick={() => setMainSection("cms")}
            className={mainSection === "cms" ? "btn" : "btn-outline"}
            style={{ padding: "10px 22px", fontSize: 13, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 8 }}
          >
            <Globe size={16} /> Content Management (CMS)
          </button>
          <button
            type="button"
            onClick={() => setMainSection("schedule")}
            className={mainSection === "schedule" ? "btn" : "btn-outline"}
            style={{ padding: "10px 22px", fontSize: 13, borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 8 }}
          >
            <Calendar size={16} /> Site Surveys &amp; Mobilization
          </button>

          <span style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            {mainSection === "enquiries" && (
              <button className="btn-outline" style={{ padding: "8px 16px", borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12 }} onClick={() => downloadCsv().catch((e) => (e.status === 401 ? onLogout() : setError(e.message)))}>
                <Download size={14} /> Export CSV
              </button>
            )}
            <button className="btn-outline" style={{ padding: "8px 16px", borderRadius: 100, display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12 }} onClick={onLogout}>
              <LogOut size={14} /> Sign out
            </button>
          </span>
        </div>

        {mainSection === "cms" ? (
          <DashCMS />
        ) : mainSection === "schedule" ? (
          <DashSchedule />
        ) : (
          <>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginBottom: 16 }}>
              <h2 style={{ margin: 0 }}>Enquiries</h2>
              <span style={{ color: "var(--color-text-muted)" }}>
                {data.total} total · <strong style={{ color: STATUS_COLOR.new }}>{data.counts.new || 0} new</strong>
              </span>
            </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
          <select className="field" style={{ width: "auto" }} name="type" value={filters.type} onChange={set} aria-label="Type">
            <option value="">All types</option>
            {Object.entries(TYPE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <select className="field" style={{ width: "auto" }} name="status" value={filters.status} onChange={set} aria-label="Status">
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <input className="field" style={{ width: 240 }} name="q" placeholder="Search name, company, site..." value={filters.q} onChange={set} />
        </div>

        {error && <p className="alert">{error}</p>}
        {loading && <p>Loading...</p>}
        {!loading && data.enquiries.length === 0 && <p style={{ color: "var(--color-text-muted)" }}>No enquiries match.</p>}

        <div style={{ display: "grid", gap: 16 }}>
          {data.enquiries.map((e) => (
            <EnquiryCard key={e.id} e={e} onSaved={replace} onAuthLost={onLogout} />
          ))}
        </div>
        <ChatGaps onLogout={onLogout} />
          </>
        )}
      </div>
    </section>
  );
}

export default function Admin() {
  const [authed, setAuthed] = useState(Boolean(getToken()));

  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Staff · Orac Systems";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex,nofollow";
    document.head.appendChild(meta);
    return () => {
      document.title = prevTitle;
      meta.remove();
    };
  }, []);

  const logout = useCallback(() => {
    setToken("");
    setAuthed(false);
  }, []);

  return authed ? <Dashboard onLogout={logout} /> : <Login onDone={() => setAuthed(true)} />;
}
