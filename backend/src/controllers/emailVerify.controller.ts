import dns from "dns/promises";
import { Response, NextFunction } from "express";
import { z } from "zod";
import { ApiKeyRequest } from "../middleware/apiKey.middleware";

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "temp-mail.org",
  "10minutemail.com",
  "guerrillamail.com",
  "yopmail.com",
  "throwawaymail.com",
  "getnada.com",
  "sharklasers.com",
  "dispostable.com",
  "trashmail.com",
  "fakeinbox.com",
  "maildrop.cc",
  "mintemail.com",
  "mohmal.com",
]);

export const verifyEmailSchema = z.object({
  email: z.string().trim().email("Invalid email syntax"),
});

export const verifyEmailViaGateway = async (
  req: ApiKeyRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email } = req.body as z.infer<typeof verifyEmailSchema>;
    const normalizedEmail = email.toLowerCase();
    const domain = normalizedEmail.split("@")[1] || "";

    const isDisposable = DISPOSABLE_DOMAINS.has(domain);

    let hasValidMx = false;
    try {
      const mxRecords = await dns.resolveMx(domain);
      hasValidMx = Array.isArray(mxRecords) && mxRecords.length > 0;
    } catch {
      hasValidMx = false;
    }

    const isDeliverable = !isDisposable && hasValidMx;
    const riskScore = isDisposable ? 95 : hasValidMx ? 5 : 80;

    res.status(200).json({
      success: true,
      data: {
        email: normalizedEmail,
        domain,
        isDeliverable,
        isDisposable,
        hasValidMx,
        riskScore,
        recommendation: isDeliverable ? "ALLOW" : "BLOCK",
        usageCount: req.apiKeyDoc?.usageCount,
      },
    });
  } catch (error) {
    next(error);
  }
};
