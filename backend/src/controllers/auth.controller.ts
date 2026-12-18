import crypto from "crypto";
import { Request, Response, NextFunction } from "express";
import { User } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { env } from "../config/env";
import { signToken, sendAuthCookie, clearAuthCookie } from "../utils/jwt";
import { logAuditEvent } from "../utils/auditLogger";
import {
  RegisterInput,
  LoginInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  ChangePasswordInput,
} from "../validators/auth.validator";
import { AuthRequest } from "../middleware/auth.middleware";

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000; // 15 minutes

export const register = async (
  req: Request<Record<string, never>, unknown, RegisterInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new ApiError(409, "An account with this email already exists"));
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    const token = signToken({ userId: String(user._id), role: user.role });
    sendAuthCookie(res, token);

    await logAuditEvent({
      req,
      userId: user._id,
      email: user.email,
      action: "USER_REGISTERED",
      details: "Account created successfully",
    });

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          plan: user.plan,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request<Record<string, never>, unknown, LoginInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");

    if (!user || !user.isActive) {
      await logAuditEvent({
        req,
        email,
        action: "LOGIN_FAILED",
        status: "FAILURE",
        details: "Invalid email or inactive account",
      });
      return next(new ApiError(401, "Invalid email or password"));
    }

    if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
      await logAuditEvent({
        req,
        userId: user._id,
        email: user.email,
        action: "LOGIN_FAILED",
        status: "FAILURE",
        details: "Attempted login while account is locked",
      });
      return next(
        new ApiError(429, "Account temporarily locked due to too many failed attempts. Try again later.")
      );
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      user.failedLoginAttempts += 1;

      if (user.failedLoginAttempts >= MAX_LOGIN_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
      }

      await user.save({ validateBeforeSave: false });

      await logAuditEvent({
        req,
        userId: user._id,
        email: user.email,
        action: "LOGIN_FAILED",
        status: "FAILURE",
        details: `Failed password attempt (${user.failedLoginAttempts}/${MAX_LOGIN_ATTEMPTS})`,
      });

      return next(new ApiError(401, "Invalid email or password"));
    }

    if (user.failedLoginAttempts > 0 || user.lockUntil) {
      user.failedLoginAttempts = 0;
      user.set("lockUntil", undefined);
      await user.save({ validateBeforeSave: false });
    }

    const token = signToken({ userId: String(user._id), role: user.role });
    sendAuthCookie(res, token);

    await logAuditEvent({
      req,
      userId: user._id,
      email: user.email,
      action: "LOGIN_SUCCESS",
      details: "Authenticated via HttpOnly cookie session",
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          plan: user.plan,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (_req: Request, res: Response): void => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

export const getMe = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (!req.user) {
    return next(new ApiError(401, "Not authenticated"));
  }

  res.status(200).json({
    success: true,
    data: {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        plan: req.user.plan,
      },
    },
  });
};

export const forgotPassword = async (
  req: Request<Record<string, never>, unknown, ForgotPasswordInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user || !user.isActive) {
      res.status(200).json({
        success: true,
        message: "If an account with that email exists, a password reset link has been generated.",
      });
      return;
    }

    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${env.CORS_ORIGIN}/reset-password/${resetToken}`;

    res.status(200).json({
      success: true,
      message: "If an account with that email exists, a password reset link has been generated.",
      ...(env.NODE_ENV === "development" ? { devResetToken: resetToken, devResetUrl: resetUrl } : {}),
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (
  req: Request<{ token: string }, unknown, ResetPasswordInput>,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
      return next(new ApiError(400, "Password reset token is invalid or has expired"));
    }

    user.password = req.body.password;
    user.set("passwordResetToken", undefined);
    user.set("passwordResetExpires", undefined);
    user.failedLoginAttempts = 0;
    user.set("lockUntil", undefined);
    await user.save();

    const token = signToken({ userId: String(user._id), role: user.role });
    sendAuthCookie(res, token);

    await logAuditEvent({
      req,
      userId: user._id,
      email: user.email,
      action: "PASSWORD_RESET",
      details: "Password reset using valid SHA-256 token",
    });

    res.status(200).json({
      success: true,
      message: "Password has been reset successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new ApiError(401, "Not authenticated"));
    }

    const { currentPassword, newPassword } = req.body as ChangePasswordInput;

    const user = await User.findById(req.user._id).select("+password");
    if (!user) {
      return next(new ApiError(404, "User not found"));
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return next(new ApiError(401, "Current password is incorrect"));
    }

    user.password = newPassword;
    await user.save();

    const token = signToken({ userId: String(user._id), role: user.role });
    sendAuthCookie(res, token);

    await logAuditEvent({
      req,
      userId: user._id,
      email: user.email,
      action: "PASSWORD_CHANGED",
      details: "Password updated from user dashboard",
    });

    res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    next(error);
  }
};
