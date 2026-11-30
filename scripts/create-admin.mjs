/**
 * Creates an admin. Run it in your own terminal:
 *
 *   node scripts/create-admin.mjs      (or: npm run admin:create)
 *
 * It asks for the email, a name and the password (typed twice, hidden). The
 * work is done by admin.mjs; this starts it with .env.local loaded, from the
 * project folder, so it can be run from anywhere.
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const { status } = spawnSync(
  process.execPath,
  [
    "--env-file-if-exists=.env.local",
    "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON",
    "scripts/admin.mjs",
    "create",
  ],
  {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    stdio: "inherit",
  },
);
process.exit(status ?? 1);
