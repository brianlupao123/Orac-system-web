import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageBanner from "../components/PageBanner";
import { PAGE_IMAGES } from "../components/HeroSlider";
import { useQuote } from "../context/QuoteContext";
import { submitEnquiry } from "../api";

const EMPTY = { name: "", company: "", email: "", phone: "", siteLocation: "", serviceCategory: "", message: "", website: "" };

const CATEGORIES = [
  "SMPP / Structural Fabrication",
  "Conveyor Systems & TRU-TRAC",
  "Precision Machining",
  "Wear Lining (Ceramic / Rubber)",
  "Shaft Alignment & Fan Balancing",
  "Sandblasting & Corrosion Protection",
  "Plant Maintenance / Manpower",
  "Orac Pavers & Precast Products",
  "Ready-Mix Concrete / Batching",
  "Steel Fixing & Reinforcement",
  "Civil Works & Earthworks",
  "Hwesa Homes / Modular Housing",
  "Heavy Haulage & Transport",
  "Mobile Crane Hire & Rigging",
  "Yellow Equipment Hire",
  "Other / Multiple Services",
];

export default function Quote() {
  const [params] = useSearchParams();
  const { items, remove, clear } = useQuote();
  const [urgent, setUrgent] = useState(params.get("urgent") === "1");
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState({ state: "idle" }); // idle | sending | done | error

  // Keep the toggle in sync if the user follows the emergency banner while already on this page.
  useEffect(() => {
    if (params.get("urgent") === "1") setUrgent(true);
  }, [params]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setStatus({ state: "sending" });
    try {
      const res = await submitEnquiry({
        ...form,
        type: urgent ? "emergency" : "quote",
        items: items.map((i) => i.title),
      });
      clear();
      setForm(EMPTY);
      setStatus({ state: "done", id: res.id });
    } catch (err) {
      setStatus({ state: "error", message: err.message });
    }
  }

  if (status.state === "done") {
    return (
      <>
        <PageBanner title="Request Received" />
        <section className="section">
          <div className="container" style={{ maxWidth: 640 }}>
            <h2>Thank you. We have your request.</h2>
            <p>
              Reference: <strong>{status.id}</strong>
            </p>
            <p style={{ color: "var(--color-text-muted)" }}>
              A member of the team will contact you using the details you gave.
              {urgent && " For an active breakdown, please also call us."}
            </p>
            <Link to="/services" className="btn">
              Back to services
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageBanner 
        pageId="quote"
        title={urgent ? "Emergency Call-out" : "Request a Quote"} 
        image={PAGE_IMAGES.quote}
      />
      <section className="section">
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 40 }}>
          <div>
            <h2>Your quote list</h2>
            {items.length === 0 ? (
              <p style={{ color: "var(--color-text-muted)" }}>
                Nothing added yet. <Link to="/services" style={{ color: "var(--color-primary)", fontWeight: 600 }}>Browse services</Link>{" "}
                or just describe what you need in the form.
              </p>
            ) : (
              <ul>
                {items.map((i) => (
                  <li key={i.id} className="list-row">
                    <span>{i.title}</span>
                    <button type="button" onClick={() => remove(i.id)} className="link-btn">
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
            <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
              <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />
              This is an urgent breakdown
            </label>

            <input className="field" name="name" placeholder="Your name *" value={form.name} onChange={set} required />
            <input className="field" name="company" placeholder="Company" value={form.company} onChange={set} />
            <input className="field" name="phone" placeholder={urgent ? "Phone number *" : "Phone number"} value={form.phone} onChange={set} required={urgent} />
            <input className="field" name="email" type="email" placeholder="Email" value={form.email} onChange={set} />
            <input
              className="field"
              name="siteLocation"
              placeholder={urgent ? "Site location *" : "Site location (mine, plant, town)"}
              value={form.siteLocation}
              onChange={set}
              required={urgent}
            />
            <select className="field" name="serviceCategory" value={form.serviceCategory} onChange={set}>
              <option value="">Service category (optional)</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <textarea
              className="field"
              name="message"
              rows={5}
              placeholder={urgent ? "What has failed? Equipment, symptoms, how long it has been down" : "Quantities, dimensions, timing, anything we should know"}
              value={form.message}
              onChange={set}
            />
            {/* Honeypot: hidden from people, filled by bots */}
            <input name="website" value={form.website} onChange={set} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />

            {status.state === "error" && <p className="alert">{status.message}</p>}

            <button type="submit" className="btn" disabled={status.state === "sending"}>
              {status.state === "sending" ? "Sending..." : urgent ? "Send emergency request" : "Send quote request"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
