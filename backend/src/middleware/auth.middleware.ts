import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { User, IUser, UserRole } from "../models/User";
import { ApiError } from "../utils/ApiError";

export interface AuthRequest extends Request {
  user?: IUser;
}

export const protect = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token: string | undefined = req.cookies?.access_token;

    if (!token) {
      return next(new ApiError(401, "Not authorized, authentication token missing"));
    }

    const decoded = verifyToken(token);

    const currentUser = await User.findById(decoded.userId);
    if (!currentUser || !currentUser.isActive) {
      return next(new ApiError(401, "User belonging to this token no longer exists or is inactive"));
    }

    // Check if user changed password after the token was issued
    if (currentUser.passwordChangedAt && decoded.iat) {
      const passwordChangedTimestamp = Math.floor(
        currentUser.passwordChangedAt.getTime() / 1000
      );
      if (passwordChangedTimestamp > decoded.iat) {
        return next(new ApiError(401, "Password recently changed, please log in again"));
      }
    }

    req.user = currentUser;
    next();
  } catch {
    next(new ApiError(401, "Invalid or expired authentication token"));
  }
};

export const restrictTo = (...allowedRoles: UserRole[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, "Forbidden: you do not have permission to perform this action"));
    }
    next();
  };
};
