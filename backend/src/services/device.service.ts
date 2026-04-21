import { devices, readings } from "../data/store";
import { HttpError } from "../lib/http-error";
import type {
  CreateDeviceInput,
  CreateReadingInput,
  Device,
  DeviceReading
} from "../types/device";

export class DeviceService {
  listDevices(): Device[] {
    return devices;
  }

  createDevice(input: CreateDeviceInput): Device {
    const device: Device = {
      id: devices.length + 1,
      createdAt: new Date().toISOString(),
      ...input
    };

    devices.push(device);

    return device;
  }

  addReading(deviceId: number, input: CreateReadingInput): DeviceReading {
    const device = devices.find((entry) => entry.id === deviceId);

    if (!device) {
      throw new HttpError(404, "Device not found");
    }

    const reading: DeviceReading = {
      id: readings.length + 1,
      deviceId,
      ...input
    };

    readings.push(reading);

    return reading;
  }

  listReadings(deviceId: number, from?: string, to?: string): DeviceReading[] {
    const device = devices.find((entry) => entry.id === deviceId);

    if (!device) {
      throw new HttpError(404, "Device not found");
    }

    return readings.filter((reading) => {
      if (reading.deviceId !== deviceId) {
        return false;
      }

      const readingTime = new Date(reading.timestamp).getTime();
      const isAfterFrom = from ? readingTime >= new Date(from).getTime() : true;
      const isBeforeTo = to ? readingTime <= new Date(to).getTime() : true;

      return isAfterFrom && isBeforeTo;
    });
  }
}

export const deviceService = new DeviceService();
