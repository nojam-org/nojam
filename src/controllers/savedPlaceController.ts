import type { Request, Response, NextFunction } from "express";
import { SavedItemError, type SavedPlaceService } from "../services/savedPlaceService.js";

function handleError(err: unknown, res: Response, next: NextFunction): void {
  if (err instanceof SavedItemError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  next(err);
}

export class SavedPlaceController {
  constructor(private readonly service: SavedPlaceService) {}

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const items = await this.service.list(req.session!.sub);
      res.status(200).json(items);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await this.service.create(req.session!.sub, req.body);
      res.status(201).json(item);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const item = await this.service.update(req.session!.sub, String(req.params.savedItemId), req.body);
      res.status(200).json(item);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.delete(req.session!.sub, String(req.params.savedItemId));
      res.status(204).end();
    } catch (err) {
      handleError(err, res, next);
    }
  };
}
