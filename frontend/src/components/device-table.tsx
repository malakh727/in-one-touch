import type { Device } from "../types";

interface DeviceTableProps {
  devices: Device[];
}

export function DeviceTable({ devices }: DeviceTableProps) {
  return (
    <div className="panel rounded-[32px]">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="eyebrow">Fleet</p>
          <h2 className="mt-2 font-['Instrument_Serif'] text-4xl">Devices</h2>
        </div>
        <p className="text-sm text-stone-500">{devices.length} total nodes</p>
      </div>

      <div className="space-y-3">
        {devices.map((device) => (
          <div
            key={device.id}
            className="grid gap-3 rounded-[24px] border border-[var(--panel-border)] bg-white/70 p-4 md:grid-cols-[1.5fr_1fr_120px]"
          >
            <div>
              <p className="text-base font-semibold text-stone-900">{device.name}</p>
              <p className="mt-1 text-sm text-stone-500">{device.location}</p>
            </div>
            <p className="text-sm text-stone-500">
              Created {new Date(device.createdAt).toLocaleDateString()}
            </p>
            <div className="md:text-right">
              <span
                className={[
                  "rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.25em]",
                  device.status === "healthy" && "bg-sage/10 text-sage",
                  device.status === "warning" && "bg-amber-100 text-amber-700",
                  device.status === "critical" && "bg-clay/10 text-clay",
                  device.status === "offline" && "bg-stone-200 text-stone-600"
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {device.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
