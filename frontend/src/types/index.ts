export type DeviceStatus = "healthy" | "warning" | "critical" | "offline";

export type MetricType = "temperature" | "humidity" | "co2" | "pm25";

export interface Device {
  id: number;
  name: string;
  location: string;
  status: DeviceStatus;
  createdAt: string;
}

export interface DeviceReading {
  id: number;
  deviceId: number;
  timestamp: string;
  value: number;
  metricType: MetricType;
}

export interface AlertItem {
  id: number;
  label: string;
  detail: string;
  severity: "warning" | "critical";
}
