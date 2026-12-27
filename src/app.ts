import express from "express";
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

  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  const authService = new AuthService(deps.mailer ?? createMailer());
  const googleAuthService = new GoogleAuthService(deps.googleVerifier ?? createGoogleTokenVerifier());
  const authController = new AuthController(authService, googleAuthService);

  app.use("/auth", authRoutes(authController));

  return app;
}
