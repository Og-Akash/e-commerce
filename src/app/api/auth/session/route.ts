import { connection, type NextRequest } from "next/server";
import { handlers } from "@/auth";

/**
 * The one NextAuth endpoint the app publishes: it tells the browser who is
 * signed in. It is read-only. Don't widen this to a catch-all route without a
 * reason: that would publish NextAuth's sign-in endpoints as well.
 */
export async function GET(request: NextRequest) {
  // only ever at request time; without this the build tries to prerender it
  await connection();
  return handlers.GET(request);
}
