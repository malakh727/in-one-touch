// Use the Node.js Prisma client, like server.ts does. It reads DATABASE_URL on first query.
import "../lib/prisma-node";

// Sets DATABASE_URL to the test database before any module imports the Prisma client.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  "postgresql://postgres:postgres@localhost:5433/in_one_touch_test?schema=public";
