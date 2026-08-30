import type { PocStatus } from "../types";
import { POC_STATUS_CONFIG } from "../lib/status";
import "./StatusBadge.css";

export function StatusBadge({ status }: { status: PocStatus }) {
  const cfg = POC_STATUS_CONFIG[status];
  const modifier = status.toLowerCase(); // örn. "IN_PROGRESS" -> "in_progress"

  return (
    <span className={`status-badge status-badge--${modifier}`}>
      <span className="status-badge__dot" />
      {cfg.label}
    </span>
  );
}
