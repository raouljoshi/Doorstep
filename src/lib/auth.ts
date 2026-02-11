import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: false },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      scope: [
        "openid",
        "email",
        "profile",
        "https://www.googleapis.com/auth/classroom.courses.readonly",
        "https://www.googleapis.com/auth/classroom.coursework.students",
        "https://www.googleapis.com/auth/drive.file",
        "https://www.googleapis.com/auth/documents",
        "https://www.googleapis.com/auth/forms.body",
        "https://www.googleapis.com/auth/spreadsheets",
      ],
      authorization: {
        params: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    },
    microsoft: {
      clientId: process.env.MICROSOFT_CLIENT_ID!,
      clientSecret: process.env.MICROSOFT_CLIENT_SECRET!,
      scope: [
        "openid",
        "email",
        "profile",
        "offline_access",
        "EduAssignments.ReadWrite",
        "Files.ReadWrite.All",
        "EduRoster.Read",
      ],
    },
  },
  session: {
    cookieCache: { enabled: true, maxAge: 300 },
  },
});
