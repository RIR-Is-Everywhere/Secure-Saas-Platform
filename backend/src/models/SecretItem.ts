import mongoose, { Document, Schema } from "mongoose";

export interface ISecretItem extends Document {
  userId?: mongoose.Types.ObjectId;
  type: "one_time" | "env_var";
  shareToken?: string;
  keyName?: string;
  encryptedData: string;
  iv: string;
  authTag: string;
  expiresAt: Date;
  createdAt: Date;
}

const secretItemSchema = new Schema<ISecretItem>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    type: {
      type: String,
      enum: ["one_time", "env_var"],
      required: true,
    },
    shareToken: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    keyName: {
      type: String,
      trim: true,
      uppercase: true,
    },
    encryptedData: {
      type: String,
      required: true,
    },
    iv: {
      type: String,
      required: true,
    },
    authTag: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 },
    },
  },
  { timestamps: true }
);

export const SecretItem = mongoose.model<ISecretItem>("SecretItem", secretItemSchema);
