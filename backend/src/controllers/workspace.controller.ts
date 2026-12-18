import crypto from "crypto";
import mongoose from "mongoose";
import { Response, NextFunction } from "express";
import { z } from "zod";
import { ApiKey } from "../models/ApiKey";
import { AuditLog } from "../models/AuditLog";
import { ApiError } from "../utils/ApiError";
import { AuthRequest } from "../middleware/auth.middleware";
import { logAuditEvent } from "../utils/auditLogger";
import type { SubscriptionPlan } from "../models/User";

const PLAN_KEY_LIMITS: Record<SubscriptionPlan, number> = {
  free: 2,
  pro: 10,
  enterprise: 50,
};

export const createApiKeySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Key name must be at least 2 characters")
    .max(50, "Key name cannot exceed 50 characters"),
});

export const getApiKeys = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new ApiError(401, "Not authenticated"));
    }

    const keys = await ApiKey.find({ userId: req.user._id }).sort({ createdAt: -1 });
    const limit = PLAN_KEY_LIMITS[req.user.plan || "free"];

    res.status(200).json({
      success: true,
      data: {
        limit,
        count: keys.length,
        keys: keys.map((k) => ({
          id: k._id,
          name: k.name,
          keyPrefix: k.keyPrefix,
          usageCount: k.usageCount,
          lastUsedAt: k.lastUsedAt,
          createdAt: k.createdAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createApiKey = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new ApiError(401, "Not authenticated"));
    }

    const plan = req.user.plan || "free";
    const maxAllowed = PLAN_KEY_LIMITS[plan];
    const currentCount = await ApiKey.countDocuments({ userId: req.user._id });

    if (currentCount >= maxAllowed) {
      return next(
        new ApiError(
          403,
          `Your ${plan.toUpperCase()} plan allows up to ${maxAllowed} API keys. Upgrade your plan to create more.`
        )
      );
    }

    const { name } = req.body as z.infer<typeof createApiKeySchema>;

    const rawSecret = `sk_live_${crypto.randomBytes(24).toString("hex")}`;
    const keyPrefix = `${rawSecret.slice(0, 14)}...`;
    const keyHash = crypto.createHash("sha256").update(rawSecret).digest("hex");

    const apiKey = await ApiKey.create({
      userId: req.user._id,
      name,
      keyPrefix,
      keyHash,
    });

    await logAuditEvent({
      req,
      userId: req.user._id,
      email: req.user.email,
      action: "API_KEY_CREATED",
      details: `Created API key "${name}"`,
    });

    res.status(201).json({
      success: true,
      message: "API key generated. Copy it now; it will not be shown again.",
      data: {
        rawKey: rawSecret,
        key: {
          id: apiKey._id,
          name: apiKey.name,
          keyPrefix: apiKey.keyPrefix,
          usageCount: apiKey.usageCount,
          lastUsedAt: apiKey.lastUsedAt,
          createdAt: apiKey.createdAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const revokeApiKey = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new ApiError(401, "Not authenticated"));
    }

    const keyId = req.params.id;
    if (typeof keyId !== "string" || !mongoose.Types.ObjectId.isValid(keyId)) {
      return next(new ApiError(400, "Invalid API key ID"));
    }

    const deletedKey = await ApiKey.findOneAndDelete({
      _id: keyId,
      userId: req.user._id,
    });

    if (!deletedKey) {
      return next(new ApiError(404, "API key not found or access denied"));
    }

    await logAuditEvent({
      req,
      userId: req.user._id,
      email: req.user.email,
      action: "API_KEY_REVOKED",
      details: `Revoked API key "${deletedKey.name}"`,
    });

    res.status(200).json({
      success: true,
      message: "API key revoked successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getUserAuditLogs = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new ApiError(401, "Not authenticated"));
    }

    const logs = await AuditLog.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(25);

    res.status(200).json({
      success: true,
      data: {
        logs: logs.map((l) => ({
          id: l._id,
          action: l.action,
          status: l.status,
          ipAddress: l.ipAddress,
          userAgent: l.userAgent,
          details: l.details,
          createdAt: l.createdAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};
