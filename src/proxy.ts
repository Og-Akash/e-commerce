import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

/**
 * A first check that sends signed-out visitors to sign in. It is not the guard:
 * it can't see roles or ended sessions. Every admin read and action calls
 * `requireAdmin` itself.
 *
 * It only reads the cookie. NextAuth's own proxy wrapper rewrites the cookie,
 * which could put a session back while a sign-out is clearing it.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  const secret = process.env.AUTH_SECRET;
  const secureCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("__Secure-authjs.session-token"));
  if (secret && (await getToken({ req: request, secret, secureCookie }))) {
    return NextResponse.next();
  }
  const login = new URL("/admin/login", request.url);
  if (pathname !== "/admin") login.searchParams.set("next", pathname + search);
  return NextResponse.redirect(login);
}

export const config = { matcher: ["/admin/:path*"] };
