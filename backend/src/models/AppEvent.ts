import mongoose, { Document, Schema } from "mongoose";

export interface IAppEvent extends Document {
  userId: mongoose.Types.ObjectId;
  apiKeyName: string;
  level: "INFO" | "WARN" | "ERROR";
  serviceName: string;
  message: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const appEventSchema = new Schema<IAppEvent>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    apiKeyName: { type: String, required: true, trim: true },
    level: { type: String, enum: ["INFO", "WARN", "ERROR"], default: "INFO" },
    serviceName: { type: String, required: true, trim: true, maxlength: 60 },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const AppEvent = mongoose.model<IAppEvent>("AppEvent", appEventSchema);
