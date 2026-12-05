import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "ts-node --transpile-only prisma/seed.ts",
  },
  datasource: {
    // Only migrate/seed/studio need a URL. `prisma generate` runs without one
    // (Docker and Cloudflare builds have no DATABASE_URL).
    url: process.env.DATABASE_URL ?? "",
  },
});
