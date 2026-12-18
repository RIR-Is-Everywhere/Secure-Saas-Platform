import mongoose from "mongoose";
import { env } from "./env";

// NoSQL Injection সুরক্ষা (OWASP recommendation)
mongoose.set("sanitizeFilter", true);
mongoose.set("strictQuery", true);

export const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI);
    console.log(`🗄️  MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
};
