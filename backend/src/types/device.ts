export type DeviceStatus = "healthy" | "warning" | "critical" | "offline";

export type MetricType = "temperature" | "humidity" | "co2" | "pm25";

export interface Device {
  id: number;
  code: string;
  name: string;
  location: string;
  status: DeviceStatus;
  battery: number;
  createdAt: string;
}

export interface DeviceReading {
  id: number;
  deviceId: number;
  timestamp: string;
  value: number;
  metricType: MetricType;
}

export interface CreateDeviceInput {
  name: string;
  location: string;
  status: DeviceStatus;
}

export interface CreateReadingInput {
  timestamp: string;
  value: number;
  metricType: MetricType;
}
