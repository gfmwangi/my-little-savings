import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const repositoryRoot = fileURLToPath(new URL("../../../", import.meta.url));
dotenv.config({ path: resolve(repositoryRoot, ".env") });

const port = Number(process.env.PORT ?? 3001);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

export const env = {
  port,
  databaseUrl: process.env.DATABASE_URL,
};
