import type { Device, DeviceReading } from "../types/device";

const now = new Date();

export const devices: Device[] = [
  {
    id: 1,
    name: "Atrium Climate Node",
    location: "Main Atrium",
    status: "healthy",
    createdAt: now.toISOString()
  },
  {
    id: 2,
    name: "Lab Air Monitor",
    location: "Research Lab",
    status: "warning",
    createdAt: now.toISOString()
  }
];

export const readings: DeviceReading[] = [
  {
    id: 1,
    deviceId: 1,
    timestamp: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
    value: 22.4,
    metricType: "temperature"
  },
  {
    id: 2,
    deviceId: 1,
    timestamp: new Date(now.getTime() - 30 * 60 * 1000).toISOString(),
    value: 23.1,
    metricType: "temperature"
  },
  {
    id: 3,
    deviceId: 2,
    timestamp: new Date(now.getTime() - 25 * 60 * 1000).toISOString(),
    value: 63,
    metricType: "humidity"
  }
];
