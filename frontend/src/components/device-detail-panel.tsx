import { useEffect, useMemo, useState } from "react";
import type { Device, DeviceReading, MetricType } from "../types";
import { SignalChart } from "./signal-chart";
import { getReadings } from "../services/api";

type TimeRange = "1H" | "6H" | "24H" | "7D";

const RANGE_HOURS: Record<TimeRange, number> = { "1H": 1, "6H": 6, "24H": 24, "7D": 168 };

const METRIC_COLOR: Record<MetricType, string> = {
  temperature: "#6ea383",
  humidity: "#5b8fb9",
  co2: "#c86a4a",
  pm25: "#d4914a",
  battery: "#8a7e6a",
};
const METRIC_UNIT: Record<MetricType, string> = {
  temperature: "°C",
  humidity: "%",
  co2: " ppm",
  pm25: " µg",
  battery: "%",
};

const STATUS_COLOR: Record<string, string> = {
  healthy: "#6ea383",
  warning: "#d4914a",
  critical: "#c86a4a",
  offline: "var(--text-faint)",
};

interface DeviceDetailPanelProps {
  device: Device;
  onClose: () => void;
}

export function DeviceDetailPanel({ device, onClose }: DeviceDetailPanelProps) {
  const [range, setRange] = useState<TimeRange>("24H");
  const [metric, setMetric] = useState<MetricType>("temperature");
  const [allRangeReadings, setAllRangeReadings] = useState<DeviceReading[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const from = new Date(Date.now() - RANGE_HOURS[range] * 3_600_000).toISOString();
    getReadings(device.id, from)
      .then((data) => { setAllRangeReadings(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [device.id, range]);

  const metricTypes = useMemo(
    () => [...new Set(allRangeReadings.map((r) => r.metricType))] as MetricType[],
    [allRangeReadings],
  );

  // If the current metric isn't available in the new data, switch to the first available
  useEffect(() => {
    if (metricTypes.length > 0 && !metricTypes.includes(metric)) {
      setMetric(metricTypes[0]);
    }
  }, [metricTypes, metric]);

  const filtered = useMemo(
    () =>
      allRangeReadings
        .filter((r) => r.metricType === metric)
        .sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    [allRangeReadings, metric],
  );

  const values = filtered.map((r) => r.value);
  const latest = values.at(-1) ?? 0;
  const avg = values.length
    ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10
    : 0;
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 0;
  const chartData = filtered.map((r) => ({ timestamp: r.timestamp, value: r.value }));

  return (
    <div className="overflow-hidden rounded-lg border bg-c-panel" style={{ borderColor: "var(--border)" }}>
      {/* header */}
      <div
        className="flex items-start justify-between border-b px-6 py-4"
        style={{ borderColor: "var(--border)" }}
      >
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-c-soft">
            {device.location}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <h2 className="font-['Instrument_Serif'] text-[26px] leading-tight text-c-text">
              {device.name}
            </h2>
            <span className="rounded-[4px] bg-c-subtle px-1.5 py-0.5 font-mono text-[10px] text-c-soft">
              {device.code}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span
            className="rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
            style={{
              backgroundColor: `${STATUS_COLOR[device.status]}1a`,
              color: STATUS_COLOR[device.status],
            }}
          >
            {device.status}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-c-soft transition hover:bg-c-subtle hover:text-c-text"
            aria-label="Close"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      <div className="px-6 py-5">
        {/* controls */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {metricTypes.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMetric(m)}
                className={[
                  "rounded-md px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition",
                  metric === m
                    ? "bg-c-text text-c-panel"
                    : "text-c-soft hover:bg-c-subtle hover:text-c-text",
                ].join(" ")}
              >
                {m === "pm25" ? "PM2.5" : m}
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            {(["1H", "6H", "24H", "7D"] as TimeRange[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={[
                  "rounded-md px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] transition",
                  range === r
                    ? "bg-c-text text-c-panel"
                    : "text-c-soft hover:bg-c-subtle hover:text-c-text",
                ].join(" ")}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* chart */}
        <div className="h-[190px] w-full">
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <p className="animate-pulse font-mono text-[11px] text-c-soft">Loading…</p>
            </div>
          ) : (
            <SignalChart data={chartData} color={METRIC_COLOR[metric]} unit={METRIC_UNIT[metric]} />
          )}
        </div>

        {/* stat cards */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Latest", value: `${latest}${METRIC_UNIT[metric]}` },
            { label: "Avg", value: `${avg}${METRIC_UNIT[metric]}` },
            { label: "Min", value: `${min}${METRIC_UNIT[metric]}` },
            { label: "Max", value: `${max}${METRIC_UNIT[metric]}` },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-md border bg-c-subtle px-4 py-3"
              style={{ borderColor: "var(--border)" }}
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">{label}</p>
              <p className="mt-2 font-['Instrument_Serif'] text-[22px] leading-none text-c-text">
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
