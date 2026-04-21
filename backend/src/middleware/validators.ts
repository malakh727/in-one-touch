import { HttpError } from "../lib/http-error";
import type {
  CreateDeviceInput,
  CreateReadingInput,
  DeviceStatus,
  MetricType
} from "../types/device";

const deviceStatuses: DeviceStatus[] = ["healthy", "warning", "critical", "offline"];
const metricTypes: MetricType[] = ["temperature", "humidity", "co2", "pm25"];

export const parseCreateDevice = (body: unknown): CreateDeviceInput => {
  if (!body || typeof body !== "object") {
    throw new HttpError(400, "Invalid device payload");
  }

  const payload = body as Record<string, unknown>;

  if (typeof payload.name !== "string" || payload.name.trim().length < 2) {
    throw new HttpError(400, "Device name must be at least 2 characters");
  }

  if (typeof payload.location !== "string" || payload.location.trim().length < 2) {
    throw new HttpError(400, "Location must be at least 2 characters");
  }

  if (typeof payload.status !== "string" || !deviceStatuses.includes(payload.status as DeviceStatus)) {
    throw new HttpError(400, "Status must be one of healthy, warning, critical, offline");
  }

  return {
    name: payload.name.trim(),
    location: payload.location.trim(),
    status: payload.status as DeviceStatus
  };
};

export const parseCreateReading = (body: unknown): CreateReadingInput => {
  if (!body || typeof body !== "object") {
    throw new HttpError(400, "Invalid reading payload");
  }

  const payload = body as Record<string, unknown>;

  if (typeof payload.timestamp !== "string" || Number.isNaN(Date.parse(payload.timestamp))) {
    throw new HttpError(400, "Timestamp must be a valid ISO date string");
  }

  if (typeof payload.value !== "number" || Number.isNaN(payload.value)) {
    throw new HttpError(400, "Value must be a valid number");
  }

  if (typeof payload.metricType !== "string" || !metricTypes.includes(payload.metricType as MetricType)) {
    throw new HttpError(400, "Metric type must be one of temperature, humidity, co2, pm25");
  }

  return {
    timestamp: payload.timestamp,
    value: payload.value,
    metricType: payload.metricType as MetricType
  };
};
