import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/lib/prisma";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { rateLimit, getClientIp } from "@/lib/rateLimit";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers: [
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
        const { allowed } = rateLimit(`login:${ip}:${email}`, 10, 15 * 60 * 1000);
        if (!allowed) return null;

        // Exact match first; fall back to a case-insensitive one so "Name@x.com" still
        // finds the account stored as "name@x.com" (signup lowercases emails).
        const typedEmail = (credentials.email as string).trim();
        const user =
          (await prisma.user.findUnique({ where: { email: typedEmail } })) ??
          (await prisma.user.findFirst({ where: { email: { equals: typedEmail, mode: "insensitive" } } }));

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
