import express, { Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { env } from "./config/env";
import { connectDB } from "./config/db";
import { ApiError } from "./utils/ApiError";
import { errorHandler } from "./middleware/errorHandler";
import { generateCsrfToken, verifyCsrf } from "./middleware/csrf.middleware";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import adminRoutes from "./routes/admin.routes";
import workspaceRoutes from "./routes/workspace.routes";
import gatewayRoutes from "./routes/gateway.routes";

const app = express();
app.set("trust proxy", 1);

// 1. Security HTTP Headers (OWASP recommendation)
app.use(helmet());

// 2. Strict CORS Policy
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  })
);

// 3. Global Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later.",
  },
});
app.use("/api", globalLimiter);

// 4. Body & Cookie Parsers with Payload Size Limit
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());

// 5. CSRF Token Endpoint & Protection Middleware
app.get("/api/v1/csrf-token", generateCsrfToken);
app.use(verifyCsrf);

// 6. Health Check Endpoint
app.get("/api/v1/health", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    environment: env.NODE_ENV,
  });
});

// 7. API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/workspace", workspaceRoutes);
app.use("/api/v1/gateway", gatewayRoutes);

// 8. 404 Handler for Unknown Routes
app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(new ApiError(404, "Route not found"));
});

// 9. Centralized Error Handling Middleware
app.use(errorHandler);

connectDB().then(() => {
  app.listen(env.PORT, () => {
    console.log(`🚀 Secure SaaS Server running on http://localhost:${env.PORT} [${env.NODE_ENV}]`);
  });
});
