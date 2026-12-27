import { EventEmitter } from "events";

export interface RealtimeReportPayload {
  id: string;
  type: string;
  location: { lat: number; lon: number };
  status: string;
  reliabilityIndex?: number;
  communityImpact?: string;
  reputationChange?: number;
  createdAt?: string;
  comment?: string;
}

class RealtimeService extends EventEmitter {
  private static instance: RealtimeService;

  public static getInstance(): RealtimeService {
    if (!RealtimeService.instance) {
      RealtimeService.instance = new RealtimeService();
      // Increase max listeners for concurrent clients
      RealtimeService.instance.setMaxListeners(100);
    }
    return RealtimeService.instance;
  }

  public emitNewReport(report: RealtimeReportPayload): void {
    this.emit("report:created", report);
  }

  public emitReportUpdate(report: RealtimeReportPayload): void {
    this.emit("report:updated", report);
  }

  public subscribeToReports(listener: (report: RealtimeReportPayload) => void): () => void {
    this.on("report:created", listener);
    return () => {
      this.off("report:created", listener);
    };
  }
}

export const realtimeService = RealtimeService.getInstance();
