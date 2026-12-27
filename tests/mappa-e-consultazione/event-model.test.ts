import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { Event } from "../../src/models/Event.js";
import { SEED_EVENTS, seedEventsIfEmpty } from "../../src/utils/seedEvents.js";

beforeAll(async () => {
  await connectTestDb();
  await Event.syncIndexes();
});

afterAll(async () => {
  await disconnectTestDb();
});

beforeEach(async () => {
  await Event.deleteMany({});
});

describe("Event model", () => {
  it("rifiuta un livello non previsto in Sprint 1", async () => {
    await expect(
      Event.create({
        tipo: "parking",
        geometria: { type: "Point", coordinates: [11, 46] },
      }),
    ).rejects.toThrow();
  });

  it("rifiuta una geometria non GeoJSON valida", async () => {
    await expect(
      Event.create({ tipo: "traffic", geometria: { type: "Circle", coordinates: [11, 46] } } as never),
    ).rejects.toThrow();
  });
});

describe("seedEventsIfEmpty", () => {
  it("carica tutti i livelli di Sprint 1 una sola volta", async () => {
    const first = await seedEventsIfEmpty();
    const second = await seedEventsIfEmpty();

    expect(first).toBe(SEED_EVENTS.length);
    expect(second).toBe(0);
    const layers = new Set((await Event.find({}).lean()).map((e) => e.tipo));
    expect([...layers].sort()).toEqual(["alerts", "ordinances", "roadworks", "snowPlan", "traffic"]);
  });

  it("crea un indice geospaziale 2dsphere sulla geometria", async () => {
    await Event.syncIndexes();
    const indexes = await Event.collection.indexes();
    expect(indexes.some((i) => JSON.stringify(i.key).includes("2dsphere"))).toBe(true);
  });
});
