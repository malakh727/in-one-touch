import type { Request, Response } from "express";
import { deviceService } from "../services/device.service";
import { parseCreateDevice, parseCreateReading } from "../middleware/validators";

export const listDevices = (_request: Request, response: Response) => {
  response.json(deviceService.listDevices());
};

export const createDevice = (request: Request, response: Response) => {
  const payload = parseCreateDevice(request.body);
  const device = deviceService.createDevice(payload);

  response.status(201).json(device);
};

export const addDeviceReading = (request: Request, response: Response) => {
  const deviceId = Number(request.params.id);
  const payload = parseCreateReading(request.body);
  const reading = deviceService.addReading(deviceId, payload);

  response.status(201).json(reading);
};

export const listDeviceReadings = (request: Request, response: Response) => {
  const deviceId = Number(request.params.id);
  const { from, to } = request.query;
  const readings = deviceService.listReadings(
    deviceId,
    typeof from === "string" ? from : undefined,
    typeof to === "string" ? to : undefined
  );

  response.json(readings);
};
