interface SparkLineProps {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
}

export function SparkLine({ values, color = "#6ea383", width = 80, height = 26 }: SparkLineProps) {
  if (values.length < 2) return <span style={{ display: "inline-block", width, height }} />;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pad = 2;
  const iw = width - pad * 2;
  const ih = height - pad * 2;

  const pts = values
    .map((v, i) => {
      const x = pad + (i / (values.length - 1)) * iw;
      const y = pad + ih - ((v - min) / range) * ih;
      return `${x},${y}`;
    })
    .join(" ");

  const areaStart = `${pad},${pad + ih}`;
  const areaEnd = `${pad + iw},${pad + ih}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
    >
      <defs>
        <linearGradient id={`sl-${color.replace(/[^a-z0-9]/gi, "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <polygon
        points={`${areaStart} ${pts} ${areaEnd}`}
        fill={`url(#sl-${color.replace(/[^a-z0-9]/gi, "")})`}
      />
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
