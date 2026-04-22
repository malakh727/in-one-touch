import axios from "axios";
import type { Device, DeviceReading } from "../types";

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
