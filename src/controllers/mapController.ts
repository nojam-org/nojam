import type { Request, Response, NextFunction } from "express";
import { MapError, MapService, parseBbox, parseLayers } from "../services/mapService.js";

function handleError(err: unknown, res: Response, next: NextFunction): void {
  if (err instanceof MapError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  next(err);
}

export class MapController {
  constructor(private readonly service: MapService) {}

  getFeatures = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const layers = parseLayers(req.query.layers as string | undefined);
      const bbox = parseBbox(req.query.bbox as string | undefined);
      const collection = await this.service.getFeatures(layers, bbox);
      res.status(200).type("application/geo+json").json(collection);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  getFeature = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const feature = await this.service.getFeature(String(req.params.featureId));
      res.status(200).type("application/geo+json").json(feature);
    } catch (err) {
      handleError(err, res, next);
    }
  };
}
