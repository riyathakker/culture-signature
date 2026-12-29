import { randomBytes } from "crypto";
import NextAuth from "next-auth";
import prisma from "@/lib/prisma";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { rateLimit, getClientIp } from "@/lib/rateLimit";
import { LOGIN_RATE_LIMIT_PER_ACCOUNT, LOGIN_RATE_LIMIT_PER_IP, LOGIN_RATE_WINDOW_MS } from "@/constants/constants";

// Exact match first; fall back to a case-insensitive one so "Name@x.com" still
// finds the account stored as "name@x.com" (signup lowercases emails).
const findUserByEmail = async (email: string) =>
  (await prisma.user.findUnique({ where: { email } })) ??
  (await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } }));

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google") return true;
      if (!profile?.email || !profile.email_verified) return false;

      const email = profile.email.toLowerCase();
      const dbUser =
        (await findUserByEmail(email)) ??
        (await prisma.user.create({
          data: {
            email,
            name: profile.name,
            // Unusable random password; "Forgot password" lets them set a real one.
            password: await bcrypt.hash(randomBytes(32).toString("hex"), 10),
          },
        }));
      if (dbUser.isDeleted) return false;

      // The jwt callback receives this same object, so the session carries our user, not Google's.
      Object.assign(user, { id: dbUser.id, image: null, name: dbUser.name, email: dbUser.email, role: dbUser.role, mobileNo: dbUser.mobileNo });
      return true;
    },
  },
  providers: [
    Google({ authorization: { params: { prompt: "select_account", scope: "openid email profile" } } }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        if (!credentials?.email || !credentials?.password) return null;

        const ip = getClientIp(request);
        const email = (credentials.email as string).toLowerCase();
        const byIp = rateLimit(`login-ip:${ip}`, LOGIN_RATE_LIMIT_PER_IP, LOGIN_RATE_WINDOW_MS);
        if (!byIp.allowed) return null;
        const byAccount = rateLimit(`login:${ip}:${email}`, LOGIN_RATE_LIMIT_PER_ACCOUNT, LOGIN_RATE_WINDOW_MS);
        if (!byAccount.allowed) return null;

        const user = await findUserByEmail((credentials.email as string).trim());

        if (!user || !user.password) return null;

        if (user.isDeleted) return null;

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          mobileNo: user.mobileNo,
        };
      },
    }),
  ],
});
