import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { ReportService, ReportError } from "../../src/services/reportService.js";
import { User } from "../../src/models/User.js";
import { Report } from "../../src/models/Report.js";
import { realtimeService, type RealtimeReportPayload } from "../../src/services/realtimeService.js";

describe("ReportService (US-009)", () => {
  let userId: string;

  beforeAll(async () => {
    await connectTestDb();
    await Report.syncIndexes();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Report.deleteMany({});
    const user = await User.create({
      firstName: "Mario",
      lastName: "Rossi",
      email: "mario.rossi@example.com",
      verified: true,
      role: "user",
      provider: "local",
    });
    userId = user._id.toString();
  });

  it("rifiuta la creazione se la categoria non è prevista (AC-US009-01)", async () => {
    await expect(
      ReportService.createReport(userId, {
        type: "invalid_category" as any,
        location: { lat: 46.0679, lon: 11.1211 },
      }),
    ).rejects.toThrow(ReportError);
  });

  it("rifiuta coordinate non valide o fuori dalla provincia di Trento", async () => {
    await expect(
      ReportService.createReport(userId, {
        type: "accident",
        location: { lat: 100, lon: 11.1211 },
      }),
    ).rejects.toThrow(ReportError);

    // Roma (fuori Trentino)
    await expect(
      ReportService.createReport(userId, {
        type: "accident",
        location: { lat: 41.9028, lon: 12.4964 },
      }),
    ).rejects.toThrow("provincia di Trento");
  });

  it("crea una segnalazione geolocalizzata valida ed emette l'evento realtime entro 3s (AC-US009-01, AC-US009-04)", async () => {
    let receivedEvent: RealtimeReportPayload | null = null;
    const unsubscribe = realtimeService.subscribeToReports((payload) => {
      receivedEvent = payload;
    });

    const report = await ReportService.createReport(userId, {
      type: "accident",
      location: { lat: 46.0679, lon: 11.1211 },
      comment: "Incidente sulla tangenziale",
    });

    unsubscribe();

    expect(report.id).toBeDefined();
    expect(report.type).toBe("accident");
    expect(report.location.lat).toBe(46.0679);
    expect(report.status).toBe("inValidation");
    expect(report.comment).toBe("Incidente sulla tangenziale");

    // Verifica emissione realtime (AC-US009-04)
    expect(receivedEvent).not.toBeNull();
    expect(receivedEvent?.id).toBe(report.id);
    expect(receivedEvent?.type).toBe("accident");
  });

  it("rileva duplicati spazio-temporali e valorizza existingReportId (UC-014)", async () => {
    // Prima segnalazione
    const first = await ReportService.createReport(userId, {
      type: "obstacle",
      location: { lat: 46.0679, lon: 11.1211 },
    });

    // Seconda segnalazione a pochi metri e pochi secondi di distanza
    const second = await ReportService.createReport(userId, {
      type: "obstacle",
      location: { lat: 46.068, lon: 11.1212 },
    });

    expect(second.existingReportId).toBe(first.id);
  });

  it("recupera il dettaglio di una segnalazione e la lista per utente", async () => {
    const created = await ReportService.createReport(userId, {
      type: "slowdown",
      location: { lat: 46.07, lon: 11.12 },
    });

    const fetched = await ReportService.getReport(created.id);
    expect(fetched.id).toBe(created.id);
    expect(fetched.type).toBe("slowdown");

    const myReports = await ReportService.listMyReports(userId);
    expect(myReports.length).toBe(1);
    expect(myReports[0].id).toBe(created.id);
  });

  it("una conferma non accorcia la scadenza della segnalazione (AC-US010-02)", async () => {
    const confirmer = await User.create({
      firstName: "Lucia",
      lastName: "Verdi",
      email: "lucia.verdi@example.com",
      verified: true,
      role: "user",
      provider: "local",
    });

    const created = await ReportService.createReport(userId, {
      type: "accident",
      location: { lat: 46.0679, lon: 11.1211 },
    });

    const before = await Report.findById(created.id).lean();
    const expiresBefore = before!.expiresAt!.getTime();

    await ReportService.confirmReport(confirmer._id.toString(), created.id);

    const after = await Report.findById(created.id).lean();
    expect(after!.expiresAt!.getTime()).toBeGreaterThan(expiresBefore);
  });

  it("impedisce di smentire la propria segnalazione (AC-US010-01)", async () => {
    const created = await ReportService.createReport(userId, {
      type: "obstacle",
      location: { lat: 46.0679, lon: 11.1211 },
    });

    await expect(ReportService.refuteReport(userId, created.id)).rejects.toThrow(ReportError);
  });
});
