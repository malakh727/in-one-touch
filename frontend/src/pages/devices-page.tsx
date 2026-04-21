import { DeviceTable } from "../components/device-table";
import { devices } from "../services/mock-data";

export function DevicesPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Inventory</p>
        <h1 className="mt-3 font-['Instrument_Serif'] text-5xl">Device registry</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-500">
          This page is ready for live API data once the backend service layer is moved from the in-memory store to Prisma.
        </p>
      </header>

      <DeviceTable devices={devices} />
    </div>
  );
}
