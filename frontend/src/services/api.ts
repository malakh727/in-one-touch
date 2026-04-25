import axios from "axios";
import type { AlertItem, Device, DeviceReading } from "../types";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api",
});

export async function getDevices(): Promise<Device[]> {
  const { data } = await api.get<Device[]>("/devices");
  return data;
}

export async function createDevice(
  name: string,
  location: string,
  status: string,
): Promise<Device> {
  const { data } = await api.post<Device>("/devices", { name, location, status });
  return data;
}

export async function getReadings(
  deviceId: number,
  from?: string,
  to?: string,
): Promise<DeviceReading[]> {
  const params: Record<string, string> = {};
  if (from) params.from = from;
  if (to) params.to = to;
  const { data } = await api.get<DeviceReading[]>(`/devices/${deviceId}/data`, { params });
  return data;
}

export async function addReading(
  deviceId: number,
  value: number,
  metricType: string,
  timestamp: string,
): Promise<DeviceReading> {
  const { data } = await api.post<DeviceReading>(`/devices/${deviceId}/data`, {
    value,
    metricType,
    timestamp,
  });
  return data;
}

const METRIC_RANGES: Record<string, [number, number]> = {
  temperature: [18, 30],
  humidity: [40, 80],
  co2: [400, 1400],
  pm25: [5, 25],
};

export async function generateMockData(devices: Device[]): Promise<void> {
  const online = devices.filter((d) => d.status !== "offline");
  const now = Date.now();
  const promises: Promise<DeviceReading>[] = [];

  for (const device of online) {
    for (let h = 23; h >= 0; h--) {
      const timestamp = new Date(now - h * 3_600_000).toISOString();
      for (const [metric, [min, max]] of Object.entries(METRIC_RANGES)) {
        const value = Math.round((min + Math.random() * (max - min)) * 10) / 10;
        promises.push(addReading(device.id, value, metric, timestamp));
      }
    }
  }

  await Promise.all(promises);
}

export function deriveAlerts(devices: Device[]): AlertItem[] {
  const alerts: AlertItem[] = [];
  let id = 1;

  for (const d of devices) {
    if (d.battery > 0 && d.battery < 15) {
      alerts.push({
        id: id++,
        deviceId: d.id,
        deviceName: d.name,
        label: "Battery critically low",
        detail: `${d.code} battery at ${d.battery}% — schedule replacement before next maintenance window.`,
        severity: "critical",
        minutesAgo: 0,
      });
    } else if (d.battery >= 15 && d.battery < 30) {
      alerts.push({
        id: id++,
        deviceId: d.id,
        deviceName: d.name,
        label: "Battery low",
        detail: `${d.code} battery at ${d.battery}%.`,
        severity: "warning",
        minutesAgo: 0,
      });
    }

    if (d.status === "offline") {
      alerts.push({
        id: id++,
        deviceId: d.id,
        deviceName: d.name,
        label: "Device not reporting",
        detail: `${d.code} has gone offline and is not sending readings.`,
        severity: "critical",
        minutesAgo: 0,
      });
    } else if (d.status === "critical") {
      alerts.push({
        id: id++,
        deviceId: d.id,
        deviceName: d.name,
        label: "Status critical",
        detail: `${d.code} is reporting a critical condition.`,
        severity: "critical",
        minutesAgo: 0,
      });
    } else if (d.status === "warning") {
      alerts.push({
        id: id++,
        deviceId: d.id,
        deviceName: d.name,
        label: "Status warning",
        detail: `${d.code} requires attention.`,
        severity: "warning",
        minutesAgo: 0,
      });
    }
  }

  return alerts;
}
