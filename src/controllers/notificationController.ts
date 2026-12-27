import type { Request, Response, NextFunction } from "express";
import { NotificationService, NotificationError } from "../services/notificationService.js";

function handleError(err: unknown, res: Response, next: NextFunction): void {
  if (err instanceof NotificationError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  next(err);
}

export class NotificationController {
  constructor(private readonly service: typeof NotificationService = NotificationService) {}

  getSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.session?.sub;
      if (!userId) {
        res.status(401).json({ message: "Autenticazione richiesta" });
        return;
      }

      const settings = await this.service.getSettings(userId);
      res.status(200).json(settings);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  updateSettings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.session?.sub;
      if (!userId) {
        res.status(401).json({ message: "Autenticazione richiesta" });
        return;
      }

      const settings = await this.service.updateSettings(userId, req.body);
      res.status(200).json(settings);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  listNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.session?.sub;
      if (!userId) {
        res.status(401).json({ message: "Autenticazione richiesta" });
        return;
      }

      const notifications = await this.service.listNotifications(userId);
      res.status(200).json(notifications);
    } catch (err) {
      handleError(err, res, next);
    }
  };
}
