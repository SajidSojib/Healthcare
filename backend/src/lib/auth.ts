// pnpm dlx auth@latest generate --output ./prisma/schema/auth.prisma --config ./src/lib/auth.ts

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import { Role, UserStatus } from "../generated/prisma/enums";
import ms, { StringValue } from "ms";
import { envConfig } from "../config";
import { bearer, emailOTP } from "better-auth/plugins";
import { sendEmail } from "../utils/email";

export const auth = betterAuth({
  baseURL: envConfig.BETTER_AUTH_URL,
  secret: envConfig.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  trustedOrigins: [envConfig.FRONTEND_URL, envConfig.BACKEND_URL],

  plugins: [
    bearer(),
    emailOTP({
      overrideDefaultEmailVerification: true,
      async sendVerificationOTP ({email, otp, type}) {
        if (type === "email-verification") {
          const user = await prisma.user.findUnique({
            where: { email },
          });

          if (user && !user.emailVerified) {
            sendEmail({
              to: email,
              subject: "Verify Your Email Address",
              templateName: "emailVerification",
              templateData: {
                name: user.name,
                email: user.email,
                otp,
                expiresInMinutes: 5,
                appName: "PH HealthCare",
                supportEmail: "support@phhealthcare.com",
                year: new Date().getFullYear(),
              },
            });
          }
        }
        else if (type === "forget-password") {
          const user = await prisma.user.findUnique({
            where: { email },
          });

          if (user) {
            sendEmail({
              to: email,
              subject: "Password Reset OTP",
              templateName: "passwordReset",
              templateData: {
                name: user.name,
                email: user.email,
                otp,
                expiresInMinutes: 5,
                appName: "PH HealthCare",
                supportEmail: "support@phhealthcare.com",
                year: new Date().getFullYear(),
              },
            });
          }
        }
      },
      expiresIn: 5 * 60, // 5 minutes in seconds
      otpLength: 6,
    })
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

  advanced: {
    useSecureCookies: envConfig.NODE_ENV === "production",
    cookies: {
      state: {
        attributes: {
          httpOnly: true,
          secure: true,
          sameSite: "none",
          path: "/",
        }
      },
      sessionToken: {
        attributes: {
          httpOnly: true,
          secure: true,
          sameSite: "none",
          path: "/",
        }
      }
    }
  },

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
  },

  socialProviders: {
    google: {
      clientId: envConfig.GOOGLE_CLIENT_ID,
      clientSecret: envConfig.GOOGLE_CLIENT_SECRET,
      mapProfileToUser: () => {
        return {
          role: Role.PATIENT,
          status: UserStatus.ACTIVE,
          needPasswordChange: false,
          emailVerified: true,
          isDeleted: false,
          deletedAt: null,
        }
      }
    }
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
