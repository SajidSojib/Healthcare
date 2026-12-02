import { Role, UserStatus } from "../generated/prisma/enums";
import { Request, Response, NextFunction } from "express";
import { cookieUtils } from "../utils/cookie";
import AppError from "../utils/appError";
import status from "http-status";
import { prisma } from "../lib/prisma";
import { jwtUtils } from "../utils/jwt";
import { envConfig } from "../config";

export const checkAuth =
  (...roles: Role[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
        const sessionToken = cookieUtils.getCookie(req, "better-auth.session_token");
        if (!sessionToken) {
            throw new AppError(status.UNAUTHORIZED, "Unauthorized: No session token provided");
        }

        if (sessionToken){
            const sessionExists = await prisma.session.findFirst({
                where: {
                    token: sessionToken,
                    expiresAt: {
                        gt: new Date(),
                    }
                },
                include: {
                    user: true,
                }
            });

            if(sessionExists && sessionExists.user){
                const user = sessionExists.user;
                const now = new Date();
                const expiresAt = new Date(sessionExists.expiresAt);
                const createdAt = new Date(sessionExists.createdAt);

                const sessionDuration = expiresAt.getTime() - createdAt.getTime();
                const timeRemaining = expiresAt.getTime() - now.getTime();
                const percentageRemaining = (timeRemaining / sessionDuration) * 100;

                if (percentageRemaining < 20) {
                    res.setHeader("X-Session-Refresh", "true");
                    res.setHeader("X-Session-Expires-At", expiresAt.toISOString());
                    res.setHeader("X-Session-Time-Remaining", timeRemaining.toString());

                    console.log("Session expiring soon")
                }

                if (user.status === UserStatus.BLOCKED) {
                    throw new AppError(status.UNAUTHORIZED, "Unauthorized: User is blocked");
                }
                if (user.status === UserStatus.DELETED) {
                    throw new AppError(status.UNAUTHORIZED, "Unauthorized: User is deleted");
                }
                if(user.isDeleted){
                    throw new AppError(status.UNAUTHORIZED, "Unauthorized: User is deleted");
                }

                if (roles.length && !roles.includes(user.role)) {
                    throw new AppError(status.FORBIDDEN, "Forbidden: You do not have permission to access this resource");
                }

                req.user = {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    image: user.image,
                    role: user.role,
                    emailVerified: user.emailVerified,
                    status: user.status,
                    needPasswordChange: user.needPasswordChange,
                    isDeleted: user.isDeleted,
                };

            }
            const accessToken = cookieUtils.getCookie(req, "accessToken");

            if (!accessToken) {
              throw new AppError(
                status.UNAUTHORIZED,
                "Unauthorized access! No access token provided.",
              );
            }

        }

        const accessToken = cookieUtils.getCookie(req, "accessToken");
        if (!accessToken) {
          throw new AppError(
            status.UNAUTHORIZED,
            "Unauthorized: No access token provided",
          );
        }

        const verifiedToken = jwtUtils.verifyToken(
          accessToken,
          envConfig.ACCESS_TOKEN_SECRET,
        );
        if (!verifiedToken.success) {
          throw new AppError(
            status.UNAUTHORIZED,
            "Unauthorized: Invalid access token",
          );
        }
        if (roles.length && !roles.includes(verifiedToken.data!.role)) {
          throw new AppError(
            status.FORBIDDEN,
            "Forbidden: You do not have permission to access this resource",
          );
        }



        next();
        
    } catch (error) {
        next(error);
    }
  };
