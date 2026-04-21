import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface ChartDataPoint {
  timestamp: string;
  value: number;
}

interface SignalChartProps {
  data: ChartDataPoint[];
  color?: string;
  unit?: string;
}

export function SignalChart({ data, color = "#6ea383", unit = "" }: SignalChartProps) {
  const gradId = `sg${color.replace(/[^a-z0-9]/gi, "")}`;

  const formatTick = (ts: string) => {
    const d = new Date(ts);
    return `${d.getUTCHours().toString().padStart(2, "0")}:00`;
  };

  const interval = Math.max(1, Math.floor(data.length / 6));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 4, right: 4, left: -14, bottom: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.22} />
            <stop offset="95%" stopColor={color} stopOpacity={0.03} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="rgba(118,102,76,0.1)" vertical={false} />
        <XAxis
          dataKey="timestamp"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10, fill: "#8a7e6a", fontFamily: "IBM Plex Mono, monospace" }}
          tickFormatter={formatTick}
          interval={interval}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10, fill: "#8a7e6a", fontFamily: "IBM Plex Mono, monospace" }}
          tickFormatter={(v) => `${v}${unit}`}
          width={44}
        />
        <Tooltip
          contentStyle={{
            background: "#fff",
            border: "1px solid #d6d1c4",
            borderRadius: 8,
            fontSize: 12,
            fontFamily: "IBM Plex Mono, monospace",
          }}
          labelFormatter={(v) =>
            new Date(v as string).toLocaleString("en-US", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          }
          formatter={(v: number) => [`${v}${unit}`, "value"]}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2.5}
          fill={`url(#${gradId})`}
          dot={false}
          strokeLinecap="round"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
