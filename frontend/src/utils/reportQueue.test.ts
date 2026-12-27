import { describe, it, expect, vi, beforeEach } from "vitest";
import { enqueueReport, getQueuedReports, flushReportQueue } from "./reportQueue";
import { reportApi } from "./reportApi";
import * as sessionModule from "./session";

vi.mock("./reportApi", () => ({
  reportApi: {
    create: vi.fn(),
  },
}));

describe("reportQueue (US-009 AC-US009-03)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("accoda una segnalazione in locale quando offline", async () => {
    const reportInput = {
      type: "accident" as const,
      location: { lat: 46.0679, lon: 11.1211 },
      comment: "Segnalazione offline",
    };

    const id = await enqueueReport(reportInput);
    expect(id).toBeDefined();

    const queued = await getQueuedReports();
    expect(queued.some((q) => q.input.comment === "Segnalazione offline")).toBe(true);
  });

  it("trasmette le segnalazioni accodate non appena è disponibile una sessione", async () => {
    vi.spyOn(sessionModule, "loadSession").mockReturnValue({
      token: "mock-token",
      user: {
        id: "123",
        email: "mario@example.com",
        role: "user",
      },
    });

    (reportApi.create as any).mockResolvedValue({ id: "server-id" });

    const result = await flushReportQueue();
    expect(result.sent).toBeGreaterThanOrEqual(1);
    expect(reportApi.create).toHaveBeenCalled();
  });
});
