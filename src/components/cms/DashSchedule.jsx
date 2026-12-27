import { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  CheckCircle,
  Copy,
  Check,
  Send,
  Building2,
  MapPin,
  AlertCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  fetchSchedule,
  saveSchedule,
  fetchEnquiries,
  updateEnquiry,
} from "../../adminApi";
import { formatSlotDate } from "../../utils/slots";
import { copyToClipboard } from "../../utils/socialShare";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const DEFAULT_SCHEDULE_FALLBACK = {
  enabled: false,
  start: "08:00",
  end: "16:00",
  slotMinutes: 60,
  capacity: 1,
  leadHours: 24,
  horizonDays: 30,
  days: [1, 2, 3, 4, 5],
  breaks: [],
  blockedDates: [],
};

export default function DashSchedule() {
  const [schedule, setSchedule] = useState(DEFAULT_SCHEDULE_FALLBACK);
  const [surveys, setSurveys] = useState([]);
  const [saveMsg, setSaveMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [rosterDate, setRosterDate] = useState(new Date().toISOString().slice(0, 10));
  const [copiedRoster, setCopiedRoster] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setErrorMsg("");
    try {
      const [schedData, enqData] = await Promise.all([
        fetchSchedule(),
        fetchEnquiries(),
      ]);
      if (schedData) setSchedule(schedData);
      const items = (enqData && enqData.items) ? enqData.items : (Array.isArray(enqData) ? enqData : []);
      const surveyList = items.filter((e) => e.type === "survey" || e.slotDate || e.preferredDate);
      setSurveys(surveyList);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load schedule from server.");
      setSurveys([]);
    } finally {
      setLoading(false);
    }
  }

  const handleToggleEnabled = async () => {
    setErrorMsg("");
    const updated = { ...schedule, enabled: !schedule.enabled };
    try {
      const saved = await saveSchedule(updated);
      setSchedule(saved || updated);
      setSaveMsg("Scheduling status updated!");
      setTimeout(() => setSaveMsg(""), 2500);
    } catch (err) {
      setErrorMsg(err.message || "Could not update scheduling status.");
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      const saved = await saveSchedule(schedule);
      setSchedule(saved || schedule);
      setSaveMsg("Working hours & capacity saved successfully!");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch (err) {
      setErrorMsg(err.message || "Could not save schedule settings.");
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    setErrorMsg("");
    try {
      await updateEnquiry(id, { status: newStatus });
      setSurveys((prev) => prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s)));
    } catch (err) {
      setErrorMsg(err.message || "Could not update survey status.");
    }
  };

  // Generate 1-Click WhatsApp Mobilization Roster
  const matchingForDate = surveys.filter(
    (s) => s.slotDate === rosterDate || s.preferredDate === rosterDate
  );

  const generateRosterText = () => {
    const formattedDate = formatSlotDate(rosterDate, true);
    const header = `*ORAC SYSTEMS — FIELD SURVEY MOBILIZATION ROSTER*\n` +
      `📅 *Date:* ${formattedDate}\n` +
      `🏢 *Operations Hub:* Harare Central Directorate\n` +
      `===================================================\n\n`;

    if (matchingForDate.length === 0) {
      return header + `No site surveys currently scheduled for ${formattedDate}.\nCrew on standby for emergency call-outs.`;
    }

    const items = matchingForDate.map((s, idx) => {
      const time = s.slotTime || s.preferredTime || "TBD";
      const client = s.company || s.name || "Client";
      const site = s.siteLocation || "Site Unspecified";
      const scope = s.surveyType || s.message || "General Site Inspection";
      const phone = s.phone || "Not provided";
      const status = (s.status || "requested").toUpperCase();

      return `*SURVEY #${idx + 1} | [${time}]*\n` +
        `• *Client:* ${client}\n` +
        `• *Site Location:* ${site}\n` +
        `• *Scope:* ${scope}\n` +
        `• *Site Contact:* ${s.name} (${phone})\n` +
        `• *Mobilization Status:* ${status}\n` +
        `• *Ref:* ${s.id}\n`;
    }).join("\n---------------------------------------------------\n\n");

    const footer = `\n===================================================\n` +
      `Total Deployments: ${matchingForDate.length}\n` +
      `PPE & SHEQ clearance: confirm with the site before travelling\n` +
      `24/7 Dispatch Control: +263 777 851 134`;

    return header + items + footer;
  };

  const handleCopyRoster = async () => {
    const text = generateRosterText();
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedRoster(true);
      setTimeout(() => setCopiedRoster(false), 2500);
    }
  };

  const handleWhatsAppRoster = () => {
    const text = generateRosterText();
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <div style={{ display: "grid", gap: 32 }}>
      {/* Top Banner: Status & Quick Controls */}
      <div
        className="glass"
        style={{
          padding: "24px 28px",
          borderRadius: 16,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          borderLeft: `5px solid ${schedule.enabled ? "var(--color-primary)" : "#b00020"}`,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: schedule.enabled ? "#10b981" : "#b00020",
                display: "inline-block",
              }}
            />
            <strong style={{ fontSize: 16 }}>
              Online Site Survey Booking is {schedule.enabled ? "ACTIVE" : "SUSPENDED"}
            </strong>
          </div>
          <p style={{ margin: 0, fontSize: 13.5, color: "var(--color-text-muted)" }}>
            Operating Zone: Africa/Harare (UTC+2) • Standard Survey Window: 08:00 – 16:00
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {saveMsg && <span style={{ color: "#059669", fontSize: 13, fontWeight: 700 }}>{saveMsg}</span>}
          <button
            type="button"
            onClick={handleToggleEnabled}
            className={schedule.enabled ? "btn-outline" : "btn"}
            style={{ padding: "10px 22px", borderRadius: 100, fontSize: 13, fontWeight: 700 }}
          >
            {schedule.enabled ? "Suspend Online Booking" : "Enable Online Booking"}
          </button>
        </div>
      </div>

      {errorMsg && <p className="alert">{errorMsg}</p>}
      {loading && <p style={{ color: "var(--color-text-muted)" }}>Loading schedule &amp; surveys from server...</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))", gap: 28 }}>
        {/* Left Column: Schedule Settings */}
        <div className="glass" style={{ padding: "28px 24px", borderRadius: 16 }}>
          <h3 style={{ fontSize: 18, margin: "0 0 16px", fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <Clock size={18} color="var(--color-primary)" />
            Working Hours &amp; Crew Capacity
          </h3>

          <form onSubmit={handleSaveSettings} style={{ display: "grid", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "var(--color-text-muted)", display: "block", marginBottom: 4 }}>
                  Day Start (Harare Time)
                </label>
                <input
                  type="time"
                  className="field"
                  value={schedule.start}
                  onChange={(e) => setSchedule({ ...schedule, start: e.target.value })}
                  style={{ borderRadius: 8, padding: "8px 12px" }}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "var(--color-text-muted)", display: "block", marginBottom: 4 }}>
                  Day End (Harare Time)
                </label>
                <input
                  type="time"
                  className="field"
                  value={schedule.end}
                  onChange={(e) => setSchedule({ ...schedule, end: e.target.value })}
                  style={{ borderRadius: 8, padding: "8px 12px" }}
                  required
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "var(--color-text-muted)", display: "block", marginBottom: 4 }}>
                  Slot Duration (Minutes)
                </label>
                <input
                  type="number"
                  min="30"
                  max="240"
                  step="15"
                  className="field"
                  value={schedule.slotMinutes}
                  onChange={(e) => setSchedule({ ...schedule, slotMinutes: Number(e.target.value) })}
                  style={{ borderRadius: 8, padding: "8px 12px" }}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "var(--color-text-muted)", display: "block", marginBottom: 4 }}>
                  Simultaneous Crews Capacity
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  className="field"
                  value={schedule.capacity}
                  onChange={(e) => setSchedule({ ...schedule, capacity: Number(e.target.value) })}
                  style={{ borderRadius: 8, padding: "8px 12px" }}
                  required
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "var(--color-text-muted)", display: "block", marginBottom: 4 }}>
                  Min Advance Notice (Hours)
                </label>
                <input
                  type="number"
                  min="0"
                  max="72"
                  className="field"
                  value={schedule.leadHours}
                  onChange={(e) => setSchedule({ ...schedule, leadHours: Number(e.target.value) })}
                  style={{ borderRadius: 8, padding: "8px 12px" }}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: "var(--color-text-muted)", display: "block", marginBottom: 4 }}>
                  Booking Window (Days Ahead)
                </label>
                <input
                  type="number"
                  min="7"
                  max="90"
                  className="field"
                  value={schedule.horizonDays}
                  onChange={(e) => setSchedule({ ...schedule, horizonDays: Number(e.target.value) })}
                  style={{ borderRadius: 8, padding: "8px 12px" }}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn" style={{ marginTop: 8, borderRadius: 100, padding: "10px 20px", fontSize: 13.5, fontWeight: 700 }}>
              Save Scheduling Configuration
            </button>
          </form>
        </div>

        {/* Right Column: 1-Click WhatsApp Mobilization Roster */}
        <div className="glass" style={{ padding: "28px 24px", borderRadius: 16 }}>
          <h3 style={{ fontSize: 18, margin: "0 0 12px", fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <Send size={18} color="var(--color-primary)" />
            1-Click Field Survey Dispatch Roster
          </h3>
          <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: "0 0 16px", lineHeight: 1.5 }}>
            Generates a formatted dispatch manifest for the selected day, ready to transmit directly to field surveyors via WhatsApp or email.
          </p>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <label style={{ fontSize: 13, fontWeight: 700 }}>Select Run Date:</label>
            <input
              type="date"
              className="field"
              value={rosterDate}
              onChange={(e) => setRosterDate(e.target.value)}
              style={{ width: "auto", borderRadius: 100, padding: "6px 14px", fontSize: 13 }}
            />
          </div>

          <div
            style={{
              background: "rgba(10, 22, 40, 0.04)",
              borderRadius: 12,
              padding: "16px",
              fontFamily: "monospace",
              fontSize: 12,
              maxHeight: 180,
              overflowY: "auto",
              whiteSpace: "pre-wrap",
              border: "1px solid var(--color-border)",
              marginBottom: 16,
            }}
          >
            {generateRosterText()}
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={handleCopyRoster}
              className="btn-outline"
              style={{
                borderRadius: 100,
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {copiedRoster ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
              <span>{copiedRoster ? "Roster Copied!" : "Copy Roster"}</span>
            </button>

            <button
              type="button"
              onClick={handleWhatsAppRoster}
              style={{
                borderRadius: 100,
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#25D366",
                color: "white",
                border: "none",
                cursor: "pointer",
              }}
            >
              <Send size={14} />
              <span>Forward via WhatsApp</span>
            </button>
          </div>
        </div>
      </div>

      {/* Booked Site Surveys List */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontSize: 20, margin: 0, fontWeight: 700 }}>
            Registered Site Survey Bookings ({surveys.length})
          </h3>
        </div>

        {surveys.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "40px 20px" }}>
            <p style={{ color: "var(--color-text-muted)", margin: 0 }}>
              No site surveys have been requested yet. Client requests from <code>/survey</code> will appear here.
            </p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 14 }}>
            {surveys.map((s) => {
              const dateStr = s.slotDate || s.preferredDate || "Date TBD";
              const timeStr = s.slotTime || s.preferredTime || "Time TBD";

              return (
                <article
                  key={s.id}
                  className="card"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                    gap: 16,
                    borderLeft: "4px solid var(--color-primary)",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                      <span
                        style={{
                          background: "rgba(1, 70, 139, 0.1)",
                          color: "var(--color-primary)",
                          fontSize: 11,
                          fontWeight: 800,
                          padding: "2px 8px",
                          borderRadius: 6,
                          textTransform: "uppercase",
                        }}
                      >
                        {s.surveyType || "Site Survey"}
                      </span>
                      <strong>{s.name}</strong>
                      {s.company && <span style={{ color: "var(--color-text-muted)", fontSize: 13 }}>({s.company})</span>}
                      <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>• Ref {s.id}</span>
                    </div>

                    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: 13.5, marginBottom: 6 }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <MapPin size={13} color="var(--color-primary)" />
                        <strong>Site:</strong> {s.siteLocation || "Unspecified"}
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Calendar size={13} color="var(--color-primary)" />
                        <strong>Window:</strong> {dateStr}, {timeStr}
                      </span>
                    </div>

                    {s.message && (
                      <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--color-text-muted)" }}>
                        <strong>Notes:</strong> {s.message}
                      </p>
                    )}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <select
                      className="field"
                      style={{ width: "auto", fontSize: 12.5, fontWeight: 700, padding: "6px 10px" }}
                      value={s.status || "new"}
                      onChange={(e) => handleStatusChange(s.id, e.target.value)}
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="dispatched">Dispatched</option>
                      <option value="completed">Completed</option>
                      <option value="lost">Cancelled</option>
                    </select>

                    {s.phone && (
                      <a
                        href={`https://api.whatsapp.com/send?phone=${s.phone.replace(/[^0-9]/g, "")}&text=${encodeURIComponent(`Hello ${s.name}, Orac Systems confirms your site survey request (Ref: ${s.id}) for ${dateStr} at ${timeStr}. Our survey crew is being scheduled.`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline"
                        style={{
                          padding: "6px 12px",
                          borderRadius: 100,
                          fontSize: 12,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          borderColor: "#25D366",
                          color: "#15803d",
                        }}
                      >
                        <Send size={12} /> WhatsApp Client
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
