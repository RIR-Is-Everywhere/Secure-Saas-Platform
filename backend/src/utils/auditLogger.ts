import { Request } from "express";
import mongoose from "mongoose";
import { AuditLog, AuditAction } from "../models/AuditLog";

interface LogParams {
  req: Request;
  userId?: mongoose.Types.ObjectId | string | undefined;
  email: string;
  action: AuditAction;
  status?: "SUCCESS" | "FAILURE";
  details?: string;
}

export const logAuditEvent = async ({
  req,
  userId,
  email,
  action,
  status = "SUCCESS",
  details,
}: LogParams): Promise<void> => {
  try {
    const ipAddress =
      (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
      req.socket.remoteAddress ||
      "unknown";

    const userAgent = req.headers["user-agent"] || "unknown";

    await AuditLog.create({
      ...(userId ? { userId } : {}),
      email,
      action,
      status,
      ipAddress,
      userAgent,
      ...(details ? { details } : {}),
    });
  } catch (error) {
    console.error("Failed to write audit log:", error);
  }
};
