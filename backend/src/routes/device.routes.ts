import { Router } from "express";
import {
  addDeviceReading,
  createDevice,
  listDeviceReadings,
  listDevices
} from "../controllers/device.controller";

export const deviceRouter = Router();

deviceRouter.get("/", listDevices);
deviceRouter.post("/", createDevice);
deviceRouter.get("/:id/data", listDeviceReadings);
deviceRouter.post("/:id/data", addDeviceReading);
