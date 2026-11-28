import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcryptjs from "bcryptjs";
import prisma from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        identifier: { label: "Email or Mobile", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.identifier || !credentials?.password) {
          throw new Error("Please provide your login credentials");
        }

        const identifier = credentials.identifier.trim();
        const isEmail = identifier.includes("@");

        // Lookup by email or mobile
        const user = isEmail
          ? await prisma.user.findUnique({
              where: { email: identifier.toLowerCase() },
            })
          : await prisma.user.findFirst({
              where: { phone: identifier },
            });

        if (!user || !user.passwordHash) {
          throw new Error("Invalid credentials provided");
        }

        // Account status & Lockout checks
        const now = new Date();
        if (user.lockoutUntil && user.lockoutUntil > now) {
          const waitMins = Math.ceil((user.lockoutUntil.getTime() - now.getTime()) / (60 * 1000));
          throw new Error(
            `Account temporarily locked due to multiple failed attempts. Please retry in ${waitMins} minute(s).`
          );
        }

        if (user.accountStatus === "SUSPENDED" || user.accountStatus === "BLOCKED") {
          throw new Error("Your account has been suspended by the administrator. Please contact support.");
        }

        if (user.accountStatus === "PENDING_VERIFICATION") {
          throw new Error("ACCOUNT_PENDING_VERIFICATION:" + user.email);
        }

        const isValid = await bcryptjs.compare(credentials.password, user.passwordHash);

        if (!isValid) {
          // Track failed login attempts
          const nextAttempts = user.failedLoginAttempts + 1;
          const shouldLock = nextAttempts >= 5;

          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedLoginAttempts: shouldLock ? 0 : nextAttempts,
              lockoutUntil: shouldLock ? new Date(now.getTime() + 15 * 60 * 1000) : null,
            },
          });

          await prisma.authenticationLog.create({
            data: {
              userId: user.id,
              email: user.email,
              ipAddress: "127.0.0.1",
              eventType: shouldLock ? "ACCOUNT_LOCKED" : "LOGIN_FAILURE",
              success: false,
              details: shouldLock ? "Account locked for 15 mins after 5 failures" : "Incorrect password",
            },
          });

          if (shouldLock) {
            throw new Error("Account has been temporarily locked due to excessive failed attempts. Please retry after 15 minutes.");
          }

          throw new Error("Invalid credentials provided");
        }

        // Reset failed login counter upon successful authentication
        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedLoginAttempts: 0,
            lockoutUntil: null,
          },
        });

        await prisma.authenticationLog.create({
          data: {
            userId: user.id,
            email: user.email,
            ipAddress: "127.0.0.1",
            eventType: "LOGIN_SUCCESS",
            success: true,
            details: "User authenticated successfully",
          },
        });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          image: user.image,
          accountStatus: user.accountStatus,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        if (!user.email) return false;
        const normalizedEmail = user.email.toLowerCase().trim();

        // Check if existing user
        let existingUser = await prisma.user.findUnique({
          where: { email: normalizedEmail },
        });

        if (existingUser) {
          if (existingUser.accountStatus === "SUSPENDED" || existingUser.accountStatus === "BLOCKED") {
            return false;
          }
          // Mark email as verified if not already verified
          if (!existingUser.emailVerified) {
            await prisma.user.update({
              where: { id: existingUser.id },
              data: {
                emailVerified: new Date(),
                accountStatus: "ACTIVE",
                verificationMethod: existingUser.verificationMethod || "GOOGLE",
                verifiedAt: existingUser.verifiedAt || new Date(),
              },
            });
          }
        } else {
          // Create new user authenticated via Google
          existingUser = await prisma.user.create({
            data: {
              name: user.name || "Patron",
              email: normalizedEmail,
              image: user.image,
              role: "CUSTOMER",
              accountStatus: "ACTIVE",
              emailVerified: new Date(),
              verificationMethod: "GOOGLE",
              verifiedAt: new Date(),
            },
          });
        }

        (user as any).id = existingUser.id;
        (user as any).role = existingUser.role;
        (user as any).accountStatus = existingUser.accountStatus;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || "CUSTOMER";
        token.accountStatus = (user as any).accountStatus || "ACTIVE";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role || "CUSTOMER";
        (session.user as any).accountStatus = token.accountStatus || "ACTIVE";
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET || "sm_jewellers_secret_key_minimum_32_characters",
};
