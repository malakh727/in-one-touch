import type { AlertItem, Device, DeviceReading } from "../types";

export const devices: Device[] = [
  { id: 1,  code: "AX-014", name: "Atrium North",     location: "Main Atrium",     status: "healthy",  createdAt: "2026-04-10T09:00:00.000Z", battery: 88 },
  { id: 2,  code: "AX-027", name: "Server Room A",    location: "Server Room",     status: "healthy",  createdAt: "2026-04-11T11:30:00.000Z", battery: 72 },
  { id: 3,  code: "AX-031", name: "Greenhouse West",  location: "Greenhouse A",    status: "warning",  createdAt: "2026-04-12T08:00:00.000Z", battery: 34 },
  { id: 4,  code: "AX-044", name: "Break Room",       location: "Break Room",      status: "healthy",  createdAt: "2026-04-13T10:00:00.000Z", battery: 91 },
  { id: 5,  code: "AX-052", name: "Cold Storage 3",   location: "Cold Storage",    status: "healthy",  createdAt: "2026-04-14T07:30:00.000Z", battery: 64 },
  { id: 6,  code: "AX-001", name: "Rooftop Intake",   location: "Rooftop",         status: "critical", createdAt: "2026-04-08T12:00:00.000Z", battery: 7  },
  { id: 7,  code: "AX-022", name: "Lab Air Monitor",  location: "Research Lab",    status: "warning",  createdAt: "2026-04-15T14:00:00.000Z", battery: 55 },
  { id: 8,  code: "AX-038", name: "Loading Dock",     location: "Loading Bay",     status: "offline",  createdAt: "2026-04-16T09:00:00.000Z", battery: 0  },
  { id: 9,  code: "AX-057", name: "Parking Deck B2",  location: "Basement Level 2",status: "offline",  createdAt: "2026-04-17T11:00:00.000Z", battery: 0  },
  { id: 10, code: "AX-019", name: "Lobby East",       location: "Main Lobby",      status: "offline",  createdAt: "2026-04-18T08:30:00.000Z", battery: 0  },
];

// Deterministic LCG — charts look the same on every render
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const NOW = new Date("2026-04-22T14:00:00.000Z");
const HOURS = 7 * 24; // 168 h of history

function ts(hoursAgo: number) {
  return new Date(NOW.getTime() - hoursAgo * 3_600_000).toISOString();
}

function generateReadings(): DeviceReading[] {
  const out: DeviceReading[] = [];
  let id = 1;

  const r = {
    d1t: rng(11), d1h: rng(12), d1c: rng(13), d1p: rng(14),
    d2t: rng(21), d2h: rng(22),
    d3t: rng(31), d3h: rng(32),
    d4t: rng(41), d5t: rng(51),
    d6t: rng(61), d7c: rng(71),
  };

  // ── Device 1 (Atrium North): all 4 metrics, 7 d hourly ──────
  for (let h = HOURS; h >= 0; h--) {
    const d = new Date(NOW.getTime() - h * 3_600_000);
    const hr = d.getUTCHours();
    const cycle = Math.sin((hr / 24) * Math.PI * 2 - 1) * 1.5;

    out.push({ id: id++, deviceId: 1, timestamp: ts(h), value: Math.round((21.8 + cycle + (r.d1t() - 0.5) * 0.7) * 100) / 100, metricType: "temperature" });
    out.push({ id: id++, deviceId: 1, timestamp: ts(h), value: Math.round(50 + Math.sin((hr / 24) * Math.PI * 2) * 4 + (r.d1h() - 0.5) * 3), metricType: "humidity" });
    out.push({ id: id++, deviceId: 1, timestamp: ts(h), value: Math.round(450 + (hr >= 8 && hr <= 18 ? 80 : 0) + (r.d1c() - 0.5) * 50), metricType: "co2" });
    out.push({ id: id++, deviceId: 1, timestamp: ts(h), value: Math.round((8 + Math.sin((hr / 24) * Math.PI * 2 + 1) * 2 + (r.d1p() - 0.5) * 1.5) * 100) / 100, metricType: "pm25" });
  }

  // ── Device 2 (Server Room): temp + humidity ──────────────────
  for (let h = HOURS; h >= 0; h--) {
    const d = new Date(NOW.getTime() - h * 3_600_000);
    const hr = d.getUTCHours();
    out.push({ id: id++, deviceId: 2, timestamp: ts(h), value: Math.round((18 + (hr >= 8 && hr <= 20 ? 1.5 : 0) + (r.d2t() - 0.5) * 0.5) * 100) / 100, metricType: "temperature" });
    out.push({ id: id++, deviceId: 2, timestamp: ts(h), value: Math.round(38 + (r.d2h() - 0.5) * 4), metricType: "humidity" });
  }

  // ── Device 3 (Greenhouse West): temp + humidity (warning) ───
  for (let h = HOURS; h >= 0; h--) {
    const d = new Date(NOW.getTime() - h * 3_600_000);
    const hr = d.getUTCHours();
    const trend = ((HOURS - h) / HOURS) * 10;
    out.push({ id: id++, deviceId: 3, timestamp: ts(h), value: Math.round((24 + Math.sin((hr / 24) * Math.PI * 2 - 0.5) * 3 + (r.d3t() - 0.5) * 0.8) * 100) / 100, metricType: "temperature" });
    out.push({ id: id++, deviceId: 3, timestamp: ts(h), value: Math.round(62 + Math.sin((hr / 24) * Math.PI * 2) * 6 + (r.d3h() - 0.5) * 4 + trend), metricType: "humidity" });
  }

  // ── Device 4 (Break Room): temp only ────────────────────────
  for (let h = HOURS; h >= 0; h--) {
    const hr = new Date(NOW.getTime() - h * 3_600_000).getUTCHours();
    out.push({ id: id++, deviceId: 4, timestamp: ts(h), value: Math.round((22 + Math.sin((hr / 24) * Math.PI * 2 - 1) * 1.2 + (r.d4t() - 0.5) * 0.5) * 100) / 100, metricType: "temperature" });
  }

  // ── Device 5 (Cold Storage): temp only (low) ────────────────
  for (let h = HOURS; h >= 0; h--) {
    out.push({ id: id++, deviceId: 5, timestamp: ts(h), value: Math.round((3.2 + (r.d5t() - 0.5) * 0.4) * 100) / 100, metricType: "temperature" });
  }

  // ── Device 6 (Rooftop Intake): temp, low battery spike ──────
  for (let h = HOURS; h >= 0; h--) {
    const hr = new Date(NOW.getTime() - h * 3_600_000).getUTCHours();
    out.push({ id: id++, deviceId: 6, timestamp: ts(h), value: Math.round((15 + Math.sin((hr / 24) * Math.PI * 2) * 8 + (r.d6t() - 0.5) * 2) * 100) / 100, metricType: "temperature" });
  }

  // ── Device 7 (Lab Air Monitor): co2 elevated ────────────────
  for (let h = HOURS; h >= 0; h--) {
    const hr = new Date(NOW.getTime() - h * 3_600_000).getUTCHours();
    const spike = h < 4 ? 180 : 0;
    out.push({ id: id++, deviceId: 7, timestamp: ts(h), value: Math.round(700 + (hr >= 8 && hr <= 18 ? 250 : 0) + (r.d7c() - 0.5) * 80 + spike), metricType: "co2" });
  }

  // devices 8,9,10 are offline — no readings
  return out;
}

export const readings: DeviceReading[] = generateReadings();

export const alerts: AlertItem[] = [
  {
    id: 1,
    deviceName: "Rooftop Intake",
    label: "Battery critically low",
    detail: "Battery at 7% — schedule replacement before next maintenance window.",
    severity: "critical",
    minutesAgo: 12,
  },
  {
    id: 2,
    deviceName: "Loading Dock",
    label: "Device not reporting",
    detail: "AX-038 has not reported in 2 h 14 m. Last seen 11:46.",
    severity: "critical",
    minutesAgo: 134,
  },
  {
    id: 3,
    deviceName: "Greenhouse West",
    label: "Humidity above target",
    detail: "Humidity above target band for greenhouse zone — currently 71%.",
    severity: "warning",
    minutesAgo: 35,
  },
  {
    id: 4,
    deviceName: "Lab Air Monitor",
    label: "CO₂ elevated",
    detail: "AX-022 reached 1 080 ppm in the last reading cycle.",
    severity: "warning",
    minutesAgo: 61,
  },
];
