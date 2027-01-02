import type { Request, Response, NextFunction } from "express";
import { ReputationService } from "../services/reputationService.js";

export class UserController {
  public static async getMyReputation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.session?.sub;
      if (!userId) {
        res.status(401).json({ message: "Autenticazione richiesta" });
        return;
      }

      const reputation = await ReputationService.getReputation(userId);
      res.status(200).json(reputation);
    } catch (err: any) {
      if (err.message === "Utente non trovato") {
        res.status(404).json({ message: err.message });
        return;
      }
      next(err);
    }
  }
}
