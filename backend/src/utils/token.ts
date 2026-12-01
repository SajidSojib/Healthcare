import { JwtPayload, SignOptions } from "jsonwebtoken";
import { jwtUtils } from "./jwt";
import { envConfig } from "../config";
import ms, { StringValue } from "ms";
import { cookieUtils } from "./cookie";
import { Response } from "express";

const getAccessToken = (payload: JwtPayload) => {
  const accessToken = jwtUtils.createToken(
    payload,
    envConfig.ACCESS_TOKEN_SECRET,
    { expiresIn: envConfig.ACCESS_TOKEN_EXPIRES_IN } as SignOptions,
  );
  return accessToken;
};

const getRefreshToken = (payload: JwtPayload) => {
  const refreshToken = jwtUtils.createToken(
    payload,
    envConfig.REFRESH_TOKEN_SECRET,
    { expiresIn: envConfig.REFRESH_TOKEN_EXPIRES_IN } as SignOptions,
  );
  return refreshToken;
}

const setAccessTokenCookie = ( res: Response, accessToken: string) => {
  const maxAge = ms(envConfig.ACCESS_TOKEN_EXPIRES_IN as StringValue);
  cookieUtils.setCookie(res, "accessToken", accessToken, {
    httpOnly: true,
    secure: envConfig.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge,
  });
}

const setRefreshTokenCookie = (res: Response, refreshToken: string) => {
  const maxAge = ms(envConfig.REFRESH_TOKEN_EXPIRES_IN as StringValue);
  cookieUtils.setCookie(res, "refreshToken", refreshToken, {
    httpOnly: true,
    secure: envConfig.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge,
  });
};

const setBetterAuthSessionCookie = (res: Response, sessionToken: string) => {
  const maxAge = ms(envConfig.BETTER_AUTH_SESSION_TOKEN_EXPIRES_IN as StringValue);
  cookieUtils.setCookie(res, "better-auth.session_token", sessionToken, {
    httpOnly: true,
    secure: envConfig.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge,
  });
};

export const tokenUtils = {
    getAccessToken,
    getRefreshToken,
    setAccessTokenCookie,
    setRefreshTokenCookie,
    setBetterAuthSessionCookie
}