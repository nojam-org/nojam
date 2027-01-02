import type { Request, Response, NextFunction } from "express";
import { ReportService, ReportError } from "../services/reportService.js";
import { realtimeService } from "../services/realtimeService.js";

function handleError(err: unknown, res: Response, next: NextFunction): void {
  if (err instanceof ReportError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  next(err);
}

export class ReportController {
  constructor(private readonly service: typeof ReportService = ReportService) {}

  createReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.session?.sub;
      if (!userId) {
        res.status(401).json({ message: "Autenticazione richiesta" });
        return;
      }

      const report = await this.service.createReport(userId, req.body);
      res.status(201).json(report);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  getReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { reportId } = req.params;
      const report = await this.service.getReport(reportId);
      res.status(200).json(report);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  listMyReports = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.session?.sub;
      if (!userId) {
        res.status(401).json({ message: "Autenticazione richiesta" });
        return;
      }

      const reports = await this.service.listMyReports(userId);
      res.status(200).json(reports);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  confirmReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.session?.sub;
      if (!userId) {
        res.status(401).json({ message: "Autenticazione richiesta" });
        return;
      }

      const { reportId } = req.params;
      const report = await this.service.confirmReport(userId, reportId);
      res.status(200).json(report);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  refuteReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.session?.sub;
      if (!userId) {
        res.status(401).json({ message: "Autenticazione richiesta" });
        return;
      }

      const { reportId } = req.params;
      const report = await this.service.refuteReport(userId, reportId);
      res.status(200).json(report);
    } catch (err) {
      handleError(err, res, next);
    }
  };

  streamReports = (req: Request, res: Response): void => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const unsubscribeCreated = realtimeService.subscribeToReports((report) => {
      res.write(`event: report:created\ndata: ${JSON.stringify(report)}\n\n`);
    });

    // Conferme e smentite cambiano lo stato di una segnalazione già sulla mappa
    const unsubscribeUpdated = realtimeService.subscribeToReportUpdates((report) => {
      res.write(`event: report:updated\ndata: ${JSON.stringify(report)}\n\n`);
    });

    req.on("close", () => {
      unsubscribeCreated();
      unsubscribeUpdated();
    });
  };
}
