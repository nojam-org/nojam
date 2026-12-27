import { Router } from "express";
import type { AuthController } from "../controllers/authController.js";

export function authRoutes(controller: AuthController): Router {
  const router = Router();

  router.post("/register", controller.register);
  router.post("/verify-email", controller.verifyEmail);
  router.post("/verify-email/resend", controller.resendVerificationEmail);
  router.post("/login", controller.login);
  router.post("/password-recovery", controller.requestPasswordRecovery);
  router.post("/password-reset", controller.resetPassword);
  router.post("/federated/:provider", controller.federatedLogin);

  return router;
}
