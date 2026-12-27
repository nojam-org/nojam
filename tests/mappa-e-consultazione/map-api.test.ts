import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { createApp } from "../../src/app.js";
import { Event } from "../../src/models/Event.js";
import { seedEventsIfEmpty } from "../../src/utils/seedEvents.js";

const app = createApp();
const bbox = "11.0,46.0,11.2,46.1";
const allLayers = "traffic,roadworks,ordinances,snowPlan,alerts";

beforeAll(async () => {
  await connectTestDb();
  await Event.syncIndexes();
});

afterAll(async () => {
  await disconnectTestDb();
});

beforeEach(async () => {
  await Event.deleteMany({});
  await seedEventsIfEmpty();
});

describe("GET /map/features", () => {
  it("risponde 200 senza autenticazione con una FeatureCollection GeoJSON", async () => {
    const res = await request(app).get("/map/features").query({ layers: allLayers, bbox });

    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/geo\+json|json/);
    expect(res.body.type).toBe("FeatureCollection");
    expect(res.body.features.length).toBeGreaterThan(0);
  });

  it("filtra per livello", async () => {
    const res = await request(app).get("/map/features").query({ layers: "roadworks", bbox });

    expect(res.status).toBe(200);
    expect(res.body.features.every((f: { properties: { layer: string } }) => f.properties.layer === "roadworks")).toBe(true);
  });

  it("risponde 400 per livelli non validi o assenti", async () => {
    const unknown = await request(app).get("/map/features").query({ layers: "parking", bbox });
    const missing = await request(app).get("/map/features").query({ bbox });

    expect(unknown.status).toBe(400);
    expect(missing.status).toBe(400);
  });

  it("risponde 400 per bbox non conforme o fuori dalla provincia di Trento", async () => {
    const malformed = await request(app).get("/map/features").query({ layers: allLayers, bbox: "11,46" });
    const outside = await request(app)
      .get("/map/features")
      .query({ layers: allLayers, bbox: "2.0,46.0,2.5,46.1" });

    expect(malformed.status).toBe(400);
    expect(outside.status).toBe(400);
  });
});

describe("GET /map/features/:featureId", () => {
  it("risponde 200 con il dettaglio di un elemento", async () => {
    const list = await request(app).get("/map/features").query({ layers: "roadworks", bbox });
    const id = list.body.features[0].id;

    const res = await request(app).get(`/map/features/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.type).toBe("Feature");
    expect(res.body.id).toBe(id);
  });

  it("risponde 400 per un identificativo non valido", async () => {
    const res = await request(app).get("/map/features/non-un-id");

    expect(res.status).toBe(400);
  });
});
