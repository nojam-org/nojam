import type { Request, Response, NextFunction } from "express";
import { ConsentError, type ConsentService, type ConsentSet } from "../services/consentService.js";

function handleError(err: unknown, res: Response, next: NextFunction): void {
  if (err instanceof ConsentError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  next(err);
}

export class ConsentController {
  constructor(private readonly service: ConsentService) {}

  getConsents = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await this.service.getConsents(req.session!.sub));
    } catch (err) {
      handleError(err, res, next);
    }
  };

  updateConsents = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const updated = await this.service.updateConsents(req.session!.sub, req.body as Partial<ConsentSet>);
      res.status(200).json(updated);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  getConsentHistory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(200).json(await this.service.getConsentHistory(req.session!.sub));
    } catch (err) {
      handleError(err, res, next);
    }
  };
}
