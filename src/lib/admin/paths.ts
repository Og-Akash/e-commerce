/** After sign-in, only pages inside the admin are followed. */
export function safeAdminPath(next: unknown) {
  return typeof next === "string" &&
    /^\/admin(\/[\w-]+)*(\?[\w\-.=&%+]*)?$/.test(next) &&
    !next.startsWith("/admin/login")
    ? next
    : "/admin";
}
