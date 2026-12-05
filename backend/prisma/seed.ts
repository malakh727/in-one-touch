import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Deterministic LCG — same values every seed run
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const NOW = new Date("2026-04-22T14:00:00.000Z");
const HOURS = 7 * 24;

function ts(hoursAgo: number): Date {
  return new Date(NOW.getTime() - hoursAgo * 3_600_000);
}

async function main() {
  console.log("Seeding database...");

  await prisma.deviceReading.deleteMany();
  await prisma.device.deleteMany();

  // Reset auto-increment so IDs are predictable
  await prisma.$executeRawUnsafe(`ALTER SEQUENCE devices_id_seq RESTART WITH 1`);
  await prisma.$executeRawUnsafe(`ALTER SEQUENCE device_readings_id_seq RESTART WITH 1`);

  const devices = await prisma.device.createManyAndReturn({
    data: [
      { code: "AX-014", name: "Atrium North",    location: "Main Atrium",      status: "healthy",  battery: 88, createdAt: new Date("2026-04-10T09:00:00.000Z") },
      { code: "AX-027", name: "Server Room A",   location: "Server Room",      status: "healthy",  battery: 72, createdAt: new Date("2026-04-11T11:30:00.000Z") },
      { code: "AX-031", name: "Greenhouse West", location: "Greenhouse A",     status: "warning",  battery: 34, createdAt: new Date("2026-04-12T08:00:00.000Z") },
      { code: "AX-044", name: "Break Room",      location: "Break Room",       status: "healthy",  battery: 91, createdAt: new Date("2026-04-13T10:00:00.000Z") },
      { code: "AX-052", name: "Cold Storage 3",  location: "Cold Storage",     status: "healthy",  battery: 64, createdAt: new Date("2026-04-14T07:30:00.000Z") },
      { code: "AX-001", name: "Rooftop Intake",  location: "Rooftop",          status: "critical", battery: 7,  createdAt: new Date("2026-04-08T12:00:00.000Z") },
      { code: "AX-022", name: "Lab Air Monitor", location: "Research Lab",     status: "warning",  battery: 55, createdAt: new Date("2026-04-15T14:00:00.000Z") },
      { code: "AX-038", name: "Loading Dock",    location: "Loading Bay",      status: "offline",  battery: 0,  createdAt: new Date("2026-04-16T09:00:00.000Z") },
      { code: "AX-057", name: "Parking Deck B2", location: "Basement Level 2", status: "offline",  battery: 0,  createdAt: new Date("2026-04-17T11:00:00.000Z") },
      { code: "AX-019", name: "Lobby East",      location: "Main Lobby",       status: "offline",  battery: 0,  createdAt: new Date("2026-04-18T08:30:00.000Z") },
    ],
  });

  const [d1, d2, d3, d4, d5, d6, d7] = devices;

  const r = {
    d1t: rng(11), d1h: rng(12), d1c: rng(13), d1p: rng(14),
    d2t: rng(21), d2h: rng(22),
    d3t: rng(31), d3h: rng(32),
    d4t: rng(41), d5t: rng(51),
    d6t: rng(61), d7c: rng(71),
  };

  const readings: {
    deviceId: number;
    timestamp: Date;
    value: number;
    metricType: string;
  }[] = [];

  // Device 1 (Atrium North): temp + humidity + co2 + pm25
  for (let h = HOURS; h >= 0; h--) {
    const d = new Date(NOW.getTime() - h * 3_600_000);
    const hr = d.getUTCHours();
    const cycle = Math.sin((hr / 24) * Math.PI * 2 - 1) * 1.5;
    readings.push({ deviceId: d1.id, timestamp: ts(h), value: Math.round((21.8 + cycle + (r.d1t() - 0.5) * 0.7) * 100) / 100, metricType: "temperature" });
    readings.push({ deviceId: d1.id, timestamp: ts(h), value: Math.round(50 + Math.sin((hr / 24) * Math.PI * 2) * 4 + (r.d1h() - 0.5) * 3), metricType: "humidity" });
    readings.push({ deviceId: d1.id, timestamp: ts(h), value: Math.round(450 + (hr >= 8 && hr <= 18 ? 80 : 0) + (r.d1c() - 0.5) * 50), metricType: "co2" });
    readings.push({ deviceId: d1.id, timestamp: ts(h), value: Math.round((8 + Math.sin((hr / 24) * Math.PI * 2 + 1) * 2 + (r.d1p() - 0.5) * 1.5) * 100) / 100, metricType: "pm25" });
  }

  // Device 2 (Server Room): temp + humidity
  for (let h = HOURS; h >= 0; h--) {
    const hr = new Date(NOW.getTime() - h * 3_600_000).getUTCHours();
    readings.push({ deviceId: d2.id, timestamp: ts(h), value: Math.round((18 + (hr >= 8 && hr <= 20 ? 1.5 : 0) + (r.d2t() - 0.5) * 0.5) * 100) / 100, metricType: "temperature" });
    readings.push({ deviceId: d2.id, timestamp: ts(h), value: Math.round(38 + (r.d2h() - 0.5) * 4), metricType: "humidity" });
  }

  // Device 3 (Greenhouse West): temp + humidity (trending warning)
  for (let h = HOURS; h >= 0; h--) {
    const hr = new Date(NOW.getTime() - h * 3_600_000).getUTCHours();
    const trend = ((HOURS - h) / HOURS) * 10;
    readings.push({ deviceId: d3.id, timestamp: ts(h), value: Math.round((24 + Math.sin((hr / 24) * Math.PI * 2 - 0.5) * 3 + (r.d3t() - 0.5) * 0.8) * 100) / 100, metricType: "temperature" });
    readings.push({ deviceId: d3.id, timestamp: ts(h), value: Math.round(62 + Math.sin((hr / 24) * Math.PI * 2) * 6 + (r.d3h() - 0.5) * 4 + trend), metricType: "humidity" });
  }

  // Device 4 (Break Room): temp only
  for (let h = HOURS; h >= 0; h--) {
    const hr = new Date(NOW.getTime() - h * 3_600_000).getUTCHours();
    readings.push({ deviceId: d4.id, timestamp: ts(h), value: Math.round((22 + Math.sin((hr / 24) * Math.PI * 2 - 1) * 1.2 + (r.d4t() - 0.5) * 0.5) * 100) / 100, metricType: "temperature" });
  }

  // Device 5 (Cold Storage): temp only (low)
  for (let h = HOURS; h >= 0; h--) {
    readings.push({ deviceId: d5.id, timestamp: ts(h), value: Math.round((3.2 + (r.d5t() - 0.5) * 0.4) * 100) / 100, metricType: "temperature" });
  }

  // Device 6 (Rooftop): temp only
  for (let h = HOURS; h >= 0; h--) {
    const hr = new Date(NOW.getTime() - h * 3_600_000).getUTCHours();
    readings.push({ deviceId: d6.id, timestamp: ts(h), value: Math.round((15 + Math.sin((hr / 24) * Math.PI * 2) * 8 + (r.d6t() - 0.5) * 2) * 100) / 100, metricType: "temperature" });
  }

  // Device 7 (Lab Air Monitor): co2 elevated
  for (let h = HOURS; h >= 0; h--) {
    const hr = new Date(NOW.getTime() - h * 3_600_000).getUTCHours();
    const spike = h < 4 ? 180 : 0;
    readings.push({ deviceId: d7.id, timestamp: ts(h), value: Math.round(700 + (hr >= 8 && hr <= 18 ? 250 : 0) + (r.d7c() - 0.5) * 80 + spike), metricType: "co2" });
  }

  // Devices 8, 9, 10 are offline — no readings

  await prisma.deviceReading.createMany({ data: readings });

  console.log(`Seeded ${devices.length} devices and ${readings.length} readings.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
