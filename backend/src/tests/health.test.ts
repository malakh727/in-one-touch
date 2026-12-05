import request from "supertest";
import { app } from "../app";

describe("health endpoint", () => {
  it("returns service status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
  });

  it("is also served under /api (the only path the Cloudflare Worker routes to the API)", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
  });
});
