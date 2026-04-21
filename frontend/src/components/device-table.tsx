import type { Device } from "../types";

interface DeviceTableProps {
  devices: Device[];
  onSelect?: (device: Device) => void;
  selectedId?: number;
}

export function DeviceTable({ devices, onSelect, selectedId }: DeviceTableProps) {
  return (
    <div className="overflow-hidden rounded-[6px] border-2 border-[#d6d1c4] bg-white">
      <div className="flex items-end justify-between border-b border-[#d6d1c4] px-5 py-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-[#8a7e6a]">Fleet</p>
        <p className="font-mono text-[11px] text-[#8a7e6a]">{devices.length} nodes</p>
      </div>

      <div className="divide-y divide-[#d6d1c4]">
        {devices.map((device) => (
          <button
            key={device.id}
            type="button"
            onClick={() => onSelect?.(device)}
            className={[
              "grid w-full gap-3 px-5 py-4 text-left transition md:grid-cols-[1.5fr_1fr_1fr_120px]",
              "hover:bg-[#faf7f2]",
              selectedId === device.id ? "bg-[#f5f1ea]" : "",
            ].join(" ")}
          >
            <div>
              <p className="text-sm font-semibold text-stone-900">{device.name}</p>
              <p className="mt-0.5 font-mono text-[10px] text-[#8a7e6a]">{device.location}</p>
            </div>
            <p className="self-center text-sm text-stone-500">
              Added {new Date(device.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </p>
            <p className="self-center font-mono text-[11px] text-[#8a7e6a]">ID #{device.id}</p>
            <div className="self-center md:text-right">
              <span
                className={[
                  "rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em]",
                  device.status === "healthy" && "bg-sage/10 text-sage",
                  device.status === "warning" && "bg-amber-100 text-amber-700",
                  device.status === "critical" && "bg-clay/10 text-clay",
                  device.status === "offline" && "bg-stone-200 text-stone-600",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {device.status}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
