import { Link } from "react-router-dom";
import type { AlertItem } from "../types";

interface AttentionPanelProps {
  alerts: AlertItem[];
  maxShown?: number;
}

function timeLabel(minutesAgo: number): string {
  if (minutesAgo < 60) return `${minutesAgo}m ago`;
  const h = Math.floor(minutesAgo / 60);
  const m = minutesAgo % 60;
  return m > 0 ? `${h}h ${m}m ago` : `${h}h ago`;
}

const BORDER_COLOR: Record<string, string> = {
  critical: "#c86a4a",
  warning: "#d4914a",
};

export function AttentionPanel({ alerts, maxShown = 4 }: AttentionPanelProps) {
  const shown = alerts.slice(0, maxShown);

  return (
    <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-c-soft">Needs attention</p>
        <Link to="/alerts" className="font-mono text-[10px] text-c-soft hover:text-sage transition-colors">
          view all →
        </Link>
      </div>

      <div className="space-y-2">
        {shown.map((alert) => (
          <Link
            key={alert.id}
            to={`/devices?device=${alert.deviceId}`}
            className="block rounded-md bg-c-subtle py-2.5 pl-3 pr-3 transition hover:brightness-95"
            style={{ borderLeft: `3px solid ${BORDER_COLOR[alert.severity]}` }}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-[12px] font-semibold leading-tight text-c-text">{alert.deviceName}</p>
              <span className="shrink-0 font-mono text-[10px] text-c-soft">{timeLabel(alert.minutesAgo)}</span>
            </div>
            <p className="mt-1 text-[11px] leading-4 text-c-soft">{alert.detail}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
