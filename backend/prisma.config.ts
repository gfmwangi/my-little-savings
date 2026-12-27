import "dotenv/config";
import { definePrismaConfig } from "prisma/config";
import { defineConfig as ormConfig } from "@prisma/orm-postgres/config";

export default definePrismaConfig({
  parent: false,
  orm: ormConfig({
    contract: "./src/prisma/contract.prisma",
    migrations: {
      dir: "./migrations",
    },
    db: {
      connection: process.env["DATABASE_URL"] ?? "",
    },
  }),
});
