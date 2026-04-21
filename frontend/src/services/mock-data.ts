import type { AlertItem, Device, DeviceReading } from "../types";

export const devices: Device[] = [
  {
    id: 1,
    name: "Atrium Climate Node",
    location: "Main Atrium",
    status: "healthy",
    createdAt: "2026-04-15T09:00:00.000Z"
  },
  {
    id: 2,
    name: "Lab Air Monitor",
    location: "Research Lab",
    status: "warning",
    createdAt: "2026-04-18T11:30:00.000Z"
  },
  {
    id: 3,
    name: "Server Room Probe",
    location: "Ops Floor",
    status: "critical",
    createdAt: "2026-04-20T13:10:00.000Z"
  }
];

export const readings: DeviceReading[] = [
  { id: 1, deviceId: 1, timestamp: "2026-04-22T08:00:00.000Z", value: 21.2, metricType: "temperature" },
  { id: 2, deviceId: 1, timestamp: "2026-04-22T09:00:00.000Z", value: 21.8, metricType: "temperature" },
  { id: 3, deviceId: 1, timestamp: "2026-04-22T10:00:00.000Z", value: 22.4, metricType: "temperature" },
  { id: 4, deviceId: 1, timestamp: "2026-04-22T11:00:00.000Z", value: 23.1, metricType: "temperature" },
  { id: 5, deviceId: 1, timestamp: "2026-04-22T12:00:00.000Z", value: 22.6, metricType: "temperature" },
  { id: 6, deviceId: 2, timestamp: "2026-04-22T12:00:00.000Z", value: 64, metricType: "humidity" },
  { id: 7, deviceId: 3, timestamp: "2026-04-22T12:00:00.000Z", value: 1270, metricType: "co2" }
];

export const alerts: AlertItem[] = [
  {
    id: 1,
    label: "Humidity drifting high",
    detail: "Lab Air Monitor is 11% above the preferred band.",
    severity: "warning"
  },
  {
    id: 2,
    label: "Critical CO2 spike",
    detail: "Server Room Probe exceeded safe threshold in the last hour.",
    severity: "critical"
  }
];
