import type { DeviceReading } from "../types";
import { NOW } from "../services/mock-data";

interface UptimeHeatmapProps {
  readings: DeviceReading[];
  totalDevices: number;
}

type CellStatus = "healthy" | "warning" | "critical" | "none";

const SEVERITY: Record<CellStatus, number> = { none: -1, healthy: 0, warning: 1, critical: 2 };

function worstStatus(hourReadings: DeviceReading[]): CellStatus {
  if (hourReadings.length === 0) return "none";
  let worst: CellStatus = "healthy";
  for (const r of hourReadings) {
    let s: CellStatus = "healthy";
    if (r.metricType === "temperature" && r.value > 28) s = "critical";
    else if (r.metricType === "temperature" && r.value > 26) s = "warning";
    else if (r.metricType === "humidity" && r.value > 75) s = "warning";
    else if (r.metricType === "co2" && r.value > 1200) s = "critical";
    else if (r.metricType === "co2" && r.value > 1000) s = "warning";
    if (SEVERITY[s] > SEVERITY[worst]) worst = s;
  }
  return worst;
}

const COLOR: Record<CellStatus, string> = {
  healthy: "#6ea383",
  warning: "#d4914a",
  critical: "#c86a4a",
  none: "var(--bg-subtle)",
};

const DAYS = 7;
const HOURS_PER_DAY = 24;

export function UptimeHeatmap({ readings, totalDevices }: UptimeHeatmapProps) {
  // bucket readings by hour key
  const byHour = new Map<string, DeviceReading[]>();
  for (const r of readings) {
    const d = new Date(r.timestamp);
    const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}-${d.getUTCHours()}`;
    if (!byHour.has(key)) byHour.set(key, []);
    byHour.get(key)!.push(r);
  }

  // build 7d × 24h grid, oldest first (left → right, top → bottom)
  const cells: CellStatus[] = [];
  for (let d = DAYS - 1; d >= 0; d--) {
    for (let h = 0; h < HOURS_PER_DAY; h++) {
      const t = new Date(NOW.getTime() - (d * 24 + (HOURS_PER_DAY - 1 - h)) * 3_600_000);
      if (t > NOW) { cells.push("none"); continue; }
      const key = `${t.getUTCFullYear()}-${t.getUTCMonth()}-${t.getUTCDate()}-${t.getUTCHours()}`;
      cells.push(worstStatus(byHour.get(key) ?? []));
    }
  }

  const filled = cells.filter((s) => s !== "none");
  const healthy = filled.filter((s) => s === "healthy").length;
  const uptimePct = filled.length > 0 ? Math.round((healthy / filled.length) * 1000) / 10 : 100;

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.32em] text-c-soft">Fleet uptime</span>
        <span className="font-mono text-[10px] text-c-faint">7d × 24h</span>
      </div>
      <p className="mb-3 font-mono text-[12px] text-sage">{uptimePct}% healthy</p>

      <div
        className="grid gap-[3px]"
        style={{ gridTemplateColumns: `repeat(${HOURS_PER_DAY}, 1fr)` }}
        title={`${totalDevices} devices · ${DAYS}d × 24h`}
      >
        {cells.map((status, i) => (
          <div
            key={i}
            className="rounded-[2px]"
            style={{ height: 8, backgroundColor: COLOR[status], opacity: status === "none" ? 0.25 : 0.85 }}
          />
        ))}
      </div>

      <div className="mt-2 flex items-center gap-3">
        {(["healthy", "warning", "critical"] as CellStatus[]).map((s) => (
          <span key={s} className="flex items-center gap-1 font-mono text-[9px] text-c-soft">
            <span className="inline-block h-2 w-2 rounded-[2px]" style={{ backgroundColor: COLOR[s] }} />
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}
