import { Router } from "express";
import {
  getAllUsers,
  updateUserRole,
  updateUserStatus,
  getAdminSystemOverview,
} from "../controllers/admin.controller";
import { protect, restrictTo } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { updateUserRoleSchema, updateUserStatusSchema } from "../validators/user.validator";

const router = Router();

// Strictly restricted to authenticated admin users
router.use(protect, restrictTo("admin"));

router.get("/overview", getAdminSystemOverview);
router.get("/users", getAllUsers);
router.patch("/users/:id/role", validate(updateUserRoleSchema), updateUserRole);
router.patch("/users/:id/status", validate(updateUserStatusSchema), updateUserStatus);

export default router;
