import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AttentionPanel } from "../components/attention-panel";
import { FleetCard } from "../components/fleet-card";
import { SparkLine } from "../components/spark-line";
import { UptimeHeatmap } from "../components/uptime-heatmap";
import { deriveAlerts, generateMockData, getDevices, getReadings } from "../services/api";
import type { Device, DeviceReading, MetricType } from "../types";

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
const FEATURED_METRICS: MetricType[] = ["temperature", "humidity", "co2", "pm25"];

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

  const { DATE_LABEL, GREETING_PREFIX } = useMemo(() => {
    const now = new Date();
    const dow = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][now.getUTCDay()];
    const hour = now.getUTCHours();
    return {
      DATE_LABEL: `${dow.toUpperCase()} · ${now.getUTCDate()} APR ${now.getUTCFullYear()}`,
      GREETING_PREFIX: hour < 12 ? "Good morning," : hour < 17 ? "Good afternoon," : "Good evening,",
    };
  }, []);

  const [devices, setDevices] = useState<Device[]>([]);
  const [allReadings, setAllReadings] = useState<DeviceReading[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  async function loadData() {
    const devs = await getDevices();
    setDevices(devs);
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 3_600_000).toISOString();
    const online = devs.filter((d) => d.status !== "offline");
    const arrays = await Promise.all(online.map((d) => getReadings(d.id, sevenDaysAgo)));
    setAllReadings(arrays.flat());
    return devs;
  }

  useEffect(() => {
    loadData()
      .catch(() => setError("Failed to load fleet data. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  async function handleGenerate() {
    setGenerating(true);
    setGenerated(false);
    try {
      await generateMockData(devices);
      await loadData();
      setGenerated(true);
      setTimeout(() => setGenerated(false), 3000);
    } finally {
      setGenerating(false);
    }
  }

  const onlineDevices = useMemo(() => devices.filter((d) => d.status !== "offline"), [devices]);
  const alertDevices = useMemo(
    () => devices.filter((d) => d.status === "warning" || d.status === "critical"),
    [devices],
  );
  const alerts = useMemo(() => deriveAlerts(devices), [devices]);
  const criticalAlerts = useMemo(() => alerts.filter((a) => a.severity === "critical"), [alerts]);

  const avgTemp = useMemo(() => {
    const temps = onlineDevices
      .map(
        (d) =>
          allReadings
            .filter((r) => r.deviceId === d.id && r.metricType === "temperature")
            .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0]?.value,
      )
      .filter((v): v is number => v !== undefined);
    return temps.length
      ? Math.round((temps.reduce((a, b) => a + b, 0) / temps.length) * 10) / 10
      : null;
  }, [onlineDevices, allReadings]);

  const avgHumidity = useMemo(() => {
    const vals = onlineDevices
      .map(
        (d) =>
          allReadings
            .filter((r) => r.deviceId === d.id && r.metricType === "humidity")
            .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0]?.value,
      )
      .filter((v): v is number => v !== undefined);
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  }, [onlineDevices, allReadings]);

  const greetingSuffix =
    criticalAlerts.length > 0
      ? ` ${criticalAlerts.length} critical alert${criticalAlerts.length > 1 ? "s" : ""} need attention.`
      : alertDevices.length > 0
        ? ` ${alertDevices.length} device${alertDevices.length > 1 ? "s" : ""} need${alertDevices.length === 1 ? "s" : ""} attention.`
        : " everything's breathing easy.";

  const featuredDevice = useMemo(() => {
    if (devices.length === 0) return null;
    const priority: Record<string, number> = { critical: 3, warning: 2, healthy: 1, offline: 0 };
    return [...devices].sort((a, b) => (priority[b.status] ?? 0) - (priority[a.status] ?? 0))[0];
  }, [devices]);

  const chartData = useMemo(() => {
    if (!featuredDevice) return [];
    const cutoff = new Date(Date.now() - RANGE_HOURS[range] * 3_600_000);
    return allReadings
      .filter(
        (r) =>
          r.deviceId === featuredDevice.id &&
          r.metricType === "temperature" &&
          new Date(r.timestamp) >= cutoff,
      )
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
      .map((r) => ({ timestamp: r.timestamp, value: r.value }));
  }, [allReadings, range, featuredDevice]);

  const tickInterval = Math.max(1, Math.floor(chartData.length / 6));

  const metricLatest = useMemo(() => {
    if (!featuredDevice) return [];
    const last24cutoff = Date.now() - 24 * 3_600_000;
    return FEATURED_METRICS.map((m) => {
      const deviceReadings = allReadings.filter(
        (r) => r.deviceId === featuredDevice.id && r.metricType === m,
      );
      const latest = deviceReadings.sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];
      const sparkValues = deviceReadings
        .filter((r) => new Date(r.timestamp).getTime() >= last24cutoff)
        .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
        .slice(-20)
        .map((r) => r.value);
      return { metric: m, value: latest?.value, sparkValues };
    });
  }, [allReadings, featuredDevice]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <p className="animate-pulse font-mono text-[12px] text-c-soft">Loading fleet data…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <p className="font-mono text-[12px] text-clay">{error}</p>
      </div>
    );
  }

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
        <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">Online</p>
          <p className="mt-2 text-[28px] font-light leading-none text-c-text">
            {onlineDevices.length}
            <span className="ml-1 text-[16px] text-c-soft">/{devices.length}</span>
          </p>
          <p className="mt-1.5 font-mono text-[10px] text-sage">fleet active</p>
        </div>
        <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">Alerts</p>
          <p className="mt-2 text-[28px] font-light leading-none text-clay">
            {alerts.length}
            <span className="ml-1 text-[16px] text-c-soft">active</span>
          </p>
          <p className="mt-1.5 font-mono text-[10px] text-clay">{criticalAlerts.length} critical</p>
        </div>
        <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">Avg Temp</p>
          <p className="mt-2 text-[28px] font-light leading-none text-c-text">
            {avgTemp ?? "—"}
            <span className="ml-0.5 text-[16px] text-c-soft">°C</span>
          </p>
          <p className="mt-1.5 font-mono text-[10px] text-c-soft">online devices</p>
        </div>
        <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">Avg RH</p>
          <p className="mt-2 text-[28px] font-light leading-none text-c-text">
            {avgHumidity ?? "—"}
            <span className="ml-0.5 text-[16px] text-c-soft">%</span>
          </p>
          <p className="mt-1.5 font-mono text-[10px] text-c-soft">online devices</p>
        </div>
      </section>

      {/* ── main section ─────────────────────────────────── */}
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_290px]">
        {/* featured chart card */}
        {featuredDevice && (
          <div className="rounded-lg border bg-c-panel" style={{ borderColor: "var(--border)" }}>
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4"
              style={{ borderColor: "var(--border)" }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-semibold text-c-text">{featuredDevice.name}</span>
                  <span className="rounded-[4px] bg-c-subtle px-1.5 py-0.5 font-mono text-[10px] text-c-soft">
                    {featuredDevice.code}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[10px] italic text-c-soft">
                  Temperature · 7-day history ·{" "}
                  <span
                    className={
                      featuredDevice.status === "critical"
                        ? "text-clay"
                        : featuredDevice.status === "warning"
                          ? "text-amber-400"
                          : "text-c-soft"
                    }
                  >
                    {featuredDevice.status === "critical"
                      ? "most critical device"
                      : featuredDevice.status === "warning"
                        ? "needs attention"
                        : "top device"}
                  </span>
                </p>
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
                    <span className="ml-0.5 text-[11px] font-normal text-c-soft">
                      {METRIC_UNIT[metric]}
                    </span>
                  </p>
                  <SparkLine values={sparkValues} color={METRIC_COLOR[metric]} width={80} height={22} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* right column */}
        <div className="flex flex-col gap-4">
          <div className="rounded-lg border bg-c-panel p-4" style={{ borderColor: "var(--border)" }}>
            <UptimeHeatmap readings={allReadings} totalDevices={devices.length} />
          </div>
          <AttentionPanel alerts={alerts} maxShown={3} />
        </div>
      </section>

      {/* ── fleet strip ──────────────────────────────────── */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-['Instrument_Serif'] text-[26px] text-c-text">The fleet</h2>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-c-soft transition hover:border-sage/60 hover:text-sage disabled:opacity-40"
              style={{ borderColor: "var(--border)" }}
            >
              {generating ? "Generating…" : generated ? "Generated ✓" : "Generate data"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/devices")}
              className="font-mono text-[11px] text-c-soft transition-colors hover:text-sage"
            >
              all {devices.length} →
            </button>
          </div>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {devices.map((device) => (
            <FleetCard
              key={device.id}
              device={device}
              readings={allReadings.filter((r) => r.deviceId === device.id)}
              onClick={() => navigate("/devices")}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
