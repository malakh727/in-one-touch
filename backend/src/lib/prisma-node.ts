import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { setPrismaFactory } from "./prisma";

// Node.js runtime: one shared client, created on first use from DATABASE_URL.
setPrismaFactory(
  () => new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) })
);
