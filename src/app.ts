import express from "express";
import cors from "cors";
import { MapService } from "./services/mapService.js";
import { MapController } from "./controllers/mapController.js";
import { mapRoutes } from "./routes/events.js";
import { AuthService } from "./services/authService.js";
import { GoogleAuthService, createGoogleTokenVerifier, type GoogleTokenVerifier } from "./services/googleAuthService.js";
import { AuthController } from "./controllers/authController.js";
import { authRoutes } from "./routes/auth.js";
import { createMailer, type Mailer } from "./utils/mailer.js";

export interface AppDependencies {
  mailer?: Mailer;
  googleVerifier?: GoogleTokenVerifier;
}

export function createApp(deps: AppDependencies = {}) {
  const app = express();

  const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:5173,http://localhost:5174")
    .split(",")
    .map((o) => o.trim());
  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  const authService = new AuthService(deps.mailer ?? createMailer());
  const googleAuthService = new GoogleAuthService(deps.googleVerifier ?? createGoogleTokenVerifier());
  const authController = new AuthController(authService, googleAuthService);

  const mapController = new MapController(new MapService());

  app.use("/auth", authRoutes(authController));
  app.use("/map", mapRoutes(mapController));

  return app;
}
