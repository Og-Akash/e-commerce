/**
 * This site's own address, for the links Cashfree sends people back to.
 * APP_URL wins; without it, the address the request came in on is used.
 */
import "server-only";

export function siteOrigin(headers: Headers) {
  const configured = process.env.APP_URL || process.env.AUTH_URL;
  if (configured) return new URL(configured).origin;
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host ?? "");
  const protocol =
    headers.get("x-forwarded-proto")?.split(",")[0] ??
    (local ? "http" : "https");
  return new URL(`${protocol}://${host}`).origin;
}
