import crypto from "crypto";
import { Request, Response, NextFunction } from "express";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];
const CSRF_EXEMPT_PATHS = [
  "/api/v1/auth/login",
  "/api/v1/auth/register",
  "/api/v1/auth/forgot-password",
  "/api/v1/auth/reset-password",
  "/api/v1/auth/verify-otp",
  "/api/v1/auth/resend-otp",
];


const CSRF_EXEMPT_PREFIXES = [
  "/api/v1/gateway/",
];

export const generateCsrfToken = (_req: Request, res: Response): void => {
  const csrfToken = crypto.randomBytes(32).toString("hex");
  const isProduction = env.NODE_ENV === "production";

  res.cookie("csrf_token", csrfToken, {
    httpOnly: false,
    secure: isProduction,
    sameSite: isProduction ? "none" : "strict",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/",
  });

  res.status(200).json({
    success: true,
    csrfToken,
  });
};


export const verifyCsrf = (req: Request, _res: Response, next: NextFunction): void => {

  const isExemptPath = CSRF_EXEMPT_PATHS.includes(req.path);
  const isExemptPrefix = CSRF_EXEMPT_PREFIXES.some((prefix) => req.path.startsWith(prefix));

  if (SAFE_METHODS.includes(req.method) || isExemptPath || isExemptPrefix) {
    return next();
  }

  const cookieToken: string | undefined = req.cookies?.csrf_token;
  const headerToken = req.headers["x-csrf-token"];

  if (!cookieToken || typeof headerToken !== "string") {
    return next(new ApiError(403, "CSRF token missing"));
  }

  const cookieBuf = Buffer.from(cookieToken);
  const headerBuf = Buffer.from(headerToken);

  if (
    cookieBuf.length !== headerBuf.length ||
    !crypto.timingSafeEqual(cookieBuf, headerBuf)
  ) {
    return next(new ApiError(403, "Invalid CSRF token"));
  }

  next();
};
