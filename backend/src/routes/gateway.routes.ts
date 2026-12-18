import { Router, Response } from "express";
import { authenticateApiKey, ApiKeyRequest } from "../middleware/apiKey.middleware";

const router = Router();

// Protected external SaaS endpoint authenticated via x-api-key header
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

export default router;
