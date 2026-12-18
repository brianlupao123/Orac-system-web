import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { company } from "../data/content";
import { askChat, isBackendSyncEnabled, submitEnquiry } from "../api";
import { whatsappLink } from "../utils/whatsapp";
import { nextRetryKey } from "../utils/enquiryRetryKey";

// Two things in one widget:
//  1. Ask a question: free text goes to /api/chat, which answers ONLY from Orac's own content and FAQ file,
//     or says it doesn't know and offers a human route. No AI service is called.
//  2. Leave your details: a short intake that uses the same backend as the forms.
const NEEDS = [
  { label: "Request a quote", type: "quote" },
  { label: "Emergency breakdown", type: "emergency" },
  { label: "Site survey / audit", type: "survey" },
  { label: "Something else", type: "chat" },
];

const STEPS = [
  { key: "details", ask: "Briefly, what do you need? (equipment, service, size of job)" },
  { key: "siteLocation", ask: "Where is the site? (mine, plant or town)" },
  { key: "name", ask: "Your name?" },
  { key: "company", ask: "Which company or organization is this for?" },
  { key: "email", ask: "What work email can Sales use to reply?" },
  { key: "phone", ask: "Best phone number to reach you? (WhatsApp if possible)" },
];

const GREETING = "Hello. Ask me about Orac's services, quotes or site surveys, or choose an option below to leave your details.";

const smallBtn = { padding: "8px 14px", fontSize: 12 };

export default function ChatWidget() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ from: "bot", text: GREETING }]);
  const [need, setNeed] = useState(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState("idle"); // idle | asking | sending | done | error
  const endRef = useRef(null);
  const retry = useRef(null);
  const sending = useRef(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, open]);

  const say = (from, text, extra = {}) => setMsgs((m) => [...m, { from, text, ...extra }]);

  function reset() {
    if (sending.current) return;
    retry.current = null;
    setMsgs([{ from: "bot", text: GREETING }]);
    setNeed(null);
    setStep(0);
    setAnswers({});
    setInput("");
    setBusy(false);
    setPhase("idle");
  }

  function startIntake(n) {
    setNeed(n);
    setStep(0);
    setAnswers({});
    say("user", n.label);
    if (n.type === "emergency") {
      say("bot", `For an active breakdown, calling is fastest: ${company.emergencyPhone}. I can also log the details now.`);
    }
    say("bot", STEPS[0].ask);
    setPhase("asking");
  }

  function cancelIntake() {
    say("bot", "No problem. Ask me anything else, or choose an option.");
    setNeed(null);
    setPhase("idle");
  }

  async function ask(question) {
    const text = question.trim();
    if (!text || busy) return;
    say("user", text);
    setInput("");
    setBusy(true);
    try {
      const r = await askChat(text);
      say("bot", r.reply, { actions: r.actions, suggestions: r.suggestions });
    } catch {
      say("bot", `I couldn't reach the server. Please call ${company.phones[0]}.`);
    } finally {
      setBusy(false);
    }
  }

  function runAction(a) {
    if (a.href === "chat:intake") return startIntake(NEEDS[3]);
    if (a.href.startsWith("/")) {
      navigate(a.href);
      setOpen(false);
    } else if (a.href.startsWith("tel:")) {
      window.location.href = a.href;
    } else {
      window.open(a.href, "_blank", "noopener,noreferrer");
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (phase === "idle") return ask(input);
    if (phase !== "asking" || sending.current) return;

    const value = input.trim();
    if (!value) return;
    if (STEPS[step].key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      say("bot", "Please enter a valid email address so Sales can reply.");
      return;
    }
    say("user", value);
    setInput("");

    const next = { ...answers, [STEPS[step].key]: value };
    setAnswers(next);

    if (step < STEPS.length - 1) {
      setStep(step + 1);
      say("bot", STEPS[step + 1].ask);
      return;
    }

    await sendIntake(need, next);
  }

  async function sendIntake(intake, details) {
    if (!intake || sending.current) return;
    sending.current = true;
    const enquiry = {
      type: intake.type,
      contact_name: details.name,
      company_name: details.company,
      email: details.email,
      phone: details.phone,
      mine_site: details.siteLocation,
      message: `[Chat] ${details.details}`,
      surveyType: intake.type === "survey" ? "Site survey / audit (via chat)" : "",
    };
    setPhase("sending");
    try {
      if (isBackendSyncEnabled()) retry.current = nextRetryKey(retry.current, enquiry);
      const res = await submitEnquiry({ ...enquiry, idempotencyKey: retry.current?.key });
      retry.current = null;
      say("bot", res.deliveryStatus === "demo_server_accepted"
        ? `The demonstration intake saved your enquiry under reference ${res.id}. Contact Sales directly for follow-up.`
        : `Thank you, ${details.name}. Orac Systems received your enquiry under reference ${res.id}. Sales can review it and reply to ${details.email}.`);
      setPhase("done");
    } catch (err) {
      if (err.code === "IDEMPOTENCY_KEY_CONFLICT") retry.current = null;
      say("bot", err.message);
      setPhase("error");
    } finally {
      sending.current = false;
    }
  }

  const summary = `Hello Orac Systems, ${need ? need.label.toLowerCase() : "enquiry"}: ${answers.details || ""}. Site: ${answers.siteLocation || ""}. Company: ${answers.company || ""}. Name: ${answers.name || ""}. Email: ${answers.email || ""}. Phone: ${answers.phone || ""}.`;
  const lastBotIndex = msgs.map((m) => m.from).lastIndexOf("bot");
  const showInput = phase === "idle" || phase === "asking" || phase === "sending";

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open chat"
          style={{
            position: "fixed", right: 20, bottom: 20, zIndex: 1010, border: "none", cursor: "pointer",
            background: "linear-gradient(135deg, #3a86c0 0%, #01468b 100%)", color: "white",
            width: 56, height: 56, borderRadius: "50%",
            boxShadow: "0 4px 20px rgba(58,134,192,0.45)",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "transform 0.2s, box-shadow 0.2s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.1)"; e.currentTarget.style.boxShadow = "0 6px 28px rgba(58,134,192,0.55)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(58,134,192,0.45)"; }}
        >
          {/* Gear-styled chat icon */}
          <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
            <circle cx="8" cy="10" r="1.2" fill="#3a86c0"/>
            <circle cx="12" cy="10" r="1.2" fill="#3a86c0"/>
            <circle cx="16" cy="10" r="1.2" fill="#3a86c0"/>
          </svg>
        </button>
      )}

      {/* Backdrop — close chat by tapping outside */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{ position: "fixed", inset: 0, zIndex: 1005, background: "rgba(0,0,0,0.15)" }}
        />
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Chat"
          style={{
            position: "fixed", right: 20, bottom: 20, zIndex: 1010, width: "min(380px, calc(100vw - 40px))",
            height: "min(540px, calc(100vh - 40px))", background: "var(--color-bg)", borderRadius: 12,
            boxShadow: "0 8px 30px rgba(0,0,0,0.3)", display: "flex", flexDirection: "column", overflow: "hidden",
          }}
        >
          <div style={{ background: "linear-gradient(135deg, #1c2b42, #0f172a)", color: "white", padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong style={{ fontSize: 14 }}>{company.name}</strong>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <button onClick={reset} title="Clear messages" style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 4, color: "white", fontSize: 11, cursor: "pointer", padding: "4px 8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Clear
              </button>
              <button onClick={() => setOpen(false)} aria-label="Close chat" style={{ background: "none", border: "none", color: "white", fontSize: 24, cursor: "pointer", padding: "0 4px", lineHeight: 1 }}>
                ×
              </button>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
            {msgs.map((m, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: m.from === "user" ? "flex-end" : "flex-start" }}>
                <div
                  style={{
                    maxWidth: "88%", fontSize: 14, padding: "8px 12px", borderRadius: 12, whiteSpace: "pre-wrap",
                    background: m.from === "user" ? "var(--color-primary)" : "var(--color-bg-alt)",
                    color: m.from === "user" ? "white" : "var(--color-text)",
                  }}
                >
                  {m.text}
                </div>
                {i === lastBotIndex && m.actions?.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {m.actions.map((a) => (
                      <button key={a.label} className="btn-outline" style={smallBtn} onClick={() => runAction(a)}>
                        {a.label}
                      </button>
                    ))}
                  </div>
                )}
                {i === lastBotIndex && phase === "idle" && m.suggestions?.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {m.suggestions.map((q) => (
                      <button key={q} className="link-btn" style={{ fontSize: 12, textAlign: "left", textDecoration: "underline" }} onClick={() => ask(q)}>
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {busy && <div style={{ fontSize: 13, color: "var(--color-text-muted)" }}>Looking that up...</div>}

            {phase === "idle" && msgs.length === 1 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {NEEDS.map((n) => (
                  <button key={n.type} className="btn-outline" style={smallBtn} onClick={() => startIntake(n)}>
                    {n.label}
                  </button>
                ))}
              </div>
            )}

            {phase === "asking" && (
              <button className="link-btn" style={{ fontSize: 12, alignSelf: "flex-start" }} onClick={cancelIntake}>
                Cancel and ask a question instead
              </button>
            )}

            {(phase === "done" || phase === "error") && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <a className="btn-outline" style={smallBtn} href={whatsappLink(summary)} target="_blank" rel="noopener noreferrer">
                  Continue on WhatsApp
                </a>
                {phase === "error" && retry.current && (
                  <button type="button" className="btn" style={smallBtn} onClick={() => sendIntake(need, answers)}>
                    Retry same enquiry
                  </button>
                )}
                <button className="btn-outline" style={smallBtn} onClick={reset}>
                  Start again
                </button>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {showInput && (
            <form onSubmit={onSubmit} style={{ display: "flex", gap: 8, padding: "10px 14px", borderTop: "1px solid var(--color-border)", alignItems: "center" }}>
              <input
                className="field"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={phase === "idle" ? "Ask a question..." : "Type your answer"}
                maxLength={500}
                disabled={phase === "sending" || busy}
                autoFocus
                style={{ flex: 1 }}
              />
              <button type="submit" className="btn" style={{ padding: "10px 16px" }} disabled={phase === "sending" || busy}>
                Send
              </button>
            </form>
          )}
        </div>
      )}
    </>
  );
}
