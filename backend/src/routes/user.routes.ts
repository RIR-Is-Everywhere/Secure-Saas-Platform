import { Router } from "express";
import { updateProfile, updateSubscriptionPlan } from "../controllers/user.controller";
import { protect } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { updateProfileSchema, updatePlanSchema } from "../validators/user.validator";

const router = Router();

// All user routes require authentication
router.use(protect);

router.patch("/profile", validate(updateProfileSchema), updateProfile);
router.patch("/plan", validate(updatePlanSchema), updateSubscriptionPlan);

export default router;
