import { describe, it, expect } from "vitest";
import {
  realtimeService,
  type RealtimeReportPayload,
} from "../../src/services/realtimeService.js";

const payload: RealtimeReportPayload = {
  id: "652f9a1f4f1a2b3c4d5e6f70",
  type: "accident",
  location: { lat: 46.0679, lon: 11.1211 },
  status: "confirmed",
  reliabilityIndex: 0.8,
};

describe("RealtimeService (US-009 AC-US009-04)", () => {
  it("recapita ai sottoscrittori gli aggiornamenti di stato delle segnalazioni", () => {
    const received: RealtimeReportPayload[] = [];
    const unsubscribe = realtimeService.subscribeToReportUpdates((report) => {
      received.push(report);
    });

    realtimeService.emitReportUpdate(payload);
    unsubscribe();
    realtimeService.emitReportUpdate(payload);

    expect(received.length).toBe(1);
    expect(received[0].status).toBe("confirmed");
  });

  it("non mescola creazioni e aggiornamenti tra i due canali", () => {
    const created: RealtimeReportPayload[] = [];
    const updated: RealtimeReportPayload[] = [];

    const unsubCreated = realtimeService.subscribeToReports((r) => created.push(r));
    const unsubUpdated = realtimeService.subscribeToReportUpdates((r) => updated.push(r));

    realtimeService.emitNewReport(payload);

    expect(created.length).toBe(1);
    expect(updated.length).toBe(0);

    unsubCreated();
    unsubUpdated();
  });
});
