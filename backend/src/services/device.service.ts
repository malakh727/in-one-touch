import { prisma } from "../lib/prisma";
import { HttpError } from "../lib/http-error";
import type {
  CreateDeviceInput,
  CreateReadingInput,
  Device,
  DeviceReading,
  MetricType,
} from "../types/device";

function toDevice(d: {
  id: number;
  code: string;
  name: string;
  location: string;
  status: string;
  battery: number;
  createdAt: Date;
}): Device {
  return {
    id: d.id,
    code: d.code,
    name: d.name,
    location: d.location,
    status: d.status as Device["status"],
    battery: d.battery,
    createdAt: d.createdAt.toISOString(),
  };
}

function toReading(r: {
  id: number;
  deviceId: number;
  timestamp: Date;
  value: number;
  metricType: string;
}): DeviceReading {
  return {
    id: r.id,
    deviceId: r.deviceId,
    timestamp: r.timestamp.toISOString(),
    value: r.value,
    metricType: r.metricType as MetricType,
  };
}

export class DeviceService {
  async listDevices(): Promise<Device[]> {
    const devices = await prisma.device.findMany({ orderBy: { id: "asc" } });
    return devices.map(toDevice);
  }

  async createDevice(input: CreateDeviceInput): Promise<Device> {
    const count = await prisma.device.count();
    const code = `AX-${String(count + 1).padStart(3, "0")}`;

    const device = await prisma.device.create({
      data: { ...input, code, battery: 100 },
    });

    return toDevice(device);
  }

  async addReading(deviceId: number, input: CreateReadingInput): Promise<DeviceReading> {
    const exists = await prisma.device.findUnique({ where: { id: deviceId } });

    if (!exists) {
      throw new HttpError(404, "Device not found");
    }

    const reading = await prisma.deviceReading.create({
      data: {
        deviceId,
        timestamp: new Date(input.timestamp),
        value: input.value,
        metricType: input.metricType,
      },
    });

    return toReading(reading);
  }

  async listReadings(deviceId: number, from?: string, to?: string): Promise<DeviceReading[]> {
    const exists = await prisma.device.findUnique({ where: { id: deviceId } });

    if (!exists) {
      throw new HttpError(404, "Device not found");
    }

    const readings = await prisma.deviceReading.findMany({
      where: {
        deviceId,
        ...(from || to
          ? {
              timestamp: {
                ...(from ? { gte: new Date(from) } : {}),
                ...(to ? { lte: new Date(to) } : {}),
              },
            }
          : {}),
      },
      orderBy: { timestamp: "asc" },
    });

    return readings.map(toReading);
  }
}

export const deviceService = new DeviceService();
