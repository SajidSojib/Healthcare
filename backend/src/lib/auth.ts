// pnpm dlx auth@latest generate --output ./prisma/schema/auth.prisma --config ./src/lib/auth.ts

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import { Role, UserStatus } from "../generated/prisma/enums";
import ms, { StringValue } from "ms";
import { envConfig } from "../config";
import { bearer } from "better-auth/plugins";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  plugins: [
    bearer()
  ],
  session: {
    expiresIn:
      ms(envConfig.BETTER_AUTH_SESSION_TOKEN_EXPIRES_IN as StringValue) / 1000,
    updateAge:
      ms(envConfig.BETTER_AUTH_SESSION_TOKEN_UPDATE_AGE as StringValue) / 1000,
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: Role.PATIENT,
        required: true,
      },
      status: {
        type: "string",
        defaultValue: UserStatus.ACTIVE,
        required: true,
      },
      needPasswordChange: {
        type: "boolean",
        defaultValue: false,
        required: true,
      },
      isDeleted: {
        type: "boolean",
        defaultValue: false,
        required: true,
      },
      deletedAt: {
        type: "date",
        defaultValue: null,
        required: false,
      },
    },
  },
});
