import { definePrismaConfig } from "@prisma/cli-engine";
import { defineConfig as ormConfig } from "@prisma/orm-postgres/config";
import { config as loadEnv } from "dotenv";
import { verifiedUrl } from "./src/prisma/tls";

// the same files Next.js reads; the first one to set a variable wins
loadEnv({ path: [".env.local", ".env"], quiet: true });

// unset is fine here: commands that stay offline, such as emit, need no database
const direct = process.env["DIRECT_URL"];

export default definePrismaConfig({
  skills: {
    agents: ["claude", "cursor", "agents", "devin"],
  },
  orm: ormConfig({
    contract: "./src/prisma/contract.prisma",
    db: {
      // migrations need the session connection (port 5432), not the transaction pooler
      connection: direct && verifiedUrl(direct),
    },
    migrations: { dir: "migrations" },
  }),
});
