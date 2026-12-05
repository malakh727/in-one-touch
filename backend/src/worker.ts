// Cloudflare Worker entry. The Worker serves the frontend build as static
// assets; only /api/* reaches this code (see wrangler.jsonc). Node.js uses
// server.ts instead.
import { handleAsNodeRequest } from "cloudflare:node";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma-worker/client";
import { app } from "./app";
import { runWithPrisma } from "./lib/prisma";
import type { PrismaClient as NodePrismaClient } from "./generated/prisma/client";

// Inside a Worker the port is only a routing key, not a real network port.
const PORT = 3000;
app.listen(PORT);

export default {
  async fetch(request, env, ctx) {
    // One client per request: Workers cannot share a database socket between
    // requests. Hyperdrive keeps the real connection pool, so this is cheap.
    const prisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString: env.HYPERDRIVE.connectionString }),
    });

    try {
      // Same generated client as the Node build, so the cast is safe.
      return await runWithPrisma(prisma as unknown as NodePrismaClient, () =>
        handleAsNodeRequest(PORT, request, env, ctx)
      );
    } finally {
      ctx.waitUntil(prisma.$disconnect());
    }
  },
} satisfies ExportedHandler<Env>;
