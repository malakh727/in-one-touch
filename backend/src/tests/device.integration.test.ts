import { execSync } from "child_process";
import request from "supertest";
import { app } from "../app";
import { prisma } from "../lib/prisma";

// Run migrations against the test DB before any tests execute.
beforeAll(() => {
  execSync("npx prisma migrate deploy", {
    cwd: process.cwd(),
    stdio: "inherit",
    env: { ...process.env },
  });
});

// Wipe all test data and disconnect after the suite finishes.
afterAll(async () => {
  await prisma.deviceReading.deleteMany();
  await prisma.device.deleteMany();
  await prisma.$disconnect();
});

// Clear data between tests so each test starts from a clean slate.
beforeEach(async () => {
  await prisma.deviceReading.deleteMany();
  await prisma.device.deleteMany();
});

describe("Integration: full device flow", () => {
  it("creates a device, adds a reading, and retrieves it", async () => {
    // 1. Create device
    const createRes = await request(app).post("/api/devices").send({
      name: "Integration Sensor",
      location: "Test Lab",
      status: "healthy",
    });
    expect(createRes.status).toBe(201);
    const deviceId: number = createRes.body.id;
    expect(typeof deviceId).toBe("number");

    // 2. Add a reading
    const timestamp = "2026-04-22T12:00:00.000Z";
    const readingRes = await request(app)
      .post(`/api/devices/${deviceId}/data`)
      .send({ timestamp, value: 22.5, metricType: "temperature" });
    expect(readingRes.status).toBe(201);
    expect(readingRes.body).toMatchObject({ deviceId, value: 22.5, metricType: "temperature" });

    // 3. Query readings — no filter, should return the reading
    const listRes = await request(app).get(`/api/devices/${deviceId}/data`);
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0].value).toBe(22.5);
  });

  it("filters readings by time range", async () => {
    const createRes = await request(app).post("/api/devices").send({
      name: "Range Sensor",
      location: "Test Lab",
      status: "healthy",
    });
    const deviceId: number = createRes.body.id;

    // Two readings on different days
    await request(app).post(`/api/devices/${deviceId}/data`).send({
      timestamp: "2026-04-20T10:00:00.000Z",
      value: 20.0,
      metricType: "temperature",
    });
    await request(app).post(`/api/devices/${deviceId}/data`).send({
      timestamp: "2026-04-22T10:00:00.000Z",
      value: 25.0,
      metricType: "temperature",
    });

    // Query only the second day
    const res = await request(app)
      .get(`/api/devices/${deviceId}/data`)
      .query({ from: "2026-04-21T00:00:00.000Z", to: "2026-04-23T00:00:00.000Z" });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].value).toBe(25.0);
  });

  it("returns 404 when adding a reading to an unknown device", async () => {
    const res = await request(app).post("/api/devices/99999/data").send({
      timestamp: "2026-04-22T12:00:00.000Z",
      value: 22.5,
      metricType: "temperature",
    });
    expect(res.status).toBe(404);
  });

  it("returns all registered devices", async () => {
    await request(app)
      .post("/api/devices")
      .send({ name: "Node A", location: "Room A", status: "healthy" });
    await request(app)
      .post("/api/devices")
      .send({ name: "Node B", location: "Room B", status: "warning" });

    const res = await request(app).get("/api/devices");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});
