import { Response, NextFunction } from "express";
import { User } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { AuthRequest } from "../middleware/auth.middleware";
import { UpdateProfileInput, UpdatePlanInput } from "../validators/user.validator";

export const updateProfile = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new ApiError(401, "Not authenticated"));
    }

    const { name } = req.body as UpdateProfileInput;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { name },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return next(new ApiError(404, "User not found"));
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        user: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          plan: updatedUser.plan,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateSubscriptionPlan = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new ApiError(401, "Not authenticated"));
    }

    const { plan } = req.body as UpdatePlanInput;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { plan },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return next(new ApiError(404, "User not found"));
    }

    res.status(200).json({
      success: true,
      message: `Subscription plan updated to ${plan.toUpperCase()}`,
      data: {
        user: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          plan: updatedUser.plan,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
