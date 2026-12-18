import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name cannot exceed 60 characters"),
});

export const updatePlanSchema = z.object({
  plan: z.enum(["free", "pro", "enterprise"]),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(["user", "admin"]),
});

export const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdatePlanInput = z.infer<typeof updatePlanSchema>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;
