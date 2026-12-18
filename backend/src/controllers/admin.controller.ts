import mongoose from "mongoose";
import { Response, NextFunction } from "express";
import { User } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { AuthRequest } from "../middleware/auth.middleware";
import { UpdateUserRoleInput, UpdateUserStatusInput } from "../validators/user.validator";

export const getAllUsers = async (
  _req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const users = await User.find()
      .select("name email role plan isActive createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: {
        users: users.map((u) => ({
          id: u._id,
          name: u.name,
          email: u.email,
          role: u.role,
          plan: u.plan,
          isActive: u.isActive,
          createdAt: u.createdAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const targetUserId = req.params.id;

    if (typeof targetUserId !== "string" || !mongoose.Types.ObjectId.isValid(targetUserId)) {
      return next(new ApiError(400, "Invalid user ID"));
    }

    if (req.user && String(req.user._id) === targetUserId) {
      return next(new ApiError(403, "Administrators cannot change their own role"));
    }

    const { role } = req.body as UpdateUserRoleInput;

    const updatedUser = await User.findByIdAndUpdate(
      targetUserId,
      { role },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return next(new ApiError(404, "User not found"));
    }

    res.status(200).json({
      success: true,
      message: "User role updated successfully",
      data: {
        user: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          plan: updatedUser.plan,
          isActive: updatedUser.isActive,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const targetUserId = req.params.id;

    if (typeof targetUserId !== "string" || !mongoose.Types.ObjectId.isValid(targetUserId)) {
      return next(new ApiError(400, "Invalid user ID"));
    }

    if (req.user && String(req.user._id) === targetUserId) {
      return next(new ApiError(403, "Administrators cannot deactivate their own account"));
    }

    const { isActive } = req.body as UpdateUserStatusInput;

    const updatedUser = await User.findByIdAndUpdate(
      targetUserId,
      { isActive },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return next(new ApiError(404, "User not found"));
    }

    res.status(200).json({
      success: true,
      message: `User account ${isActive ? "activated" : "deactivated"} successfully`,
      data: {
        user: {
          id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          plan: updatedUser.plan,
          isActive: updatedUser.isActive,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
