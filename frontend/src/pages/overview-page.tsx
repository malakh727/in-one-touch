import { AttentionPanel } from "../components/attention-panel";
import { SignalChart } from "../components/signal-chart";
import { alerts, devices, readings } from "../services/mock-data";

const summaryItems = [
  { label: "Online devices", value: "124", tone: "text-sage" },
  { label: "Critical alerts", value: "3", tone: "text-clay" },
  { label: "Avg temp", value: "22.4°", tone: "text-ink" },
  { label: "Avg humidity", value: "47%", tone: "text-ink" }
];

export function OverviewPage() {
  const chartValues = readings
    .filter((reading) => reading.deviceId === 1)
    .map((reading) => reading.value);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-['Instrument_Serif'] text-[48px] leading-none text-ink md:text-[64px]">
            In One Touch
        </h1>
        <p className="mt-2 font-mono text-[12px] uppercase tracking-[0.38em] text-[#8a7e6a]">
          Environmental IoT
        </p>
      </header>

      <section className="overflow-hidden rounded-[10px] border border-[#d6d1c4] bg-white">
        <div className="grid md:grid-cols-4">
          {summaryItems.map((item, index) => (
            <div
              key={item.label}
              className={[
                "px-4 py-5",
                index < summaryItems.length - 1 ? "border-b border-[#d6d1c4] md:border-b-0 md:border-r" : ""
              ].join(" ")}
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#8a7e6a]">
                {item.label}
              </p>
              <p className={["mt-2 font-['Instrument_Serif'] text-[34px]", item.tone].join(" ")}>{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
        <article className="rounded-[10px] border border-[#d6d1c4] bg-white p-5">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#8a7e6a]">
                Climate trend
              </p>
              <h2 className="mt-2 font-['Instrument_Serif'] text-[30px] text-ink">Atrium signal</h2>
            </div>
            <p className="text-sm text-[#8a7e6a]">Last 6 hours</p>
          </div>
          <SignalChart values={chartValues} />
        </article>

        <div className="grid gap-4">
          <article className="rounded-[10px] border border-[#d6d1c4] bg-white p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#8a7e6a]">
              Fleet uptime
            </p>
            <p className="mt-3 font-['Instrument_Serif'] text-[38px] text-ink">98.4%</p>
            <p className="mt-3 text-sm leading-6 text-[#7d7363]">
              Healthy devices dominate the fleet with only one urgent system issue right now.
            </p>
          </article>

          <AttentionPanel alerts={alerts} />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {devices.map((device) => (
          <article
            key={device.id}
            className="rounded-[10px] border border-[#d6d1c4] bg-white px-4 py-5 shadow-[0_12px_30px_rgba(50,40,28,0.04)]"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#8a7e6a]">{device.location}</p>
            <h2 className="mt-3 text-lg font-semibold text-stone-900">{device.name}</h2>
            <p className="mt-5 text-sm text-stone-500">
              Status: <span className="font-medium capitalize text-stone-800">{device.status}</span>
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
