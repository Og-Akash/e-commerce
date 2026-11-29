/**
 * Makes a connection string use verified TLS. Without this, the `pg` driver
 * connects unencrypted. `verify-full` checks that the server's certificate
 * leads back to Supabase's own authority and matches the host name.
 *
 * It replaces any TLS settings already in the string, so an edited environment
 * variable cannot switch the check off. The certificate is public, not a
 * secret. It expires in April 2031.
 */
import { join } from "node:path";

export function verifiedUrl(connectionString: string) {
  const url = new URL(connectionString);
  for (const name of ["ssl", "sslcert", "sslkey", "uselibpqcompat"]) {
    url.searchParams.delete(name);
  }
  url.searchParams.set("sslmode", "verify-full");
  url.searchParams.set(
    "sslrootcert",
    join(process.cwd(), "certs", "prod-ca-2021.crt"),
  );
  return url.toString();
}
