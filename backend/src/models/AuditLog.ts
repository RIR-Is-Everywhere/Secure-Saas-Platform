import mongoose, { Document, Schema } from "mongoose";

export type AuditAction =
  | "USER_REGISTERED"
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "PASSWORD_CHANGED"
  | "PASSWORD_RESET"
  | "PROFILE_UPDATED"
  | "PLAN_UPDATED"
  | "API_KEY_CREATED"
  | "API_KEY_REVOKED"
  | "ADMIN_ROLE_UPDATED"
  | "ADMIN_STATUS_UPDATED"
  | "USER_REGISTERED_OTP_SENT"
  | "EMAIL_VERIFIED";


export interface IAuditLog extends Document {
  userId?: mongoose.Types.ObjectId;
  email: string;
  action: AuditAction;
  status: "SUCCESS" | "FAILURE";
  ipAddress: string;
  userAgent: string;
  details?: string;
  createdAt: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    action: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["SUCCESS", "FAILURE"],
      default: "SUCCESS",
    },
    ipAddress: {
      type: String,
      default: "unknown",
    },
    userAgent: {
      type: String,
      default: "unknown",
    },
    details: {
      type: String,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const AuditLog = mongoose.model<IAuditLog>("AuditLog", auditLogSchema);
