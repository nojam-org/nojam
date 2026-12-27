import type { NextFunction, Request, Response } from "express";
import { verifySessionToken, type SessionPayload } from "../utils/jwt.js";

declare module "express-serve-static-core" {
  interface Request {
    session?: SessionPayload;
  }
}

export function verifySession(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";

  if (!token) {
    res.status(401).json({ message: "Autenticazione richiesta" });
    return;
  }

  try {
    req.session = verifySessionToken(token);
    next();
  } catch {
    res.status(401).json({ message: "Sessione non valida" });
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.session || !roles.includes(req.session.role)) {
      res.status(403).json({ message: "Permesso negato" });
      return;
    }
    next();
  };
}

export const authMiddleware = verifySession;
