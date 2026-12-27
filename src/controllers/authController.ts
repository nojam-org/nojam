import type { Request, Response, NextFunction } from "express";
import { AuthError, type AuthService } from "../services/authService.js";
import type { GoogleAuthService } from "../services/googleAuthService.js";
import { signSessionToken } from "../utils/jwt.js";

function handleError(err: unknown, res: Response, next: NextFunction): void {
  if (err instanceof AuthError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  next(err);
}

export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly googleAuthService: GoogleAuthService,
  ) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.authService.register(req.body);
      res.status(201).json(user);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.authService.verifyEmail(req.body?.token);
      res.status(204).end();
    } catch (err) {
      handleError(err, res, next);
    }
  };

  resendVerificationEmail = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.authService.resendVerificationEmail(req.body?.email);
      res.status(202).end();
    } catch (err) {
      handleError(err, res, next);
    }
  };

  requestPasswordRecovery = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.authService.requestPasswordRecovery(req.body?.email);
      res.status(202).end();
    } catch (err) {
      handleError(err, res, next);
    }
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.authService.resetPassword(req.body?.token, req.body?.password);
      res.status(204).end();
    } catch (err) {
      handleError(err, res, next);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await this.authService.login(req.body?.email, req.body?.password);
      res.status(200).json(session);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  federatedLogin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.googleAuthService.authenticate(
        String(req.params.provider),
        req.body?.authorizationCode,
        req.body?.redirectUri,
      );
      const token = signSessionToken({ sub: user.id, role: user.role });
      res.status(200).json({
        token,
        user: { id: user.id, email: user.email, role: user.role },
        isNewUser: user.isNew,
      });
    } catch (err) {
      handleError(err, res, next);
    }
  };
}
