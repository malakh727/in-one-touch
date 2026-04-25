import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deriveAlerts, getDevices } from "../services/api";
import type { AlertItem } from "../types";

function timeLabel(minutesAgo: number): string {
  if (minutesAgo === 0) return "now";
  if (minutesAgo < 60) return `${minutesAgo}m ago`;
  const h = Math.floor(minutesAgo / 60);
  const m = minutesAgo % 60;
  return m > 0 ? `${h}h ${m}m ago` : `${h}h ago`;
}

const BORDER_COLOR: Record<string, string> = {
  critical: "#c86a4a",
  warning: "#d4914a",
};

const BADGE_CLASS: Record<string, string> = {
  critical: "bg-clay/10 text-clay",
  warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
};

export function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [onlineCount, setOnlineCount] = useState(0);

  useEffect(() => {
    getDevices()
      .then((devs) => {
        setOnlineCount(devs.filter((d) => d.status !== "offline").length);
        setAlerts(deriveAlerts(devs));
      })
      .catch(() => {});
  }, []);

  const criticalCount = alerts.filter((a) => a.severity === "critical").length;

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-c-soft">System</p>
        <h1 className="mt-3 font-['Instrument_Serif'] text-[42px] italic leading-none text-c-text">
          Alerts
        </h1>
        <p className="mt-3 max-w-xl text-[13px] leading-6 text-c-soft">
          {alerts.length} active alert{alerts.length !== 1 ? "s" : ""} across {onlineCount} online devices.{" "}
          {criticalCount > 0 && (
            <span className="text-clay">{criticalCount} critical.</span>
          )}
        </p>
      </header>

      {/* summary row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">Total alerts</p>
          <p className="mt-2 text-[28px] font-light text-c-text">{alerts.length}</p>
        </div>
        <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">Critical</p>
          <p className="mt-2 text-[28px] font-light text-clay">{criticalCount}</p>
        </div>
        <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">Warning</p>
          <p className="mt-2 text-[28px] font-light" style={{ color: "#d4914a" }}>
            {alerts.length - criticalCount}
          </p>
        </div>
      </div>

      {/* alert list */}
      <div className="overflow-hidden rounded-lg border bg-c-panel" style={{ borderColor: "var(--border)" }}>
        <div className="border-b px-5 py-3.5" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-c-soft">
            Active · {alerts.length} events
          </p>
        </div>
        <div className="divide-y" style={{ borderColor: "var(--border)" }}>
          {alerts.length === 0 ? (
            <p className="px-5 py-8 text-center font-mono text-[12px] text-c-faint">
              No alerts — all devices healthy.
            </p>
          ) : (
            alerts.map((alert) => (
              <Link
                key={alert.id}
                to={`/devices?device=${alert.deviceId}`}
                className="flex gap-0 transition hover:bg-c-subtle"
              >
                {/* severity bar */}
                <div
                  className="w-1 shrink-0 rounded-l-lg"
                  style={{ backgroundColor: BORDER_COLOR[alert.severity] }}
                />
                <div className="flex flex-1 items-start justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <p className="text-[13px] font-semibold text-c-text">{alert.deviceName}</p>
                      <span
                        className={[
                          "rounded-full px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em]",
                          BADGE_CLASS[alert.severity],
                        ].join(" ")}
                      >
                        {alert.severity}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] font-medium text-c-text">{alert.label}</p>
                    <p className="mt-1 text-[12px] leading-5 text-c-soft">{alert.detail}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-c-soft">{timeLabel(alert.minutesAgo)}</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
