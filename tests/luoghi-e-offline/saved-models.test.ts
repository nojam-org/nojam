import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import mongoose, { Types } from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { SavedPlace } from "../../src/models/SavedPlace.js";
import { SavedRoute } from "../../src/models/SavedRoute.js";

let mongo: MongoMemoryServer;
const userId = new Types.ObjectId();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await SavedPlace.syncIndexes();
  await SavedRoute.syncIndexes();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await SavedPlace.deleteMany({});
  await SavedRoute.deleteMany({});
});

describe("SavedPlace model", () => {
  it("salva un luogo con etichetta e posizione per il proprietario", async () => {
    const place = await SavedPlace.create({
      userId,
      label: "Casa",
      location: { lat: 46.07, lon: 11.12 },
    });

    expect(place.label).toBe("Casa");
    expect(place.userId.toString()).toBe(userId.toString());
    expect(place.location.lat).toBe(46.07);
  });

  it("rifiuta coordinate fuori dal range valido", async () => {
    await expect(
      SavedPlace.create({ userId, label: "Errato", location: { lat: 120, lon: 11 } }),
    ).rejects.toThrow();
  });

  it("rifiuta un luogo senza etichetta", async () => {
    await expect(
      SavedPlace.create({ userId, location: { lat: 46, lon: 11 } } as never),
    ).rejects.toThrow();
  });
});

describe("SavedRoute model", () => {
  it("salva un percorso con origine, destinazione e partenza facoltativa", async () => {
    const route = await SavedRoute.create({
      userId,
      label: "Casa-ufficio",
      route: {
        origin: { lat: 46.07, lon: 11.12 },
        destination: { lat: 46.06, lon: 11.15 },
        departureAt: new Date("2027-01-10T08:00:00Z"),
      },
    });

    expect(route.route.origin.lat).toBe(46.07);
    expect(route.route.departureAt?.toISOString()).toBe("2027-01-10T08:00:00.000Z");
  });

  it("rifiuta un percorso senza destinazione", async () => {
    await expect(
      SavedRoute.create({
        userId,
        label: "Incompleto",
        route: { origin: { lat: 46, lon: 11 } },
      } as never),
    ).rejects.toThrow();
  });
});
