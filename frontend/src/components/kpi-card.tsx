interface KpiCardProps {
  label: string;
  value: string;
  accent?: "sage" | "clay" | "ink";
}

const accentMap = {
  sage: "text-sage",
  clay: "text-clay",
  ink: "text-ink"
};

export function KpiCard({ label, value, accent = "ink" }: KpiCardProps) {
  return (
    <div className="rounded-[24px] border border-[var(--panel-border)] bg-white/70 p-5">
      <p className="eyebrow">{label}</p>
      <p className={["mt-4 font-['Instrument_Serif'] text-4xl", accentMap[accent]].join(" ")}>
        {value}
      </p>
    </div>
  );
}
