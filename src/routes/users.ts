import { Router } from "express";
import type { SavedPlaceController } from "../controllers/savedPlaceController.js";
import { verifySession } from "../middleware/auth.js";

export function userRoutes(savedPlaces: SavedPlaceController): Router {
  const router = Router();

  router.use(verifySession);
  router.get("/saved-items", savedPlaces.list);
  router.post("/saved-items", savedPlaces.create);
  router.put("/saved-items/:savedItemId", savedPlaces.update);
  router.delete("/saved-items/:savedItemId", savedPlaces.delete);

  return router;
}
