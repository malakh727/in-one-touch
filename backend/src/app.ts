import cors from "cors";
import express from "express";
import { env } from "./lib/env";
import { errorHandler } from "./middleware/error-handler";
import { notFoundHandler } from "./middleware/not-found";
import { deviceRouter } from "./routes/device.routes";
import { healthRouter } from "./routes/health.routes";

export const app = express();

app.use(
  cors({
    origin: env.corsOrigins,
  })
);
app.use(express.json());

app.get("/", (_request, response) => {
  response.json({
    name: "In One Touch API",
    version: "0.1.0"
  });
});

app.use("/health", healthRouter);
app.use("/api/health", healthRouter); // On Cloudflare only /api/* reaches the API
app.use("/api/devices", deviceRouter);

app.use(notFoundHandler);
app.use(errorHandler);
