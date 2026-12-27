import { FileText } from "lucide-react";
import ShareButton from "./ShareButton";

// Share button plus an optional "open the brief" button, used on news and project cards.
export default function EngagementBar({ targetId, title, summary, client, type = "project", onOpenBrief }) {
  return (
    <div className="card-actions">
      <ShareButton targetId={targetId} title={title} summary={summary} client={client} type={type} />
      {onOpenBrief && (
        <button type="button" className="card-action-btn" onClick={onOpenBrief}>
          <FileText size={14} aria-hidden="true" /> Project brief
        </button>
      )}
    </div>
  );
}
