import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  enqueueReport,
  getQueuedReports,
  flushReportQueue,
  initReportQueue,
} from "./reportQueue";
import { reportApi } from "./reportApi";
import { ApiError } from "./api";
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

  it("svuota la coda all'avvio dell'applicazione, senza attendere l'evento online", async () => {
    localStorage.clear();
    vi.spyOn(sessionModule, "loadSession").mockReturnValue({
      token: "mock-token",
      user: { id: "123", email: "mario@example.com", role: "user" },
    });
    (reportApi.create as any).mockResolvedValue({ id: "server-id" });

    await enqueueReport({ type: "accident", location: { lat: 46.0679, lon: 11.1211 } });

    await initReportQueue();

    expect(reportApi.create).toHaveBeenCalled();
    expect(await getQueuedReports()).toHaveLength(0);
  });

  it("scarta una segnalazione rifiutata in modo definitivo dal server", async () => {
    localStorage.clear();
    vi.spyOn(sessionModule, "loadSession").mockReturnValue({
      token: "mock-token",
      user: { id: "123", email: "mario@example.com", role: "user" },
    });
    // 400: coordinate fuori dalla provincia, errore permanente
    (reportApi.create as any).mockRejectedValue(new ApiError("Coordinate non valide", 400));

    await enqueueReport({ type: "accident", location: { lat: 1, lon: 1 } });

    const result = await flushReportQueue();

    expect(result.failed).toBe(1);
    // non resta in coda: ritentarla darebbe sempre lo stesso esito
    expect(await getQueuedReports()).toHaveLength(0);
  });

  it("mantiene in coda una segnalazione fallita per un errore temporaneo", async () => {
    localStorage.clear();
    vi.spyOn(sessionModule, "loadSession").mockReturnValue({
      token: "mock-token",
      user: { id: "123", email: "mario@example.com", role: "user" },
    });
    (reportApi.create as any).mockRejectedValue(new ApiError("Servizio non disponibile", 503));

    await enqueueReport({ type: "accident", location: { lat: 46.0679, lon: 11.1211 } });

    await flushReportQueue();

    expect(await getQueuedReports()).toHaveLength(1);
  });
});
