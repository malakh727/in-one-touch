interface SignalChartProps {
  values: number[];
}

export function SignalChart({ values }: SignalChartProps) {
  const width = 520;
  const height = 250;
  const padding = 18;
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 1);

  const points = values
    .map((value, index) => {
      const x = padding + (index / (values.length - 1 || 1)) * innerWidth;
      const y = padding + innerHeight - ((value - min) / range) * innerHeight;
      return `${x},${y}`;
    })
    .join(" ");

  const areaPoints = `${padding},${height - padding} ${points} ${width - padding},${height - padding}`;

  return (
    <div className="relative h-[250px] w-full overflow-hidden rounded-[28px] bg-[#f8f5ee]">
      <div className="absolute inset-x-0 top-1/4 border-t border-[#e2dbcf]" />
      <div className="absolute inset-x-0 top-2/4 border-t border-[#e2dbcf]" />
      <div className="absolute inset-x-0 top-3/4 border-t border-[#e2dbcf]" />
      <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full">
        <defs>
          <linearGradient id="signal-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6ea383" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#6ea383" stopOpacity="0.03" />
          </linearGradient>
        </defs>
        <polygon points={areaPoints} fill="url(#signal-fill)" />
        <polyline
          points={points}
          fill="none"
          stroke="#6ea383"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
