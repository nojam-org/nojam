import express from "express";
import cors from "cors";
import { MapService } from "./services/mapService.js";
import { MapController } from "./controllers/mapController.js";
import { mapRoutes } from "./routes/events.js";
import { AuthService } from "./services/authService.js";
import { GoogleAuthService, createGoogleTokenVerifier, type GoogleTokenVerifier } from "./services/googleAuthService.js";
import { AuthController } from "./controllers/authController.js";
import { authRoutes } from "./routes/auth.js";
import { userRoutes } from "./routes/users.js";
import { SavedPlaceService } from "./services/savedPlaceService.js";
import { SavedPlaceController } from "./controllers/savedPlaceController.js";
import { ConsentService } from "./services/consentService.js";
import { ConsentController } from "./controllers/consentController.js";
import { ReportController } from "./controllers/reportController.js";
import { reportRoutes } from "./routes/reports.js";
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

  const consentService = new ConsentService();
  const authService = new AuthService(deps.mailer ?? createMailer(), consentService);
  const googleAuthService = new GoogleAuthService(deps.googleVerifier ?? createGoogleTokenVerifier());
  const authController = new AuthController(authService, googleAuthService);

  const mapController = new MapController(new MapService());
  const savedPlaceController = new SavedPlaceController(new SavedPlaceService());
  const consentController = new ConsentController(consentService);
  const reportController = new ReportController();

  app.use("/auth", authRoutes(authController));
  app.use("/map", mapRoutes(mapController));
  app.use("/reports", reportRoutes(reportController));
  app.use("/me", userRoutes(savedPlaceController, consentController, reportController));

  return app;
}
