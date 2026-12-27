import { Router } from "express";
import type { SavedPlaceController } from "../controllers/savedPlaceController.js";
import type { ConsentController } from "../controllers/consentController.js";
import { verifySession } from "../middleware/auth.js";

export function userRoutes(savedPlaces: SavedPlaceController, consents: ConsentController): Router {
  const router = Router();

  router.use(verifySession);

  router.get("/saved-items", savedPlaces.list);
  router.post("/saved-items", savedPlaces.create);
  router.put("/saved-items/:savedItemId", savedPlaces.update);
  router.delete("/saved-items/:savedItemId", savedPlaces.delete);

  router.get("/consents", consents.getConsents);
  router.put("/consents", consents.updateConsents);
  router.get("/consents/history", consents.getConsentHistory);

  return router;
}
