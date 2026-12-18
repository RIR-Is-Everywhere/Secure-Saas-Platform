import crypto from "crypto";
import { env } from "../config/env";

const getEncryptionKey = (): Buffer => {
  return crypto.createHash("sha256").update(env.JWT_SECRET).digest();
};

export const encryptSecretText = (plainText: string): {
  encryptedData: string;
  iv: string;
  authTag: string;
} => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);

  let encrypted = cipher.update(plainText, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");

  return {
    encryptedData: encrypted,
    iv: iv.toString("hex"),
    authTag,
  };
};

export const decryptSecretText = (
  encryptedData: string,
  ivHex: string,
  authTagHex: string
): string => {
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivHex, "hex")
  );
  decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

  let decrypted = decipher.update(encryptedData, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
};
