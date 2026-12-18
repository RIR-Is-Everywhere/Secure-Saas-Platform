import { Response, NextFunction } from "express";
import { z } from "zod";
import { AppEvent } from "../models/AppEvent";
import { ApiError } from "../utils/ApiError";
import { encryptSecretText, decryptSecretText } from "../utils/cryptoVault";
import { ApiKeyRequest } from "../middleware/apiKey.middleware";
import { AuthRequest } from "../middleware/auth.middleware";

export const ingestEventSchema = z.object({
  level: z.enum(["INFO", "WARN", "ERROR"]).optional().default("INFO"),
  serviceName: z.string().trim().min(1).max(60),
  message: z.string().trim().min(1).max(1000),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const encryptPayloadSchema = z.object({
  text: z.string().min(1, "Text is required").max(5000),
});

export const decryptPayloadSchema = z.object({
  encryptedData: z.string().min(1),
  iv: z.string().length(24),
  authTag: z.string().length(32),
});

// 1. Ingest External App Event / Error Log (x-api-key)
export const ingestAppEventViaGateway = async (
  req: ApiKeyRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.apiUser || !req.apiKeyDoc) {
      return next(new ApiError(401, "Unauthorized API key"));
    }

    const { level, serviceName, message, metadata } = req.body as z.infer<typeof ingestEventSchema>;

    const event = await AppEvent.create({
      userId: req.apiUser._id,
      apiKeyName: req.apiKeyDoc.name,
      level,
      serviceName,
      message,
      ...(metadata ? { metadata } : {}),
    });

    res.status(201).json({
      success: true,
      message: "Application event logged successfully",
      data: {
        eventId: event._id,
        level: event.level,
        serviceName: event.serviceName,
        usageCount: req.apiKeyDoc.usageCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 2. Fetch Logged Events for Dashboard UI (JWT Protected)
export const getMyAppEvents = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required"));
    }

    const events = await AppEvent.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      data: { events },
    });
  } catch (error) {
    next(error);
  }
};

// 3. AES-256-GCM Text Encryption Utility API (x-api-key)
export const encryptTextViaGateway = (
  req: ApiKeyRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const { text } = req.body as z.infer<typeof encryptPayloadSchema>;
    const result = encryptSecretText(text);

    res.status(200).json({
      success: true,
      algorithm: "AES-256-GCM",
      data: {
        ...result,
        usageCount: req.apiKeyDoc?.usageCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// 4. AES-256-GCM Text Decryption Utility API (x-api-key)
export const decryptTextViaGateway = (
  req: ApiKeyRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    const { encryptedData, iv, authTag } = req.body as z.infer<typeof decryptPayloadSchema>;
    const plainText = decryptSecretText(encryptedData, iv, authTag);

    res.status(200).json({
      success: true,
      data: {
        text: plainText,
        usageCount: req.apiKeyDoc?.usageCount,
      },
    });
  } catch {
    next(new ApiError(400, "Decryption failed: Invalid ciphertext, IV, or authentication tag"));
  }
};
