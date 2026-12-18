import { Router } from "express";
import {
  getApiKeys,
  createApiKey,
  createApiKeySchema,
  revokeApiKey,
  getUserAuditLogs,
} from "../controllers/workspace.controller";
import { protect } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";

const router = Router();

router.use(protect);

router.get("/keys", getApiKeys);
router.post("/keys", validate(createApiKeySchema), createApiKey);
router.delete("/keys/:id", revokeApiKey);
router.get("/audit-logs", getUserAuditLogs);

export default router;
