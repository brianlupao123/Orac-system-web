import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuote } from "../context/QuoteContext";
import QuoteIcon from "./QuoteIcon";
import { generateQuotePdf } from "../utils/generateQuotePdf";
import { submitEnquiry } from "../api";
import { formatRfqWhatsApp, whatsappLink } from "../utils/whatsapp";
import { company } from "../data/content";
import { X, Trash2, FileDown, ArrowRight, CheckCircle, AlertTriangle, Send } from "lucide-react";

const QUICK_SERVICES = [
  { id: "tru-trac", title: "TRU-TRAC Conveyor Trackers" },
  { id: "lathe", title: "1200mm Heavy Lathe Machining" },
  { id: "wear-lining", title: "Ceramic & Rubber Wear Lining" },
  { id: "pavers", title: "Orac 3D Geometric Pavers" },
  { id: "smpp", title: "SMPP Structural Fabrication" },
  { id: "crane", title: "Mobile Crane Hire & Rigging" },
];

export default function QuoteDrawer() {
  const { items, remove, clear, add, isDrawerOpen, closeDrawer } = useQuote();
  const navigate = useNavigate();

  const [urgent, setUrgent] = useState(false);
  const [quickForm, setQuickForm] = useState({ name: "", contact: "", location: "", message: "" });
  const [submitStatus, setSubmitStatus] = useState({ state: "idle" }); // idle | sending | done | error

  if (!isDrawerOpen) return null;

  const handleQuickSubmit = async (e) => {
    e.preventDefault();
    if (!quickForm.name || !quickForm.contact) return;
    setSubmitStatus({ state: "sending" });

    try {
      const isEmail = quickForm.contact.includes("@");
      const res = await submitEnquiry({
        name: quickForm.name,
        email: isEmail ? quickForm.contact : "",
        phone: !isEmail ? quickForm.contact : "",
        siteLocation: quickForm.location || "Harare / Site Location",
        type: urgent ? "emergency" : "quote",
        serviceCategory: "Quick RFQ Drawer Dispatch",
        message: quickForm.message || "Submitted via Quick Quote Drawer.",
        items: items.map((i) => i.title),
      });

      setSubmitStatus({ state: "done", id: res.id, savedForm: { ...quickForm } });
      clear();
    } catch (err) {
      setSubmitStatus({ state: "error", message: err.message });
    }
  };

  const handleGoToFullPage = () => {
    closeDrawer();
    navigate("/quote");
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", justifyContent: "flex-end" }}>
      {/* Backdrop */}
      <div
        onClick={closeDrawer}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(10, 22, 40, 0.55)",
          backdropFilter: "blur(6px)",
          transition: "opacity 0.3s ease",
        }}
      />

      {/* Drawer Panel */}
      <div
        role="dialog"
        aria-label="Quote Cart Drawer"
        style={{
          position: "relative",
          zIndex: 10,
          width: "min(460px, 100vw)",
          height: "100%",
          background: "var(--color-bg)",
          boxShadow: "-8px 0 32px rgba(0,0,0,0.2)",
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
          borderLeft: "1px solid var(--color-border)",
        }}
      >
        {/* Top Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid var(--color-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#1F3B5B",
            color: "white",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <QuoteIcon size={28} />
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "white" }}>
                RFQ Cart &amp; Scope
              </h3>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.75)" }}>
                {items.length} capability {items.length === 1 ? "item" : "items"} selected
              </span>
            </div>
          </div>

          <button
            onClick={closeDrawer}
            aria-label="Close quote drawer"
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "none",
              color: "white",
              borderRadius: "50%",
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Drawer Body */}
        <div style={{ padding: "20px 24px", flex: 1, display: "flex", flexDirection: "column" }}>
          {submitStatus.state === "done" ? (
            <div style={{ textAlign: "center", padding: "40px 10px" }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  background: "rgba(112, 163, 9, 0.15)",
                  color: "#70a309",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                }}
              >
                <CheckCircle size={32} />
              </div>
              <h4 style={{ margin: "0 0 8px", fontSize: 20, fontWeight: 700 }}>
                RFQ Successfully Dispatched!
              </h4>
              <p style={{ fontSize: 14, color: "var(--color-text-muted)", margin: "0 0 6px" }}>
                Reference: <strong style={{ color: "var(--color-primary)" }}>{submitStatus.id}</strong>
              </p>
              <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: "0 0 24px", lineHeight: 1.5 }}>
                Our Harare technical team will review your scope and provide a formal quotation within 24h SLAs.
              </p>

              <div style={{ display: "grid", gap: 10 }}>
                <button
                  type="button"
                  onClick={() =>
                    generateQuotePdf({
                      items,
                      form: {
                        name: submitStatus.savedForm?.name,
                        phone: submitStatus.savedForm?.contact,
                        siteLocation: submitStatus.savedForm?.location,
                        message: submitStatus.savedForm?.message,
                      },
                      urgent,
                      referenceId: submitStatus.id,
                    })
                  }
                  className="btn btn-glow"
                  style={{ padding: "10px 18px", fontSize: 13, borderRadius: 100, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}
                >
                  <FileDown size={15} /> Download PDF RFQ Copy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const msg = formatRfqWhatsApp({
                      ref: submitStatus.id,
                      name: submitStatus.savedForm?.name || "Client Representative",
                      phone: submitStatus.savedForm?.contact || "",
                      siteLocation: submitStatus.savedForm?.location || "Harare / Regional Site",
                      message: submitStatus.savedForm?.message || "",
                      items,
                      urgent,
                    });
                    const targetNumber = urgent ? company.emergencyPhone : company.whatsapp;
                    window.open(whatsappLink(msg, targetNumber), "_blank");
                  }}
                  style={{
                    padding: "10px 18px",
                    fontSize: 13,
                    borderRadius: 100,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    fontWeight: 700,
                    background: "#25D366",
                    color: "white",
                    border: "none",
                    cursor: "pointer",
                    boxShadow: "0 2px 8px rgba(37, 211, 102, 0.25)"
                  }}
                >
                  <Send size={14} /> Forward to Engineering WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitStatus({ state: "idle" });
                    closeDrawer();
                  }}
                  className="btn-outline"
                  style={{ padding: "10px 18px", fontSize: 13, borderRadius: 100 }}
                >
                  Close Drawer
                </button>
              </div>
            </div>
          ) : items.length > 0 ? (
            <>
              {/* Active Items List */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "var(--color-text-muted)", letterSpacing: 0.5 }}>
                    Selected Work Packages:
                  </span>
                  <button
                    type="button"
                    onClick={clear}
                    style={{ background: "none", border: "none", color: "#b00020", fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}
                  >
                    Clear All
                  </button>
                </div>

                <div style={{ display: "grid", gap: 8 }}>
                  {items.map((i, idx) => (
                    <div
                      key={i.id}
                      style={{
                        padding: "10px 14px",
                        background: "var(--color-bg-alt)",
                        borderRadius: 8,
                        border: "1px solid var(--color-border)",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 11, fontWeight: 800, color: "var(--color-primary)", background: "rgba(1, 70, 139, 0.1)", width: 20, height: 20, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          {idx + 1}
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{i.title}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(i.id)}
                        title="Remove service"
                        style={{ background: "none", border: "none", color: "#b00020", cursor: "pointer", padding: 4 }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* PDF Document Button */}
              <button
                type="button"
                onClick={() =>
                  generateQuotePdf({
                    items,
                    form: {
                      name: quickForm.name,
                      phone: quickForm.contact,
                      siteLocation: quickForm.location,
                      message: quickForm.message,
                    },
                    urgent,
                  })
                }
                style={{
                  background: "rgba(58, 134, 192, 0.08)",
                  border: "1.5px solid rgba(58, 134, 192, 0.3)",
                  color: "var(--color-primary)",
                  padding: "10px 14px",
                  borderRadius: 8,
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  marginBottom: 20,
                  transition: "all 0.2s",
                }}
              >
                <FileDown size={16} /> Download Branded PDF RFQ
              </button>

              {/* Quick RFQ Dispatch Form */}
              <div style={{ background: "var(--color-bg-alt)", padding: "16px 18px", borderRadius: 12, border: "1px solid var(--color-border)", marginBottom: 20 }}>
                <h4 style={{ margin: "0 0 12px", fontSize: 13.5, fontWeight: 700, color: "var(--color-text)" }}>
                  Quick Dispatch Form
                </h4>

                <form onSubmit={handleQuickSubmit} style={{ display: "grid", gap: 10 }}>
                  <input
                    className="field"
                    placeholder="Your Full Name *"
                    value={quickForm.name}
                    onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                    required
                    style={{ fontSize: 13, padding: "10px 14px", borderRadius: 6, background: "white", border: "1px solid var(--color-border)" }}
                  />
                  <input
                    className="field"
                    placeholder="Phone or Email *"
                    value={quickForm.contact}
                    onChange={(e) => setQuickForm({ ...quickForm, contact: e.target.value })}
                    required
                    style={{ fontSize: 13, padding: "10px 14px", borderRadius: 6, background: "white", border: "1px solid var(--color-border)" }}
                  />
                  <input
                    className="field"
                    placeholder="Mine / Plant Location"
                    value={quickForm.location}
                    onChange={(e) => setQuickForm({ ...quickForm, location: e.target.value })}
                    style={{ fontSize: 13, padding: "10px 14px", borderRadius: 6, background: "white", border: "1px solid var(--color-border)" }}
                  />

                  <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5, fontWeight: 600, color: urgent ? "#b00020" : "var(--color-text)", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={urgent}
                      onChange={(e) => setUrgent(e.target.checked)}
                      style={{ width: 14, height: 14 }}
                    />
                    <span>Active Breakdown / Immediate Dispatch</span>
                  </label>

                  {submitStatus.state === "error" && (
                    <div style={{ fontSize: 12, color: "#b00020" }}>{submitStatus.message}</div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-glow"
                    disabled={submitStatus.state === "sending"}
                    style={{ padding: "10px 16px", fontSize: 13, borderRadius: 6, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                  >
                    <Send size={14} />
                    {submitStatus.state === "sending" ? "Dispatching..." : "Send Quick RFQ"}
                  </button>
                </form>
              </div>

              {/* Full Page Link */}
              <button
                type="button"
                onClick={handleGoToFullPage}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--color-primary)",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  marginTop: "auto",
                  padding: "8px 0",
                }}
              >
                Open Full Quote Page with BOQ Specifications <ArrowRight size={14} />
              </button>
            </>
          ) : (
            <div style={{ textAlign: "center", padding: "30px 10px", margin: "auto 0" }}>
              <div style={{ opacity: 0.6, marginBottom: 14 }}>
                <QuoteIcon size={52} />
              </div>
              <h4 style={{ margin: "0 0 6px", fontSize: 17, fontWeight: 700 }}>
                No Capabilities Added Yet
              </h4>
              <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: "0 0 20px", lineHeight: 1.5 }}>
                Add items while exploring our engineering, conveyor, and construction capabilities.
              </p>

              <div style={{ textAlign: "left", marginBottom: 20 }}>
                <span style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "var(--color-primary)", letterSpacing: 0.8, display: "block", marginBottom: 8 }}>
                  1-Click Quick Add Packages:
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {QUICK_SERVICES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => add({ id: s.id, title: s.title })}
                      style={{
                        fontSize: 12,
                        padding: "6px 12px",
                        borderRadius: 100,
                        background: "var(--color-bg-alt)",
                        border: "1px solid var(--color-border)",
                        cursor: "pointer",
                        fontWeight: 600,
                        color: "var(--color-text)",
                        transition: "all 0.15s",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--color-primary)"; e.currentTarget.style.color = "var(--color-primary)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--color-border)"; e.currentTarget.style.color = "var(--color-text)"; }}
                    >
                      + {s.title}
                    </button>
                  ))}
                </div>
              </div>

              <Link
                to="/services"
                onClick={closeDrawer}
                className="btn-outline"
                style={{ padding: "10px 20px", fontSize: 13, borderRadius: 100, textDecoration: "none", display: "inline-block" }}
              >
                Browse All Services
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
