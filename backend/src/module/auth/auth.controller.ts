import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { authService } from "./auth.service";
import { sendResponse } from "../../utils/sendResponse";
import status from "http-status";
import { tokenUtils } from "../../utils/token";
import AppError from "../../utils/appError";
import { cookieUtils } from "../../utils/cookie";
import { envConfig } from "../../config";
import { auth } from "../../lib/auth";

const registerPatient = catchAsync(async (req: Request, res: Response) => {
    const result = await authService.registerPatient(req.body);
    const { accessToken, refreshToken, token, ...rest } = result;

    tokenUtils.setAccessTokenCookie(res, accessToken);
    tokenUtils.setRefreshTokenCookie(res, refreshToken);
    tokenUtils.setBetterAuthSessionCookie(res, token as string);

    sendResponse(res, {
      httpStatusCode: status.CREATED,
      success: true,
      message: "Patient registered successfully",
      data: { token, accessToken, refreshToken, ...rest },
    });
})


const loginUser = catchAsync(async (req: Request, res: Response) => {
    const result = await authService.loginUser(req.body);
    const { accessToken, refreshToken, token, ...rest } = result;

    tokenUtils.setAccessTokenCookie(res, accessToken);
    tokenUtils.setRefreshTokenCookie(res, refreshToken);
    tokenUtils.setBetterAuthSessionCookie(res, token);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "User logged in successfully",
        data: { token, accessToken, refreshToken, ...rest },
    })
})


const getMe = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user.id;

    const result = await authService.getMe(userId);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "User fetched successfully",
        data: result,
    })
})


const getNewTokens = catchAsync(async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken;
    const betterAuthSessionToken = req.cookies["better-auth.session_token"];

    if (!refreshToken || !betterAuthSessionToken) {
        throw new AppError(status.UNAUTHORIZED, "Unauthorized: No refresh token or session token provided");
    }

    const { accessToken, refreshToken: newRefreshToken, sessionToken } = await authService.getNewToken(refreshToken, betterAuthSessionToken);

    tokenUtils.setAccessTokenCookie(res, accessToken);
    tokenUtils.setRefreshTokenCookie(res, newRefreshToken);
    tokenUtils.setBetterAuthSessionCookie(res, sessionToken);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "New tokens generated successfully",
        data: { accessToken, refreshToken: newRefreshToken, sessionToken },
    })
})


const changePassword = catchAsync(async (req: Request, res: Response) => {
    const sessionToken = req.cookies["better-auth.session_token"];
    if (!sessionToken) {
        throw new AppError(status.UNAUTHORIZED, "Unauthorized: No session token provided");
    }

    const result = await authService.changePassword(req.body, sessionToken);

    const { accessToken, refreshToken, token } = result;
    tokenUtils.setAccessTokenCookie(res, accessToken);
    tokenUtils.setRefreshTokenCookie(res, refreshToken);
    tokenUtils.setBetterAuthSessionCookie(res, token as string);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Password changed successfully",
        data: result,
    })
})


const looutUser = catchAsync(async (req: Request, res: Response) => {
    const sessionToken = req.cookies["better-auth.session_token"];
    if (!sessionToken) {
        throw new AppError(status.UNAUTHORIZED, "Unauthorized: No session token provided");
    }

    await authService.logoutUser(sessionToken);

    // Clear cookies
    cookieUtils.clearCookie(res, "accessToken", {
        httpOnly: true,
        secure: true,
        sameSite: "none",
    });
    cookieUtils.clearCookie(res, "refreshToken", {
        httpOnly: true,
        secure: true,
        sameSite: "none",
    });
    cookieUtils.clearCookie(res, "better-auth.session_token", {
        httpOnly: true,
        secure: true,
        sameSite: "none",
    });

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "User logged out successfully",
        data: null,
    })
})


const verifyEmail = catchAsync(async (req: Request, res: Response) => {
    const { email, otp } = req.body;

    await authService.verifyEmail(email, otp);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Email verified successfully",
        data: null,
    })
})


const forgetPassword = catchAsync(async (req: Request, res: Response) => {
    const { email } = req.body;

    await authService.forgetPassword(email);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Password reset OTP sent to your email successfully",
        data: null,
    })
})


const resetPassword = catchAsync(async (req: Request, res: Response) => {
    const { email, otp, newPassword } = req.body;

    await authService.resetPassword(email, otp, newPassword);

    sendResponse(res, {
        httpStatusCode: status.OK,
        success: true,
        message: "Password reset successfully",
        data: null,
    })
})


const googleLogin = catchAsync(async (req: Request, res: Response) => {
    const redirectPath = req.query.redirect as string || "/dashboard";

    const encodedRedirectPath = encodeURIComponent(redirectPath as string);
    const callbackURL = `${envConfig.BETTER_AUTH_URL}/api/auth/google/success?redirect=${encodedRedirectPath}`;

    res.render("googleRedirect", {
        betterAuthURL: envConfig.BETTER_AUTH_URL,
        callbackURL,
    });
})


const googleLoginSuccess = catchAsync(async (req: Request, res: Response) => {
    const redirectPath = req.query.redirect as string || "/dashboard";

    const sessionToken = req.cookies["better-auth.session_token"];
    if (!sessionToken) {
        return res.redirect(`${envConfig.FRONTEND_URL}/login?error=oauth_failed`);
    }

    const session = await auth.api.getSession({
        headers: {
            "Cookie": `better-auth.session_token=${sessionToken}`,
        },
    })

    if (!session) {
        return res.redirect(`${envConfig.FRONTEND_URL}/login?error=session_not_found`);
    }

    if ( session && !session.user ) {
        return res.redirect(`${envConfig.FRONTEND_URL}/login?error=no_user_found`);
    }
    
    const result = await authService.googleLoginSuccess(session);

    const { accessToken, refreshToken } = result;

    tokenUtils.setAccessTokenCookie(res, accessToken);
    tokenUtils.setRefreshTokenCookie(res, refreshToken);

    const isValidRedirectPath = redirectPath.startsWith("/") && !redirectPath.startsWith("//");
    const finalRedirectPath = isValidRedirectPath ? redirectPath : "/dashboard";

    res.redirect(`${envConfig.FRONTEND_URL}${finalRedirectPath}`);
})


const handleOAuthError = catchAsync(async (req: Request, res: Response) => {
    console.log("here---------------")
    const error = req.query.error as string || "OAuth_failed";
    res.redirect(`${envConfig.FRONTEND_URL}/login?error=${error}`);
});


export const authController = {
    registerPatient,
    loginUser,
    getMe,
    getNewTokens,
    changePassword,
    looutUser,
    verifyEmail,
    forgetPassword,
    resetPassword,
    googleLogin,
    googleLoginSuccess,
    handleOAuthError,
}