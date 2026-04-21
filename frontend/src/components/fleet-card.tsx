import type { Device, DeviceReading } from "../types";
import { SparkLine } from "./spark-line";
import { NOW } from "../services/mock-data";

const METRIC_COLOR: Record<string, string> = {
  temperature: "#6ea383",
  humidity: "#5b8fb9",
  co2: "#c86a4a",
  pm25: "#d4914a",
};

const STATUS_DOT: Record<string, string> = {
  healthy: "#6ea383",
  warning: "#d4914a",
  critical: "#c86a4a",
  offline: "#8a7e6a",
};

interface FleetCardProps {
  device: Device;
  readings: DeviceReading[];
  onClick?: () => void;
}

export function FleetCard({ device, readings, onClick }: FleetCardProps) {
  const last24h = NOW.getTime() - 24 * 3_600_000;

  const tempReadings = readings
    .filter((r) => r.metricType === "temperature" && new Date(r.timestamp).getTime() >= last24h)
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  const latestTemp = readings
    .filter((r) => r.metricType === "temperature")
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];

  const latestHumidity = readings
    .filter((r) => r.metricType === "humidity")
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];

  const sparkValues = tempReadings.length >= 2
    ? tempReadings.map((r) => r.value)
    : null;

  const metricColor = METRIC_COLOR[tempReadings[0]?.metricType ?? "temperature"];

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-[155px] shrink-0 flex-col rounded-lg border bg-c-panel p-4 text-left transition hover:border-sage/60 hover:shadow-sm"
      style={{ borderColor: "var(--border)" }}
    >
      {/* device code + status */}
      <div className="flex items-center justify-between gap-1">
        <span className="rounded-[4px] bg-c-subtle px-1.5 py-0.5 font-mono text-[9px] text-c-soft">
          {device.code}
        </span>
        <span className="flex items-center gap-1 font-mono text-[9px]" style={{ color: STATUS_DOT[device.status] }}>
          <span
            className="inline-block h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: STATUS_DOT[device.status] }}
          />
          {device.status === "healthy" ? "Online" : device.status === "offline" ? "Offline" : device.status.charAt(0).toUpperCase() + device.status.slice(1)}
        </span>
      </div>

      {/* name */}
      <p className="mt-2 text-[12px] font-semibold leading-tight text-c-text">{device.name}</p>

      {/* sparkline */}
      <div className="my-3 flex h-[26px] items-center">
        {sparkValues ? (
          <SparkLine values={sparkValues} color={metricColor} width={127} height={26} />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-mono text-[10px] text-c-faint">
            no data
          </div>
        )}
      </div>

      {/* metrics strip */}
      <p className="font-mono text-[10px] text-c-soft">
        {latestTemp ? (
          <span>{latestTemp.value}° </span>
        ) : null}
        {latestHumidity ? (
          <span className="text-c-faint">· {latestHumidity.value}%</span>
        ) : null}
        {device.battery > 0 ? (
          <span className="ml-1 text-c-faint">{device.battery}%</span>
        ) : null}
      </p>
    </button>
  );
}
