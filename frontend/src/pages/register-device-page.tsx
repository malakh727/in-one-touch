export function RegisterDevicePage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Onboarding</p>
        <h1 className="mt-3 font-['Instrument_Serif'] text-5xl">Register a device</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-500">
          The form layout is in place so we can wire it to `POST /api/devices` in the next step.
        </p>
      </header>

      <section className="panel max-w-3xl rounded-[32px] p-8">
        <form className="grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm text-stone-500">Device name</span>
            <input
              className="w-full rounded-2xl border border-[var(--panel-border)] bg-white px-4 py-3 outline-none"
              placeholder="Atrium Climate Node"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-stone-500">Location</span>
            <input
              className="w-full rounded-2xl border border-[var(--panel-border)] bg-white px-4 py-3 outline-none"
              placeholder="Main Atrium"
            />
          </label>

          <label className="block md:col-span-2">
            <span className="mb-2 block text-sm text-stone-500">Status</span>
            <select className="w-full rounded-2xl border border-[var(--panel-border)] bg-white px-4 py-3 outline-none">
              <option>healthy</option>
              <option>warning</option>
              <option>critical</option>
              <option>offline</option>
            </select>
          </label>

          <div className="md:col-span-2">
            <button
              type="button"
              className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition hover:bg-stone-800"
            >
              Save device
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
