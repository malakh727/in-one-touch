import request from "supertest";
import { app } from "../app";
import { prisma } from "../lib/prisma";

// Mock Prisma so tests don't need a running database
jest.mock("../lib/prisma", () => ({
  prisma: {
    device: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      count: jest.fn(),
    },
    deviceReading: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
  },
}));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

const DEVICE_ROW = {
  id: 1,
  code: "AX-001",
  name: "Test Node",
  location: "Lab",
  status: "healthy",
  battery: 100,
  createdAt: new Date("2026-04-01T00:00:00.000Z"),
};

const READING_ROW = {
  id: 1,
  deviceId: 1,
  timestamp: new Date("2026-04-22T12:00:00.000Z"),
  value: 22.5,
  metricType: "temperature",
};

beforeEach(() => {
  jest.clearAllMocks();
});

// ---------------------------------------------------------------------------
// GET /api/devices
// ---------------------------------------------------------------------------
describe("GET /api/devices", () => {
  it("returns 200 with an array of devices", async () => {
    (mockPrisma.device.findMany as jest.Mock).mockResolvedValue([DEVICE_ROW]);

    const res = await request(app).get("/api/devices");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0]).toMatchObject({
      id: 1,
      code: "AX-001",
      name: "Test Node",
      location: "Lab",
      status: "healthy",
      battery: 100,
    });
    expect(typeof res.body[0].createdAt).toBe("string");
  });

  it("returns an empty array when no devices exist", async () => {
    (mockPrisma.device.findMany as jest.Mock).mockResolvedValue([]);

    const res = await request(app).get("/api/devices");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// POST /api/devices
// ---------------------------------------------------------------------------
describe("POST /api/devices", () => {
  it("creates a device and returns 201 with the new device", async () => {
    (mockPrisma.device.count as jest.Mock).mockResolvedValue(0);
    (mockPrisma.device.create as jest.Mock).mockResolvedValue(DEVICE_ROW);

    const res = await request(app).post("/api/devices").send({
      name: "Test Node",
      location: "Lab",
      status: "healthy",
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 1, name: "Test Node", status: "healthy" });
  });

  it("returns 400 when name is missing", async () => {
    const res = await request(app).post("/api/devices").send({
      location: "Lab",
      status: "healthy",
    });

    expect(res.status).toBe(400);
  });

  it("returns 400 when location is too short", async () => {
    const res = await request(app).post("/api/devices").send({
      name: "Test Node",
      location: "X",
      status: "healthy",
    });

    expect(res.status).toBe(400);
  });

  it("returns 400 when status is invalid", async () => {
    const res = await request(app).post("/api/devices").send({
      name: "Test Node",
      location: "Lab",
      status: "unknown",
    });

    expect(res.status).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// POST /api/devices/:id/data
// ---------------------------------------------------------------------------
describe("POST /api/devices/:id/data", () => {
  it("returns 400 for a non-numeric device ID", async () => {
    const res = await request(app).post("/api/devices/abc/data").send({
      timestamp: "2026-04-22T12:00:00.000Z",
      value: 22.5,
      metricType: "temperature",
    });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Device ID must be a number/i);
  });

  it("adds a reading and returns 201", async () => {
    (mockPrisma.device.findUnique as jest.Mock).mockResolvedValue(DEVICE_ROW);
    (mockPrisma.deviceReading.create as jest.Mock).mockResolvedValue(READING_ROW);

    const res = await request(app).post("/api/devices/1/data").send({
      timestamp: "2026-04-22T12:00:00.000Z",
      value: 22.5,
      metricType: "temperature",
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      deviceId: 1,
      value: 22.5,
      metricType: "temperature",
    });
    expect(typeof res.body.timestamp).toBe("string");
  });

  it("returns 404 for an unknown device", async () => {
    (mockPrisma.device.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app).post("/api/devices/999/data").send({
      timestamp: "2026-04-22T12:00:00.000Z",
      value: 22.5,
      metricType: "temperature",
    });

    expect(res.status).toBe(404);
  });

  it("returns 400 when metricType is invalid", async () => {
    const res = await request(app).post("/api/devices/1/data").send({
      timestamp: "2026-04-22T12:00:00.000Z",
      value: 22.5,
      metricType: "pressure",
    });

    expect(res.status).toBe(400);
  });

  it("returns 400 when timestamp is not a valid ISO string", async () => {
    const res = await request(app).post("/api/devices/1/data").send({
      timestamp: "not-a-date",
      value: 22.5,
      metricType: "temperature",
    });

    expect(res.status).toBe(400);
  });

  it("returns 400 when value is missing", async () => {
    const res = await request(app).post("/api/devices/1/data").send({
      timestamp: "2026-04-22T12:00:00.000Z",
      metricType: "temperature",
    });

    expect(res.status).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// GET /api/devices/:id/data
// ---------------------------------------------------------------------------
describe("GET /api/devices/:id/data", () => {
  it("returns 400 for a non-numeric device ID", async () => {
    const res = await request(app).get("/api/devices/abc/data");
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Device ID must be a number/i);
  });

  it("returns 200 with readings array", async () => {
    (mockPrisma.device.findUnique as jest.Mock).mockResolvedValue(DEVICE_ROW);
    (mockPrisma.deviceReading.findMany as jest.Mock).mockResolvedValue([READING_ROW]);

    const res = await request(app).get("/api/devices/1/data");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0]).toMatchObject({ deviceId: 1, value: 22.5, metricType: "temperature" });
  });

  it("filters by from/to query params", async () => {
    (mockPrisma.device.findUnique as jest.Mock).mockResolvedValue(DEVICE_ROW);
    (mockPrisma.deviceReading.findMany as jest.Mock).mockResolvedValue([READING_ROW]);

    const res = await request(app)
      .get("/api/devices/1/data")
      .query({ from: "2026-04-01T00:00:00Z", to: "2026-04-30T00:00:00Z" });

    expect(res.status).toBe(200);

    const call = (mockPrisma.deviceReading.findMany as jest.Mock).mock.calls[0][0];
    expect(call.where.timestamp.gte).toEqual(new Date("2026-04-01T00:00:00Z"));
    expect(call.where.timestamp.lte).toEqual(new Date("2026-04-30T00:00:00Z"));
  });

  it("returns an empty array when no readings match the range", async () => {
    (mockPrisma.device.findUnique as jest.Mock).mockResolvedValue(DEVICE_ROW);
    (mockPrisma.deviceReading.findMany as jest.Mock).mockResolvedValue([]);

    const res = await request(app)
      .get("/api/devices/1/data")
      .query({ from: "2020-01-01T00:00:00Z", to: "2020-01-02T00:00:00Z" });

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("returns 404 for an unknown device", async () => {
    (mockPrisma.device.findUnique as jest.Mock).mockResolvedValue(null);

    const res = await request(app).get("/api/devices/999/data");

    expect(res.status).toBe(404);
  });
});
