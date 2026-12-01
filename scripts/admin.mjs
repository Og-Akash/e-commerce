/**
 * Makes or removes an admin. This is the only way: the web app has no page,
 * action or API that can do it. It needs the database credentials, so run it
 * only on a machine you trust.
 *
 *   npm run admin:create    a new admin, or promote an existing account
 *   npm run admin:revoke    back to an ordinary customer
 *
 * It asks for everything. The password is never taken as an argument, which
 * would leave it in the shell's history.
 */
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import {
  ADMIN_PASSWORD_MIN,
  isEmail,
  nameProblem,
  normaliseEmail,
  passwordProblem,
} from "../src/lib/credentials.ts";
import { hashPassword } from "../src/lib/server/password.ts";
import { verifiedUrl } from "../src/prisma/tls.ts";

let hidden = false;
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const reader = createInterface({
  input: process.stdin,
  output,
  terminal: Boolean(process.stdin.isTTY),
});
const lines = reader[Symbol.asyncIterator]();

async function ask(question, { secret = false } = {}) {
  process.stdout.write(question);
  hidden = secret;
  const { value, done } = await lines.next();
  hidden = false;
  if (secret) process.stdout.write("\n");
  if (done) throw new Stop("No input. Nothing was changed.");
  return secret ? value : value.trim();
}

class Stop extends Error {}

async function main(command, users) {
  const email = normaliseEmail(await ask("Email: "));
  if (!isEmail(email)) throw new Stop("That isn't an email address.");
  const user = await users
    .where({ email })
    .select("id", "role", "sessionVersion")
    .first();

  if (command === "revoke") {
    if (user?.role !== "admin") throw new Stop("No admin has that email.");
    await users.where({ id: user.id }).update({
      role: "customer",
      sessionVersion: user.sessionVersion + 1,
    });
    console.log("Admin access removed, and the account is signed out everywhere.");
    return;
  }

  let name;
  if (user) {
    // someone may have signed up with this address first: replace the password
    console.log(
      `An account with this email exists (${user.role}). Continuing makes it an admin,\n` +
        "replaces its password and signs it out everywhere.",
    );
    if ((await ask('Type "yes" to continue: ')) !== "yes") {
      throw new Stop("Nothing was changed.");
    }
  } else {
    name = await ask("Name: ");
    const problem = nameProblem(name);
    if (problem) throw new Stop(problem);
  }

  const password = await ask(
    `Password (${ADMIN_PASSWORD_MIN} characters or more, hidden): `,
    { secret: true },
  );
  const problem = passwordProblem(password, ADMIN_PASSWORD_MIN);
  if (problem) throw new Stop(problem);
  if ((await ask("Password again: ", { secret: true })) !== password) {
    throw new Stop("The passwords don't match. Nothing was changed.");
  }
  const passwordHash = await hashPassword(password);

  if (user) {
    await users.where({ id: user.id }).update({
      role: "admin",
      passwordHash,
      sessionVersion: user.sessionVersion + 1,
    });
  } else {
    await users.create({ name, email, passwordHash, role: "admin" });
  }
  console.log(`${email} is an admin. Sign in at /admin/login.`);
}

const command = process.argv[2];
let db;
try {
  if (command !== "create" && command !== "revoke") {
    throw new Stop("Use: npm run admin:create, or npm run admin:revoke");
  }
  if (!process.env.DATABASE_URL) throw new Stop("DATABASE_URL is not set.");
  const contract = JSON.parse(
    readFileSync(new URL("../src/prisma/contract.json", import.meta.url), "utf8"),
  );
  db = postgres({
    contract: contractFromJson(contract),
    url: verifiedUrl(process.env.DATABASE_URL),
  });
  await main(command, db.orm.public.User);
} catch (error) {
  // never print the whole error: a database error can include the address
  console.error(error instanceof Stop ? error.message : `Failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  reader.close();
  await db?.close();
}
