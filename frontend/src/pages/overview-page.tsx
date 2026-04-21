import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ReferenceLine, Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AttentionPanel } from "../components/attention-panel";
import { FleetCard } from "../components/fleet-card";
import { SparkLine } from "../components/spark-line";
import { UptimeHeatmap } from "../components/uptime-heatmap";
import type { MetricType } from "../types";
import { NOW, alerts, devices, readings } from "../services/mock-data";

// ── constants ────────────────────────────────────────────────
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
const METRIC_MAX: Record<MetricType, number> = {
  temperature: 26,
  humidity: 70,
  co2: 1000,
  pm25: 15,
  battery: 100,
};

const DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][NOW.getUTCDay()];
const DATE_LABEL = `${DOW.toUpperCase()} · ${NOW.getUTCDate()} APR ${NOW.getUTCFullYear()}`;
const HOUR = NOW.getUTCHours();
const GREETING_PREFIX = HOUR < 12 ? "Good morning," : HOUR < 17 ? "Good afternoon," : "Good evening,";

const FEATURED_DEVICE = devices[0];
const FEATURED_METRICS: MetricType[] = ["temperature", "humidity", "co2", "pm25"];

function latestFor(deviceId: number, metric: MetricType) {
  return readings
    .filter((r) => r.deviceId === deviceId && r.metricType === metric)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];
}

function getChartData(metric: MetricType, rangeHours: number) {
  const cutoff = new Date(NOW.getTime() - rangeHours * 3_600_000);
  return readings
    .filter(
      (r) =>
        r.deviceId === FEATURED_DEVICE.id &&
        r.metricType === metric &&
        new Date(r.timestamp) >= cutoff,
    )
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .map((r) => ({ timestamp: r.timestamp, value: r.value }));
}

function formatTickTime(ts: string, rangeHours: number): string {
  const d = new Date(ts);
  if (rangeHours <= 6) {
    return `${d.getUTCHours().toString().padStart(2, "0")}:${d.getUTCMinutes().toString().padStart(2, "0")}`;
  }
  return `${d.getUTCHours().toString().padStart(2, "0")}:00`;
}

// ── component ────────────────────────────────────────────────
export function OverviewPage() {
  const [range, setRange] = useState<TimeRange>("24H");
  const navigate = useNavigate();

  const onlineDevices = useMemo(() => devices.filter((d) => d.status !== "offline"), []);
  const alertDevices = useMemo(() => devices.filter((d) => d.status === "warning" || d.status === "critical"), []);
  const criticalAlerts = useMemo(() => alerts.filter((a) => a.severity === "critical"), []);

  const avgTemp = useMemo(() => {
    const temps = onlineDevices
      .map((d) => latestFor(d.id, "temperature")?.value)
      .filter((v): v is number => v !== undefined);
    return temps.length ? Math.round((temps.reduce((a, b) => a + b, 0) / temps.length) * 10) / 10 : null;
  }, [onlineDevices]);

  const avgHumidity = useMemo(() => {
    const vals = onlineDevices
      .map((d) => latestFor(d.id, "humidity")?.value)
      .filter((v): v is number => v !== undefined);
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  }, [onlineDevices]);

  const greetingSuffix =
    criticalAlerts.length > 0
      ? ` ${criticalAlerts.length} critical alert${criticalAlerts.length > 1 ? "s" : ""} need attention.`
      : alertDevices.length > 0
        ? ` ${alertDevices.length} device${alertDevices.length > 1 ? "s" : ""} need${alertDevices.length === 1 ? "s" : ""} attention.`
        : " everything's breathing easy.";

  const chartData = useMemo(() => getChartData("temperature", RANGE_HOURS[range]), [range]);
  const tickInterval = Math.max(1, Math.floor(chartData.length / 6));

  const metricLatest = useMemo(
    () =>
      FEATURED_METRICS.map((m) => {
        const latest = latestFor(FEATURED_DEVICE.id, m);
        const last24 = readings
          .filter(
            (r) =>
              r.deviceId === FEATURED_DEVICE.id &&
              r.metricType === m &&
              new Date(r.timestamp).getTime() >= NOW.getTime() - 24 * 3_600_000,
          )
          .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
        return {
          metric: m,
          value: latest?.value,
          sparkValues: last24.slice(-20).map((r) => r.value),
        };
      }),
    [],
  );

  return (
    <div className="space-y-6">
      {/* ── header ───────────────────────────────────────── */}
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-c-soft">{DATE_LABEL}</p>
        <h1 className="mt-2 text-[38px] font-light leading-tight text-c-text md:text-[44px]">
          {GREETING_PREFIX}{" "}
          <em className="font-['Instrument_Serif'] not-italic" style={{ color: "#6ea383" }}>
            {greetingSuffix}
          </em>
        </h1>
        <p className="mt-2 max-w-xl text-[13px] leading-6 text-c-soft">
          {onlineDevices.length} of {devices.length} active sensors reporting within normal range.
          {alertDevices.length > 0 &&
            ` ${alertDevices.length} device${alertDevices.length > 1 ? "s" : ""} need${alertDevices.length === 1 ? "s" : ""} attention.`}
        </p>
      </header>

      {/* ── KPI row ──────────────────────────────────────── */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {/* ONLINE */}
        <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">Online</p>
          <p className="mt-2 text-[28px] font-light leading-none text-c-text">
            {onlineDevices.length}
            <span className="ml-1 text-[16px] text-c-soft">/{devices.length}</span>
          </p>
          <p className="mt-1.5 font-mono text-[10px] text-sage">+1 today</p>
        </div>
        {/* ALERTS */}
        <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">Alerts</p>
          <p className="mt-2 text-[28px] font-light leading-none text-clay">
            {alerts.length}
            <span className="ml-1 text-[16px] text-c-soft">24h</span>
          </p>
          <p className="mt-1.5 font-mono text-[10px] text-clay">{criticalAlerts.length} critical</p>
        </div>
        {/* AVG TEMP */}
        <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">Avg Temp</p>
          <p className="mt-2 text-[28px] font-light leading-none text-c-text">
            {avgTemp ?? "—"}
            <span className="ml-0.5 text-[16px] text-c-soft">°C</span>
          </p>
          <p className="mt-1.5 font-mono text-[10px] text-c-soft">↓ 0.2</p>
        </div>
        {/* AVG RH */}
        <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">Avg RH</p>
          <p className="mt-2 text-[28px] font-light leading-none text-c-text">
            {avgHumidity ?? "—"}
            <span className="ml-0.5 text-[16px] text-c-soft">%</span>
          </p>
          <p className="mt-1.5 font-mono text-[10px] text-c-soft">+ 3</p>
        </div>
      </section>

      {/* ── main section ─────────────────────────────────── */}
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_290px]">
        {/* left: featured chart card */}
        <div className="rounded-lg border bg-c-panel" style={{ borderColor: "var(--border)" }}>
          {/* card header */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
            style={{ borderColor: "var(--border)" }}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[15px] font-semibold text-c-text">{FEATURED_DEVICE.name}</span>
                <span className="rounded-[4px] bg-c-subtle px-1.5 py-0.5 font-mono text-[10px] text-c-soft">
                  {FEATURED_DEVICE.code}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] italic text-c-soft">Temperature · 7-day history</p>
            </div>
            <div className="flex gap-1">
              {(["1H", "6H", "24H", "7D"] as TimeRange[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={[
                    "rounded-md px-2.5 py-1 font-mono text-[11px] transition",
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
          <div className="h-[240px] px-2 pb-2 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 4, right: 16, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="main-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6ea383" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#6ea383" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="timestamp"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10, fill: "var(--text-soft)", fontFamily: "IBM Plex Mono, monospace" }}
                  tickFormatter={(v) => formatTickTime(v, RANGE_HOURS[range])}
                  interval={tickInterval}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10, fill: "var(--text-soft)", fontFamily: "IBM Plex Mono, monospace" }}
                  tickFormatter={(v) => `${v}°`}
                  width={36}
                />
                <ReferenceLine
                  y={METRIC_MAX.temperature}
                  stroke="#c86a4a"
                  strokeDasharray="4 4"
                  strokeWidth={1.2}
                  label={{
                    value: "max",
                    position: "right",
                    fontSize: 10,
                    fill: "#c86a4a",
                    fontFamily: "IBM Plex Mono, monospace",
                  }}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--bg-panel)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    fontSize: 11,
                    fontFamily: "IBM Plex Mono, monospace",
                    color: "var(--text)",
                  }}
                  labelFormatter={(v) =>
                    new Date(v as string).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  }
                  formatter={(v: number) => [`${v}°C`, "temp"]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#6ea383"
                  strokeWidth={2.2}
                  fill="url(#main-fill)"
                  dot={false}
                  strokeLinecap="round"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* metric mini-cards */}
          <div className="grid grid-cols-4 gap-0 border-t" style={{ borderColor: "var(--border)" }}>
            {metricLatest.map(({ metric, value, sparkValues }, i) => (
              <div
                key={metric}
                className={["flex flex-col gap-2 px-4 py-3", i < 3 ? "border-r" : ""].join(" ")}
                style={{ borderColor: "var(--border)" }}
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">
                  {metric === "pm25" ? "PM2.5" : metric}
                </p>
                <p className="text-[15px] font-medium text-c-text">
                  {value ?? "—"}
                  <span className="ml-0.5 text-[11px] font-normal text-c-soft">{METRIC_UNIT[metric]}</span>
                </p>
                <SparkLine values={sparkValues} color={METRIC_COLOR[metric]} width={80} height={22} />
              </div>
            ))}
          </div>
        </div>

        {/* right column */}
        <div className="flex flex-col gap-4">
          <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
            <UptimeHeatmap readings={readings} totalDevices={devices.length} />
          </div>
          <AttentionPanel alerts={alerts} maxShown={3} />
        </div>
      </section>

      {/* ── fleet strip ──────────────────────────────────── */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="font-['Instrument_Serif'] text-[26px] text-c-text">The fleet</h2>
          <button
            type="button"
            onClick={() => navigate("/devices")}
            className="font-mono text-[11px] text-c-soft transition-colors hover:text-sage"
          >
            all {devices.length} →
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {devices.map((device) => (
            <FleetCard
              key={device.id}
              device={device}
              readings={readings.filter((r) => r.deviceId === device.id)}
              onClick={() => navigate("/devices")}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
