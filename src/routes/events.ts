import { Router } from "express";
import type { MapController } from "../controllers/mapController.js";

export function mapRoutes(controller: MapController): Router {
  const router = Router();

  router.get("/features", controller.getFeatures);
  router.get("/features/:featureId", controller.getFeature);

  return router;
}
