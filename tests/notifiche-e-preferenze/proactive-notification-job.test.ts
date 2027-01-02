import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { ProactiveNotificationJob } from "../../src/jobs/proactiveNotificationJob.js";
import { NotificationService } from "../../src/services/notificationService.js";
import { User } from "../../src/models/User.js";
import { SavedRoute } from "../../src/models/SavedRoute.js";
import { Event } from "../../src/models/Event.js";
import { Notification } from "../../src/models/Notification.js";

describe("ProactiveNotificationJob (US-011 AC-US011-02)", () => {
  let userId: string;

  beforeAll(async () => {
    await connectTestDb();
    await SavedRoute.syncIndexes();
    await Event.syncIndexes();
    await Notification.syncIndexes();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await SavedRoute.deleteMany({});
    await Event.deleteMany({});
    await Notification.deleteMany({});

    const user = await User.create({
      firstName: "Marta",
      lastName: "Gialli",
      email: "marta@example.com",
      verified: true,
      role: "user",
    });
    userId = user._id.toString();
  });

  it("invia una notifica preventiva su cantieri/chiusure lungo i percorsi salvati (AC-US011-02)", async () => {
    // Percorso salvato da Trento centro a Rovereto
    await SavedRoute.create({
      userId,
      label: "Casa-Lavoro",
      route: {
        origin: { lat: 46.0679, lon: 11.1211 },
        destination: { lat: 45.8909, lon: 11.0401 },
      },
      geometria: {
        type: "LineString",
        coordinates: [
          [11.1211, 46.0679],
          [11.0401, 45.8909],
        ],
      },
    });

    // Cantiere rilevato vicino all'origine del percorso
    await Event.create({
      tipo: "roadworks",
      geometria: {
        type: "Point",
        coordinates: [11.1215, 46.068],
      },
      proprieta: {
        titolo: "Lavori stradali su via principale",
      },
    });

    const count = await ProactiveNotificationJob.run();
    expect(count).toBe(1);

    const notifications = await NotificationService.listNotifications(userId);
    expect(notifications.length).toBe(1);
    expect(notifications[0].title).toContain("Avviso preventivo");
    expect(notifications[0].message).toContain("Casa-Lavoro");
  });

  it("invia gli avvisi preventivi con priorità ordinaria, così da rispettare le fasce di silenzio (AC-US011-01)", async () => {
    await SavedRoute.create({
      userId,
      label: "Casa-Lavoro",
      route: {
        origin: { lat: 46.0679, lon: 11.1211 },
        destination: { lat: 45.8909, lon: 11.0401 },
      },
      geometria: {
        type: "LineString",
        coordinates: [
          [11.1211, 46.0679],
          [11.0401, 45.8909],
        ],
      },
    });

    await Event.create({
      tipo: "roadworks",
      geometria: { type: "Point", coordinates: [11.1215, 46.068] },
      proprieta: { titolo: "Lavori stradali" },
    });

    await ProactiveNotificationJob.run();

    const notifications = await NotificationService.listNotifications(userId);
    expect(notifications[0].priority).toBe("medium");
  });

  it("rileva gli eventi vicini alla destinazione, non solo all'origine (AC-US011-02)", async () => {
    await SavedRoute.create({
      userId,
      label: "Casa-Lavoro",
      route: {
        origin: { lat: 46.0679, lon: 11.1211 },
        destination: { lat: 45.8909, lon: 11.0401 },
      },
      geometria: {
        type: "LineString",
        coordinates: [
          [11.1211, 46.0679],
          [11.0401, 45.8909],
        ],
      },
    });

    // Cantiere a pochi metri dalla destinazione, lontano dall'origine
    await Event.create({
      tipo: "roadworks",
      geometria: { type: "Point", coordinates: [11.0405, 45.8911] },
      proprieta: { titolo: "Chiusura a Rovereto" },
    });

    const count = await ProactiveNotificationJob.run();
    expect(count).toBe(1);
  });

  it("rispetta il raggio di prossimità configurato dall'utente (AC-US011-01)", async () => {
    await NotificationService.updateSettings(userId, { proximityRadiusMeters: 300 });

    await SavedRoute.create({
      userId,
      label: "Casa-Lavoro",
      route: {
        origin: { lat: 46.0679, lon: 11.1211 },
        destination: { lat: 45.8909, lon: 11.0401 },
      },
      geometria: {
        type: "LineString",
        coordinates: [
          [11.1211, 46.0679],
          [11.0401, 45.8909],
        ],
      },
    });

    // Evento a circa 800 m dall'origine: dentro il vecchio limite fisso di 1 km,
    // fuori dal raggio di 300 m scelto dall'utente
    await Event.create({
      tipo: "roadworks",
      geometria: { type: "Point", coordinates: [11.1211, 46.0751] },
      proprieta: { titolo: "Cantiere distante" },
    });

    const count = await ProactiveNotificationJob.run();
    expect(count).toBe(0);
  });

  it("non rigenera lo stesso avviso a ogni esecuzione", async () => {
    await SavedRoute.create({
      userId,
      label: "Casa-Lavoro",
      route: {
        origin: { lat: 46.0679, lon: 11.1211 },
        destination: { lat: 45.8909, lon: 11.0401 },
      },
      geometria: {
        type: "LineString",
        coordinates: [
          [11.1211, 46.0679],
          [11.0401, 45.8909],
        ],
      },
    });

    await Event.create({
      tipo: "roadworks",
      geometria: { type: "Point", coordinates: [11.1215, 46.068] },
      proprieta: { titolo: "Lavori stradali" },
    });

    await ProactiveNotificationJob.run();
    const secondRun = await ProactiveNotificationJob.run();

    expect(secondRun).toBe(0);
    const notifications = await NotificationService.listNotifications(userId);
    expect(notifications.length).toBe(1);
  });
});
