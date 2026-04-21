import type { AlertItem } from "../types";

interface AttentionPanelProps {
  alerts: AlertItem[];
}

export function AttentionPanel({ alerts }: AttentionPanelProps) {
  return (
    <div className="rounded-[10px] border border-[#d6d1c4] bg-white p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#8a7e6a]">Needs attention</p>
      <div className="mt-6 space-y-4">
        {alerts.map((alert) => (
          <div key={alert.id} className="rounded-[10px] border border-[#e2dbcf] bg-[#faf7f2] p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-stone-800">{alert.label}</p>
              <span
                className={[
                  "rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.25em]",
                  alert.severity === "critical"
                    ? "bg-clay/10 text-clay"
                    : "bg-sage/10 text-sage"
                ].join(" ")}
              >
                {alert.severity}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-stone-500">{alert.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
