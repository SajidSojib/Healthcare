import status from "http-status";
import { UserStatus } from "../../generated/prisma/enums";
import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import AppError from "../../utils/appError";
import { tokenUtils } from "../../utils/token";
import { jwtUtils } from "../../utils/jwt";
import { envConfig } from "../../config";
import { JwtPayload } from "jsonwebtoken";
import ms, { StringValue } from "ms";
import { IChangePasswordPayload, ILoginUser, IRegisterPatient } from "./auth.interface";


const registerPatient = async (payload: IRegisterPatient) => {
  const { name, email, password } = payload;

  const data = await auth.api.signUpEmail({
    body: { name, email, password },
  });

  if (!data.user) {
    throw new AppError(
      status.INTERNAL_SERVER_ERROR,
      "User registration failed",
    );
  }

  try {
    const patient = await prisma.$transaction(async (tx) => {
      return tx.patient.create({
        data: {
          userId: data.user.id,
          name,
          email,
        },
      });
    });

    const accessToken = tokenUtils.getAccessToken({
      userId: data.user.id,
      name: data.user.name,
      email: data.user.email,
      role: data.user.role,
      image: data.user.image,
      emailVerified: data.user.emailVerified,
      status: data.user.status,
      needPasswordChange: data.user.needPasswordChange,
      isDeleted: data.user.isDeleted,
    });

    const refreshToken = tokenUtils.getRefreshToken({
      userId: data.user.id,
      name: data.user.name,
      email: data.user.email,
      role: data.user.role,
      image: data.user.image,
      emailVerified: data.user.emailVerified,
      status: data.user.status,
      needPasswordChange: data.user.needPasswordChange,
      isDeleted: data.user.isDeleted,
    });

    return {
      accessToken,
      refreshToken,
      ...data,
      patient,
    };
  } catch (error) {
    console.log("Transaction error ", error);
    await prisma.user.delete({
      where: {
        email
      },
    });
    throw error;
  }
};

const loginUser = async (payload: ILoginUser) => {
  const { email, password } = payload;

  const data = await auth.api.signInEmail({
    body: {
      email,
      password,
    },
  });

  if (!data.user) {
    throw new AppError(status.UNAUTHORIZED, "User login failed");
  }

  if (data.user.status === UserStatus.BLOCKED) {
    throw new AppError(status.FORBIDDEN, "User is blocked");
  }

  if (data.user.status === UserStatus.DELETED) {
    throw new AppError(status.NOT_FOUND, "User is deleted");
  }

  const accessToken = tokenUtils.getAccessToken({
    userId: data.user.id,
    name: data.user.name,
    email: data.user.email,
    role: data.user.role,
    image: data.user.image,
    emailVerified: data.user.emailVerified,
    status: data.user.status,
    needPasswordChange: data.user.needPasswordChange,
    isDeleted: data.user.isDeleted,
  });

  const refreshToken = tokenUtils.getRefreshToken({
    userId: data.user.id,
    name: data.user.name,
    email: data.user.email,
    role: data.user.role,
    image: data.user.image,
    emailVerified: data.user.emailVerified,
    status: data.user.status,
    needPasswordChange: data.user.needPasswordChange,
    isDeleted: data.user.isDeleted,
  });

  return {
    accessToken,
    refreshToken,
    ...data,
  };
};


const getMe = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    include: {
      patient: {
        include: {
          patientHealthData: true,
          appointments: true,
          prescriptions: true,
          reviews: true,
        },
      },
      doctor: {
        include: {
          specialities: true,
          appointments: true,
          prescriptions: true,
          reviews: true,
        },
      },
      admin: true,
    },
  });

  if (!user) {
    throw new AppError(status.NOT_FOUND, "User not found");
  }

  return user;
};


const getNewToken = async (refreshToken: string, sessionToken: string) => {
    // getting user using prisma
  const isSessionTokenValid = await prisma.session.findFirst({
    where: {
      token: sessionToken
    },
    include: {
      user: true,
    },
  });
  if (!isSessionTokenValid) {
    throw new AppError(
      status.UNAUTHORIZED,
      "Unauthorized: Invalid session token",
    );
  }

  const verifyRefreshToken = jwtUtils.verifyToken(
    refreshToken,
    envConfig.REFRESH_TOKEN_SECRET,
  );
  if (!verifyRefreshToken.success) {
    throw new AppError(
      status.UNAUTHORIZED,
      "Unauthorized: Invalid refresh token",
    );
  }

  const data = verifyRefreshToken as JwtPayload;

  const newAccessToken = tokenUtils.getAccessToken({
    userId: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    image: data.image,
    emailVerified: data.emailVerified,
    status: data.status,
    needPasswordChange: data.needPasswordChange,
    isDeleted: data.isDeleted,
  });

  const newRefreshToken = tokenUtils.getRefreshToken({
    userId: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    image: data.image,
    emailVerified: data.emailVerified,
    status: data.status,
    needPasswordChange: data.needPasswordChange,
    isDeleted: data.isDeleted,
  });

  const {token} = await prisma.session.update({
    where: {
      token: sessionToken,
    },
    data: {
      token: sessionToken,
      expiresAt: new Date(Date.now() + ms(envConfig.BETTER_AUTH_SESSION_TOKEN_EXPIRES_IN as StringValue)),
      updatedAt: new Date(),
    },
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    sessionToken: token,
  };
};


const changePassword = async ( payload: IChangePasswordPayload, sessionToken: string) => {
    // getting user using better-auth
    const session = await auth.api.getSession({
        headers: new Headers({
            Authorization: `Bearer ${sessionToken}`,
        }),
    });
    if (!session || !session.user) {
        throw new AppError(status.UNAUTHORIZED, "Unauthorized: Invalid session token");
    }

    const isGoogleUser = await prisma.account.findFirst({
      where: {
        userId: session.user.id,
        providerId: "google",
      },
    });
    if (isGoogleUser) {
      throw new AppError(status.FORBIDDEN, "Google user do not need to change password. You can login using Google Sign-In");
    }

    const { currentPassword, newPassword } = payload;

    const result = await auth.api.changePassword({
        body: {
            currentPassword,
            newPassword,
            revokeOtherSessions: true,
        },
        headers: new Headers({
            Authorization: `Bearer ${sessionToken}`,
        }),
    });

    if(session.user.needPasswordChange){
        await prisma.user.update({
            where: {
                id: session.user.id,
            },
            data: {
                needPasswordChange: false,
            },
        });
    }

    const accessToken = tokenUtils.getAccessToken({
      userId: session.user.id,
      name: session.user.name,
      email: session.user.email,
      role: session.user.role,
      image: session.user.image,
      emailVerified: session.user.emailVerified,
      status: session.user.status,
      needPasswordChange: session.user.needPasswordChange,
      isDeleted: session.user.isDeleted,
    });

    const refreshToken = tokenUtils.getRefreshToken({
      userId: session.user.id,
      name: session.user.name,
      email: session.user.email,
      role: session.user.role,
      image: session.user.image,
      emailVerified: session.user.emailVerified,
      status: session.user.status,
      needPasswordChange: session.user.needPasswordChange,
      isDeleted: session.user.isDeleted,
    });
    return { ...result, accessToken, refreshToken };
}


const logoutUser = async (sessionToken: string) => {
    const result = await auth.api.signOut({
        headers: new Headers({
            Authorization: `Bearer ${sessionToken}`,
        }),
    });

    return result;
}


const verifyEmail = async ( email: string, otp: string) => {
    console.log(email, otp)
    const result = await auth.api.verifyEmailOTP({
        body: {
            email,
            otp,
        },
    });

    if (!result.status) {
        throw new AppError(status.UNAUTHORIZED, "Unauthorized: Invalid OTP");
    }

    if(!result.user.emailVerified){
        await prisma.user.update({
            where: {
                email,
            },
            data: {
                emailVerified: true,
            },
        });
    }
}


const forgetPassword = async (email: string) => {
    const user = await prisma.user.findUnique({
        where: {
            email,
        },
    });

    if (!user) {
        throw new AppError(status.NOT_FOUND, "User not found");
    }
    if ( !user.emailVerified ) {
        throw new AppError(status.FORBIDDEN, "Email is not verified");
    }
    if (user.isDeleted || user.status === UserStatus.DELETED) {
        throw new AppError(status.NOT_FOUND, "User is deleted");
    }

    const isGoogleUser = await prisma.account.findFirst({
      where: {
        userId: user.id,
        providerId: "google",
      },
    });
    if (isGoogleUser) {
      throw new AppError(status.FORBIDDEN, "Google user cannot reset password. You can login using Google Sign-In");
    }

    await auth.api.requestPasswordResetEmailOTP({
        body: {
            email,
        },
    });
}


const resetPassword = async (email: string, otp: string, newPassword: string) => {
    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      throw new AppError(status.NOT_FOUND, "User not found");
    }
    if (!user.emailVerified) {
      throw new AppError(status.FORBIDDEN, "Email is not verified");
    }
    if (user.isDeleted || user.status === UserStatus.DELETED) {
      throw new AppError(status.NOT_FOUND, "User is deleted");
    }

    const isGoogleUser = await prisma.account.findFirst({
      where: {
        userId: user.id,
        providerId: "google",
      },
    });
    if (isGoogleUser) {
      throw new AppError(status.FORBIDDEN, "Google user cannot reset password. You can login using Google Sign-In");
    }

    await auth.api.resetPasswordEmailOTP({
      body: {
        email,
        otp,
        password: newPassword,
      },
    });
    if (user.needPasswordChange) {
      await prisma.user.update({
        where: {
          email,
        },
        data: {
          needPasswordChange: false,
        },
      });
    }
    await prisma.session.deleteMany({
      where: {
        userId: user?.id,
      },
      
    });
}



// eslint-disable-next-line @typescript-eslint/no-explicit-any
const googleLoginSuccess = async (session: any) => {
    const patient = await prisma.patient.findUnique({
        where: {
            userId: session.user.id,
        },
    });

    if (!patient) {
        await prisma.patient.create({
            data: {
                userId: session.user.id,
                name: session.user.name,
                email: session.user.email,
            },
        });
    }

    const accessToken = tokenUtils.getAccessToken({
        userId: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
        image: session.user.image,
        emailVerified: session.user.emailVerified,
        status: session.user.status,
        needPasswordChange: session.user.needPasswordChange,
        isDeleted: session.user.isDeleted,
    });

    const refreshToken = tokenUtils.getRefreshToken({
        userId: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: session.user.role,
        image: session.user.image,
        emailVerified: session.user.emailVerified,
        status: session.user.status,
        needPasswordChange: session.user.needPasswordChange,
        isDeleted: session.user.isDeleted,
    });

    return {
        accessToken,
        refreshToken,
    };
}

export const authService = {
  registerPatient,
  loginUser,
  getMe,
  getNewToken,
  changePassword,
  logoutUser,
  verifyEmail,
  forgetPassword,
  resetPassword,
  googleLoginSuccess,
};
