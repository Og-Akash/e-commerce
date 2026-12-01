/**
 * The database client. It signs in as the table owner, which row-level security
 * does not restrict, so only server code may import it, and every caller must
 * check who is asking first.
 */
import "server-only";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./contract.d";
import contractJson from "./contract.json" with { type: "json" };
import { verifiedUrl } from "./tls";

function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. See .env.example.");
  return postgres({
    contract: contractFromJson<Contract>(contractJson),
    url: verifiedUrl(url),
  });
}

// one client, kept on globalThis so a hot reload does not open another pool
const holder = globalThis as typeof globalThis & {
  database?: ReturnType<typeof connect>;
};

/** Connects on first use, so a build without a database still works. */
export const database = () => (holder.database ??= connect());
