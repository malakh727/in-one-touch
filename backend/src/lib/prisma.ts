import { AsyncLocalStorage } from "node:async_hooks";
import type { PrismaClient } from "../generated/prisma/client";

// This module does not create a client itself. Each runtime entry point
// plugs one in:
//   - Node.js (server.ts, tests): lib/prisma-node.ts sets a shared client.
//   - Cloudflare Workers (worker.ts): one client per request, because a
//     Worker cannot reuse a database socket opened by another request.

type PrismaFactory = () => PrismaClient;

const requestClient = new AsyncLocalStorage<PrismaClient>();
let createSharedClient: PrismaFactory | undefined;
let sharedClient: PrismaClient | undefined;

export const setPrismaFactory = (factory: PrismaFactory) => {
  createSharedClient = factory;
};

export const runWithPrisma = <T>(client: PrismaClient, fn: () => T): T =>
  requestClient.run(client, fn);

const currentClient = (): PrismaClient => {
  const scoped = requestClient.getStore();
  if (scoped) return scoped;

  if (!sharedClient) {
    if (!createSharedClient) {
      throw new Error("Prisma is not configured: import lib/prisma-node or use runWithPrisma");
    }
    sharedClient = createSharedClient();
  }
  return sharedClient;
};

// Services import this. Every property access goes to the current client.
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = currentClient();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
