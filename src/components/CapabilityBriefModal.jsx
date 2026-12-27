import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Check, Copy, MapPin, X } from "lucide-react";
import { buildCapabilityBrief } from "../data/capabilityBrief";
import { copyToClipboard } from "../utils/socialShare";

export default function CapabilityBriefModal({ project, onClose }) {
  const [copied, setCopied] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    const onKeyDown = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      opener?.focus?.();
    };
  }, [onClose]);

  if (!project) return null;
  const brief = buildCapabilityBrief(project);

  const copyBrief = async () => {
    if (await copyToClipboard(brief.text)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <article
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="capability-brief-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="brief-header">
          <div>
            <p className="brief-meta">
              {brief.client}
              {brief.location && (
                <span>
                  <MapPin size={12} aria-hidden="true" /> {brief.location}
                </span>
              )}
            </p>
            <h2 id="capability-brief-title">{brief.title}</h2>
            <p>{brief.sector}</p>
          </div>
          <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Close project brief">
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="brief-body">
          <p className="brief-summary">{brief.summary}</p>

          {brief.scope.length > 0 && (
            <section>
              <h3>Scope of work</h3>
              <ul>
                {brief.scope.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </section>
          )}

          {brief.capabilities.length > 0 && (
            <section>
              <h3>Engineering Division capabilities</h3>
              <ul className="brief-pills">
                {brief.capabilities.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>
          )}

          <div className="brief-actions">
            <Link to={`/quote?service=${encodeURIComponent(brief.title)}`} className="btn" onClick={onClose}>
              Request a quote
            </Link>
            <Link to="/survey" className="btn-outline" onClick={onClose}>
              <Calendar size={14} aria-hidden="true" /> Request a site survey
            </Link>
            <button type="button" className="btn-outline" onClick={copyBrief}>
              {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              <span aria-live="polite">{copied ? "Copied" : "Copy brief"}</span>
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
