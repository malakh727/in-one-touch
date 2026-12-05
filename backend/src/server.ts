import "./lib/prisma-node";
import { app } from "./app";
import { env } from "./lib/env";

app.listen(env.port, () => {
  console.log(`In One Touch backend listening on port ${env.port}`);
});
