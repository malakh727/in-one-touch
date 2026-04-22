import { useState } from "react";
import { createDevice } from "../services/api";

interface FormState {
  name: string;
  location: string;
  status: "healthy" | "warning" | "critical" | "offline";
}

const INITIAL: FormState = { name: "", location: "", status: "healthy" };

export function RegisterDevicePage() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setSaved(false);
    setError(null);
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim() || !form.location.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await createDevice(form.name.trim(), form.location.trim(), form.status);
      setSaved(true);
      setForm(INITIAL);
    } catch {
      setError("Failed to register device. Is the backend running?");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-c-soft">Onboarding</p>
        <h1 className="mt-3 font-['Instrument_Serif'] text-[42px] italic leading-none text-c-text">
          Register a device
        </h1>
        <p className="mt-3 max-w-xl text-[13px] leading-6 text-c-soft">
          Add a new IoT node to the fleet. Once registered, the device will appear in the inventory
          and begin accepting readings.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* form */}
        <div
          className="overflow-hidden rounded-lg border bg-c-panel"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="border-b px-6 py-4" style={{ borderColor: "var(--border)" }}>
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-c-soft">
              Device details
            </p>
          </div>
          <form onSubmit={handleSubmit} className="px-6 py-6">
            <div className="grid gap-5 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">
                  Device name
                </span>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Atrium Climate Node"
                  className="w-full rounded-md border bg-c-subtle px-4 py-3 text-[13px] text-c-text placeholder-c-faint outline-none transition focus:border-sage"
                  style={{ borderColor: "var(--border)" }}
                />
              </label>

              <label className="block">
                <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">
                  Location
                </span>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  required
                  placeholder="Main Atrium"
                  className="w-full rounded-md border bg-c-subtle px-4 py-3 text-[13px] text-c-text placeholder-c-faint outline-none transition focus:border-sage"
                  style={{ borderColor: "var(--border)" }}
                />
              </label>

              <label className="block md:col-span-2">
                <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.3em] text-c-soft">
                  Initial status
                </span>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-md border bg-c-subtle px-4 py-3 text-[13px] text-c-text outline-none transition focus:border-sage"
                  style={{ borderColor: "var(--border)" }}
                >
                  <option value="healthy">Healthy</option>
                  <option value="warning">Warning</option>
                  <option value="critical">Critical</option>
                  <option value="offline">Offline</option>
                </select>
              </label>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-c-text px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-c-panel transition hover:opacity-80 disabled:opacity-40"
              >
                {submitting ? "Saving…" : "Save device"}
              </button>
              {saved && (
                <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-sage">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path
                      d="M2.5 7l3 3 6-6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Device saved
                </span>
              )}
              {error && <span className="font-mono text-[11px] text-clay">{error}</span>}
            </div>
          </form>
        </div>

        {/* info sidebar */}
        <div className="rounded-lg border bg-c-panel p-5" style={{ borderColor: "var(--border)" }}>
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-c-soft">
            What happens next
          </p>
          <div className="mt-4 space-y-4">
            {[
              { step: "01", text: "Device appears in the fleet inventory with the assigned status." },
              {
                step: "02",
                text: "Backend starts accepting POST /devices/:id/data readings from the sensor.",
              },
              { step: "03", text: "Time-series charts populate automatically as readings arrive." },
              { step: "04", text: "Alerts fire if readings cross configured thresholds." },
            ].map(({ step, text }) => (
              <div key={step} className="flex gap-3">
                <span className="mt-0.5 font-mono text-[11px] text-c-faint">{step}</span>
                <p className="text-[12px] leading-5 text-c-soft">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
