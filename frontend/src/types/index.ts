export type DeviceStatus = "healthy" | "warning" | "critical" | "offline";

export type MetricType = "temperature" | "humidity" | "co2" | "pm25" | "battery";

export interface Device {
  id: number;
  code: string;
  name: string;
  location: string;
  status: DeviceStatus;
  createdAt: string;
  battery: number;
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
  deviceId: number;
  deviceName: string;
  label: string;
  detail: string;
  severity: "warning" | "critical";
  minutesAgo: number;
}
