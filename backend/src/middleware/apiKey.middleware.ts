import crypto from "crypto";
import { Request, Response, NextFunction } from "express";
import { ApiKey, IApiKey } from "../models/ApiKey";
import { User, IUser } from "../models/User";
import { ApiError } from "../utils/ApiError";

export interface ApiKeyRequest extends Request {
  apiKeyDoc?: IApiKey;
  apiUser?: IUser;
}

export const authenticateApiKey = async (
  req: ApiKeyRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rawKey = req.headers["x-api-key"];

    if (typeof rawKey !== "string" || !rawKey.startsWith("sk_live_")) {
      return next(new ApiError(401, "Missing or malformed x-api-key header"));
    }

    const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");

    const apiKeyDoc = await ApiKey.findOneAndUpdate(
      { keyHash },
      {
        $inc: { usageCount: 1 },
        $set: { lastUsedAt: new Date() },
      },
      { new: true }
    );

    if (!apiKeyDoc) {
      return next(new ApiError(401, "Invalid or revoked API key"));
    }

    const owner = await User.findById(apiKeyDoc.userId);
    if (!owner || !owner.isActive) {
      return next(new ApiError(403, "Account associated with this API key is inactive"));
    }

    req.apiKeyDoc = apiKeyDoc;
    req.apiUser = owner;
    next();
  } catch (error) {
    next(error);
  }
};
