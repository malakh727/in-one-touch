import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../lib/http-error";
import { deviceService } from "../services/device.service";
import { parseCreateDevice, parseCreateReading } from "../middleware/validators";

export const listDevices = async (_request: Request, response: Response, next: NextFunction) => {
  try {
    response.json(await deviceService.listDevices());
  } catch (err) {
    next(err);
  }
};

export const createDevice = async (request: Request, response: Response, next: NextFunction) => {
  try {
    const payload = parseCreateDevice(request.body);
    const device = await deviceService.createDevice(payload);
    response.status(201).json(device);
  } catch (err) {
    next(err);
  }
};

export const addDeviceReading = async (request: Request, response: Response, next: NextFunction) => {
  try {
    const deviceId = Number(request.params.id);
    if (isNaN(deviceId)) throw new HttpError(400, "Device ID must be a number");
    const payload = parseCreateReading(request.body);
    const reading = await deviceService.addReading(deviceId, payload);
    response.status(201).json(reading);
  } catch (err) {
    next(err);
  }
};

export const listDeviceReadings = async (request: Request, response: Response, next: NextFunction) => {
  try {
    const deviceId = Number(request.params.id);
    if (isNaN(deviceId)) throw new HttpError(400, "Device ID must be a number");
    const { from, to } = request.query;
    const readings = await deviceService.listReadings(
      deviceId,
      typeof from === "string" ? from : undefined,
      typeof to === "string" ? to : undefined,
    );
    response.json(readings);
  } catch (err) {
    next(err);
  }
};
