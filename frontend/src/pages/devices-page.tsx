import { useEffect, useRef, useState } from "react";
import { DeviceDetailPanel } from "../components/device-detail-panel";
import type { Device } from "../types";
import { devices, readings } from "../services/mock-data";

const STATUS_DOT: Record<string, string> = {
  healthy: "#6ea383",
  warning: "#d4914a",
  critical: "#c86a4a",
  offline: "var(--text-faint)",
};

const onlineCount = devices.filter((d) => d.status !== "offline").length;

export function DevicesPage() {
  const [selected, setSelected] = useState<Device | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  function handleSelect(device: Device) {
    setSelected((prev) => (prev?.id === device.id ? null : device));
  }

  useEffect(() => {
    if (selected && detailRef.current) {
      detailRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selected?.id]);

  const deviceReadings = selected ? readings.filter((r) => r.deviceId === selected.id) : [];

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-c-soft">Inventory</p>
        <h1 className="mt-3 font-['Instrument_Serif'] text-[42px] italic leading-none text-c-text">
          Device registry
        </h1>
        <p className="mt-3 max-w-xl text-[13px] leading-6 text-c-soft">
          {devices.length} nodes registered · {onlineCount} online. Select a device to inspect its time-series data.
        </p>
      </header>

      {/* device list */}
      <div className="overflow-hidden rounded-lg border bg-c-panel" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center justify-between border-b px-5 py-3.5" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-c-soft">Fleet</p>
          <p className="font-mono text-[11px] text-c-soft">{devices.length} nodes</p>
        </div>

        <div className="divide-y" style={{ borderColor: "var(--border)" }}>
          {devices.map((device) => {
            const isSelected = selected?.id === device.id;
            const latest = readings
              .filter((r) => r.deviceId === device.id)
              .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];

            return (
              <button
                key={device.id}
                type="button"
                onClick={() => handleSelect(device)}
                className={[
                  "grid w-full gap-3 px-5 py-4 text-left transition md:grid-cols-[auto_1fr_auto_auto_120px]",
                  isSelected ? "bg-c-subtle" : "hover:bg-c-subtle",
                ].join(" ")}
              >
                {/* status dot */}
                <div className="flex items-center">
                  <span
                    className="mt-0.5 block h-2 w-2 rounded-full"
                    style={{ backgroundColor: STATUS_DOT[device.status] }}
                  />
                </div>
                {/* name + location */}
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-semibold text-c-text">{device.name}</p>
                    <span className="rounded-[4px] bg-c-subtle px-1.5 py-0.5 font-mono text-[9px] text-c-soft">
                      {device.code}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-c-soft">{device.location}</p>
                </div>
                {/* latest reading */}
                <div className="self-center">
                  {latest ? (
                    <p className="font-mono text-[11px] text-c-soft">
                      {latest.value}
                      {latest.metricType === "temperature" ? "°C" :
                       latest.metricType === "humidity" ? "%" :
                       latest.metricType === "co2" ? " ppm" : ""}
                    </p>
                  ) : (
                    <p className="font-mono text-[11px] text-c-faint">no data</p>
                  )}
                </div>
                {/* added date */}
                <p className="hidden self-center font-mono text-[11px] text-c-soft md:block">
                  {new Date(device.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </p>
                {/* status badge */}
                <div className="self-center text-right">
                  <span
                    className="rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
                    style={{
                      backgroundColor: device.status === "healthy" ? "rgba(110,163,131,0.12)"
                        : device.status === "warning" ? "rgba(212,145,74,0.12)"
                        : device.status === "critical" ? "rgba(200,106,74,0.12)"
                        : "var(--bg-subtle)",
                      color: STATUS_DOT[device.status],
                    }}
                  >
                    {device.status}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selected && (
        <div ref={detailRef}>
          <DeviceDetailPanel
            device={selected}
            readings={deviceReadings}
            onClose={() => setSelected(null)}
          />
        </div>
      )}
    </div>
  );
}
