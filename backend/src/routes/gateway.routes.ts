import { Router, Response } from "express";
import { authenticateApiKey, ApiKeyRequest } from "../middleware/apiKey.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createOneTimeSecret,
  consumeOneTimeSecret,
  upsertEnvSecretViaGateway,
  getEnvSecretViaGateway,
  createOneTimeSchema,
  createEnvSecretSchema,
} from "../controllers/secret.controller";
import { verifyEmailViaGateway, verifyEmailSchema } from "../controllers/emailVerify.controller";
import {
  ingestAppEventViaGateway,
  encryptTextViaGateway,
  decryptTextViaGateway,
  ingestEventSchema,
  encryptPayloadSchema,
  decryptPayloadSchema,
} from "../controllers/gatewayTools.controller";

const router = Router();

// 1. Verify API Key
router.post("/verify", authenticateApiKey, (req: ApiKeyRequest, res: Response) => {
  res.status(200).json({
    success: true,
    message: "API key verified and authorized",
    data: {
      keyName: req.apiKeyDoc?.name,
      keyPrefix: req.apiKeyDoc?.keyPrefix,
      usageCount: req.apiKeyDoc?.usageCount,
      lastUsedAt: req.apiKeyDoc?.lastUsedAt,
      owner: {
        name: req.apiUser?.name,
        plan: req.apiUser?.plan,
      },
      timestamp: new Date().toISOString(),
    },
  });
});

// 2. Public Self-Destructing One-Time Secret Link Endpoints
router.post("/one-time-secret", validate(createOneTimeSchema), createOneTimeSecret);
router.get("/one-time-secret/:token", consumeOneTimeSecret);

// 3. Machine-to-Machine Encrypted Env Vault Endpoints (Requires x-api-key)
router.post(
  "/secrets",
  authenticateApiKey,
  validate(createEnvSecretSchema),
  upsertEnvSecretViaGateway
);
router.get("/secrets/:keyName", authenticateApiKey, getEnvSecretViaGateway);

// 4. Disposable Email & Spam Blocker Endpoint (Requires x-api-key)
router.post(
  "/verify-email",
  authenticateApiKey,
  validate(verifyEmailSchema),
  verifyEmailViaGateway
);

// 5. External App Event & Error Logger Endpoint (Requires x-api-key)
router.post("/events", authenticateApiKey, validate(ingestEventSchema), ingestAppEventViaGateway);

// 6. AES-256-GCM Encryption & Decryption Utility APIs (Requires x-api-key)
router.post(
  "/crypto/encrypt",
  authenticateApiKey,
  validate(encryptPayloadSchema),
  encryptTextViaGateway
);
router.post(
  "/crypto/decrypt",
  authenticateApiKey,
  validate(decryptPayloadSchema),
  decryptTextViaGateway
);

export default router;
