/**
 * NextAuth with email and password, for shoppers and admins alike. The session
 * is an encrypted JWT in an HttpOnly cookie; there is no session table.
 *
 * The app signs in through server actions. Only `GET /api/auth/session` is
 * published, so there is no public endpoint to post a password to.
 */
import "server-only";
import NextAuth, { CredentialsSignin, type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { avatarBySrc } from "@/lib/avatars";
import { normaliseEmail, PASSWORD_MAX } from "@/lib/credentials";
import { verifyPassword } from "@/lib/server/password";
import {
  clearAttempts,
  clientAddress,
  refundAttempt,
  takeAttempt,
} from "@/lib/server/throttle";
import { findSessionUser, findSignInUser } from "@/lib/server/users";

type Role = "customer" | "admin";

declare module "next-auth" {
  interface Session {
    /** When the password was last typed. Reading the session doesn't move it. */
    signedInAt: number;
    user: { id: string; role: Role } & DefaultSession["user"];
  }
  interface User {
    sessionVersion?: number;
  }
}

/** The longest any session lasts without use. Admin access ends much sooner. */
const SESSION_SECONDS = 30 * 24 * 60 * 60;

export class TooManyAttempts extends CredentialsSignin {
  code = "throttled";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: SESSION_SECONDS },
  pages: { signIn: "/login" },
  logger: {
    // a wrong password is expected and is not worth a stack trace
    error(error) {
      if (!(error instanceof CredentialsSignin)) console.error(error);
    },
  },
  providers: [
    Credentials({
      credentials: { email: {}, password: {}, portal: {} },
      async authorize(credentials, request) {
        const email = normaliseEmail(String(credentials.email ?? ""));
        const password = String(credentials.password ?? "");
        if (!email || !password || password.length > PASSWORD_MAX) return null;

        const client = clientAddress(request.headers);
        const pair = `sign-in:${client}:${email}`;
        const everyone = `sign-in-client:${client}`;
        const account = `sign-in-email:${email}`;
        // counted before the check, so parallel guesses can't slip past
        const allowed = takeAttempt({
          [pair]: 5,
          [account]: 20,
          [everyone]: 30,
        });
        if (!allowed) throw new TooManyAttempts();

        const user = await findSignInUser(email);
        const matches = await verifyPassword(password, user?.passwordHash);
        if (!user || !matches) return null;
        // the admin form refuses a shopper exactly as it does a wrong password
        if (credentials.portal === "admin" && user.role !== "admin") return null;

        clearAttempts(pair, account);
        refundAttempt(everyone);
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          sessionVersion: user.sessionVersion,
        };
      },
    }),
  ],
  callbacks: {
    /**
     * Runs at sign-in and again every time the session is read. It checks the
     * database, so a changed role or a raised session version applies at once.
     * Returning null ends the session.
     */
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.sessionVersion = user.sessionVersion;
        token.signedInAt = Date.now();
      }
      const account = token.sub ? await findSessionUser(token.sub) : null;
      if (!account || account.sessionVersion !== token.sessionVersion) {
        return null;
      }
      token.name = account.name;
      token.email = account.email;
      token.picture = account.image;
      token.role = account.role;
      return token;
    },
    session({ session, token }) {
      return {
        expires: session.expires,
        signedInAt: Number(token.signedInAt),
        user: {
          id: token.sub!,
          name: token.name ?? "",
          email: token.email!,
          image: avatarBySrc(token.picture)?.src ?? null,
          role: token.role as Role,
        },
      };
    },
  },
});
