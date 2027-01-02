import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import {
  NotificationService,
  NotificationError,
  formatTimeInTimezone,
} from "../../src/services/notificationService.js";
import { User } from "../../src/models/User.js";
import { Notification } from "../../src/models/Notification.js";
import { NotificationPreference } from "../../src/models/NotificationPreference.js";

describe("NotificationService (US-011)", () => {
  let userId: string;

  beforeAll(async () => {
    await connectTestDb();
    await Notification.syncIndexes();
    await NotificationPreference.syncIndexes();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Notification.deleteMany({});
    await NotificationPreference.deleteMany({});

    const user = await User.create({
      firstName: "Paolo",
      lastName: "Bianchi",
      email: "paolo@example.com",
      verified: true,
      role: "user",
    });
    userId = user._id.toString();
  });

  it("recupera e aggiorna le preferenze di notifica (AC-US011-01)", async () => {
    const defaultSettings = await NotificationService.getSettings(userId);
    expect(defaultSettings.channels).toContain("push");

    const updated = await NotificationService.updateSettings(userId, {
      channels: ["push"],
      proximityRadiusMeters: 8000,
      quietHours: [{ from: "22:00", to: "07:00" }],
    });

    expect(updated.proximityRadiusMeters).toBe(8000);
    expect(updated.quietHours?.length).toBe(1);
    expect(updated.quietHours?.[0].from).toBe("22:00");
  });

  it("invia notifica in-app ma blocca i canali esterni durante le fasce di silenzio per notifiche ordinarie (AC-US011-01, AC-US011-03)", async () => {
    await NotificationService.updateSettings(userId, {
      channels: ["push"],
      quietHours: [{ from: "22:00", to: "07:00" }],
    });

    // Simuliamo le ore 23:30 (dentro quiet hours)
    const nightTime = new Date("2026-12-27T23:30:00");

    const notif = await NotificationService.sendNotification(userId, {
      title: "Rallentamento lieve",
      message: "Traffico regolare con lievi rallentamenti",
      priority: "medium",
      now: nightTime,
    });

    expect(notif.id).toBeDefined();
    // Nel centro notifiche in-app è sempre presente (AC-US011-04)
    expect(notif.channel).toBe("in_app");

    const list = await NotificationService.listNotifications(userId);
    expect(list.length).toBe(1);
  });

  it("ignora le fasce di silenzio per le notifiche ad alta priorità / emergenza (AC-US011-03)", async () => {
    await NotificationService.updateSettings(userId, {
      channels: ["push"],
      quietHours: [{ from: "22:00", to: "07:00" }],
    });

    // Ore 23:30 (dentro quiet hours)
    const nightTime = new Date("2026-12-27T23:30:00");

    const notif = await NotificationService.sendNotification(userId, {
      title: "Allerta Chiusura Ponte",
      message: "Chiusura totale ponte per emergenza",
      priority: "emergency",
      now: nightTime,
    });

    expect(notif.priority).toBe("emergency");
    // Viene recapitato tramite il canale push configurato nonostante la fascia di silenzio
    expect(notif.channel).toBe("push");
  });

  it("non recapita sui canali esterni le categorie disattivate dall'utente (AC-US011-01)", async () => {
    await NotificationService.updateSettings(userId, {
      channels: ["push"],
      categories: ["snowPlan", "reportOutcomes"], // "roadworks" disattivata
    });

    const notif = await NotificationService.sendNotification(userId, {
      title: "Cantiere in via Verdi",
      message: "Lavori stradali sul tuo percorso",
      priority: "medium",
      category: "roadworks",
    });

    // Resta consultabile nel centro notifiche in-app (AC-US011-04) ma non viene spinta fuori
    expect(notif.channel).toBe("in_app");
  });

  it("valuta le fasce di silenzio nel fuso orario di riferimento, non in quello del server", () => {
    // 21:30 UTC del 27 dicembre = 22:30 a Roma (CET, +1)
    expect(formatTimeInTimezone(new Date("2026-12-27T21:30:00Z"), "Europe/Rome")).toBe("22:30");
    // 21:30 UTC del 15 luglio = 23:30 a Roma (CEST, +2)
    expect(formatTimeInTimezone(new Date("2026-07-15T21:30:00Z"), "Europe/Rome")).toBe("23:30");
  });

  it("rifiuta un identificatore utente malformato con un errore di dominio (400)", async () => {
    await expect(
      NotificationService.sendNotification("non-un-object-id", {
        message: "Messaggio di prova",
      }),
    ).rejects.toThrow(NotificationError);
  });
});
