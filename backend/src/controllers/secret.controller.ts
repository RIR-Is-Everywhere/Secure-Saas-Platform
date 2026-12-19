import crypto from "crypto";
import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { SecretItem } from "../models/SecretItem";
import { ApiError } from "../utils/ApiError";
import { encryptSecretText, decryptSecretText } from "../utils/cryptoVault";
import type { ApiKeyRequest } from "../middleware/apiKey.middleware";
import type { AuthRequest } from "../middleware/auth.middleware";

export const createOneTimeSchema = z.object({
  secret: z.string().min(1, "Secret message cannot be empty").max(5000, "Secret too long"),
  ttlMinutes: z.number().min(5).max(10080).optional().default(60),
});

export const createEnvSecretSchema = z.object({
  keyName: z
    .string()
    .trim()
    .min(2, "Key name must be at least 2 characters")
    .max(50, "Key name too long")
    .regex(/^[A-Z0-9_]+$/i, "Key name must contain only letters, numbers, and underscores"),
  value: z.string().min(1, "Value cannot be empty").max(5000, "Value too long"),
});

// 1. Create Self-Destructing One-Time Secret Link (Public or Logged-in)
export const createOneTimeSecret = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = createOneTimeSchema.safeParse(req.body);
    if (!parsed.success) {
      return next(new ApiError(400, parsed.error.issues[0]?.message || "Invalid input data"));
    }

    const { secret, ttlMinutes } = parsed.data;
    const shareToken = crypto.randomBytes(24).toString("hex");
    const { encryptedData, iv, authTag } = encryptSecretText(secret);
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

    await SecretItem.create({
      ...(req.user?._id ? { userId: req.user._id } : {}),
      type: "one_time",
      shareToken,
      encryptedData,
      iv,
      authTag,
      expiresAt,
    });

    res.status(201).json({
      success: true,
      message: "One-time secret link generated. It will self-destruct immediately after first view.",
      data: {
        shareToken,
        expiresAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 2. Read & Destroy One-Time Secret (Burn After Reading)
export const consumeOneTimeSecret = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { token } = req.params;
    if (typeof token !== "string" || !/^[a-f0-9]{48}$/i.test(token)) {
      return next(new ApiError(400, "Invalid secret link token"));
    }

    const doc = await SecretItem.findOne({
      shareToken: token,
      type: "one_time",
    });

    if (!doc) {
      return next(
        new ApiError(404, "This secret has already been viewed and destroyed, or has expired.")
      );
    }

    if (new Date(doc.expiresAt).getTime() <= Date.now()) {
      await SecretItem.deleteOne({ _id: doc._id });
      return next(new ApiError(404, "This secret link has expired."));
    }

    let plainText: string;
    try {
      plainText = decryptSecretText(doc.encryptedData, doc.iv, doc.authTag);
    } catch {
      return next(new ApiError(500, "Failed to decrypt secret data"));
    }

    await SecretItem.deleteOne({ _id: doc._id });

    res.status(200).json({
      success: true,
      message: "Secret decrypted and permanently destroyed from server.",
      data: {
        secret: plainText,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 3. Developer API: Store or Update Encrypted Env Variable via x-api-key
export const upsertEnvSecretViaGateway = async (
  req: ApiKeyRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.apiUser) {
      return next(new ApiError(401, "Unauthorized API key"));
    }

    const parsed = createEnvSecretSchema.safeParse(req.body);
    if (!parsed.success) {
      return next(new ApiError(400, parsed.error.issues[0]?.message || "Invalid input data"));
    }

    const { keyName, value } = parsed.data;
    const normalizedKey = keyName.toUpperCase();
    const { encryptedData, iv, authTag } = encryptSecretText(value);
    const expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

    await SecretItem.findOneAndUpdate(
      { userId: req.apiUser._id, type: "env_var", keyName: normalizedKey },
      { encryptedData, iv, authTag, expiresAt },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: `Encrypted secret "${normalizedKey}" stored in Vault.`,
      data: {
        keyName: normalizedKey,
        usageCount: req.apiKeyDoc?.usageCount ?? 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 4. Developer API: Fetch Decrypted Env Variable via x-api-key
export const getEnvSecretViaGateway = async (
  req: ApiKeyRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.apiUser) {
      return next(new ApiError(401, "Unauthorized API key"));
    }

    const keyNameParam = req.params.keyName;
    if (typeof keyNameParam !== "string" || !/^[A-Z0-9_]{2,50}$/i.test(keyNameParam.trim())) {
      return next(new ApiError(400, "Invalid key name"));
    }

    const normalizedKey = keyNameParam.trim().toUpperCase();

    const doc = await SecretItem.findOne({
      userId: req.apiUser._id,
      type: "env_var",
      keyName: normalizedKey,
    });

    if (!doc) {
      return next(new ApiError(404, `Secret "${normalizedKey}" not found in your vault`));
    }

    if (new Date(doc.expiresAt).getTime() <= Date.now()) {
      await SecretItem.deleteOne({ _id: doc._id });
      return next(new ApiError(404, `Secret "${normalizedKey}" has expired`));
    }

    let value: string;
    try {
      value = decryptSecretText(doc.encryptedData, doc.iv, doc.authTag);
    } catch {
      return next(new ApiError(500, "Failed to decrypt secret value"));
    }

    res.status(200).json({
      success: true,
      data: {
        keyName: doc.keyName,
        value,
        usageCount: req.apiKeyDoc?.usageCount ?? 0,
      },
    });
  } catch (error) {
    next(error);
  }
};
