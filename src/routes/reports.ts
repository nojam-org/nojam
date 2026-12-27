import { Router } from "express";
import { ReportController } from "../controllers/reportController.js";
import { verifySession } from "../middleware/auth.js";

export function reportRoutes(controller: ReportController): Router {
  const router = Router();

  router.post("/", verifySession, controller.createReport);
  router.get("/stream", controller.streamReports);
  router.get("/:reportId", controller.getReport);
  router.post("/:reportId/confirmations", verifySession, controller.confirmReport);
  router.post("/:reportId/refutations", verifySession, controller.refuteReport);

  return router;
}
