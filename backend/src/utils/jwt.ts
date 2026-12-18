import jwt, { SignOptions } from "jsonwebtoken";
import { Response } from "express";
import { env } from "../config/env";

export interface JwtPayload {
  userId: string;
  role: string;
  iat?: number;
  exp?: number;
}

export const signToken = (payload: { userId: string; role: string }): string => {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  };

  return jwt.sign(payload, env.JWT_SECRET, options);
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
};

export const sendAuthCookie = (res: Response, token: string): void => {
  const isProduction = env.NODE_ENV === "production";

  res.cookie("access_token", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "strict",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
  });
};

export const clearAuthCookie = (res: Response): void => {
  const isProduction = env.NODE_ENV === "production";

  res.clearCookie("access_token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "strict",
    path: "/",
  });
};
