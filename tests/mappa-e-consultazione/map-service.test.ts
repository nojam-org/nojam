import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { Event } from "../../src/models/Event.js";
import { seedEventsIfEmpty } from "../../src/utils/seedEvents.js";
import {
  MapService,
  MapError,
  parseLayers,
  parseBbox,
} from "../../src/services/mapService.js";

const service = new MapService();
const trento = { minLon: 11.0, minLat: 46.0, maxLon: 11.2, maxLat: 46.1 };
const farAway = { minLon: 20, minLat: 50, maxLon: 21, maxLat: 51 };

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

describe("parseLayers", () => {
  it("accetta un elenco di livelli validi separati da virgola", () => {
    expect(parseLayers("traffic,roadworks")).toEqual(["traffic", "roadworks"]);
  });

  it("rifiuta un livello sconosciuto o l'assenza del parametro", () => {
    expect(() => parseLayers("traffic,inventato")).toThrow(MapError);
    expect(() => parseLayers(undefined)).toThrow(/obbligatorio/);
  });
});

describe("parseBbox", () => {
  it("accetta il formato minLon,minLat,maxLon,maxLat", () => {
    expect(parseBbox("11.0,46.0,11.2,46.1")).toEqual(trento);
  });

  it("rifiuta un formato errato o minimi maggiori dei massimi", () => {
    expect(() => parseBbox("11,46,11")).toThrow(MapError);
    expect(() => parseBbox("11,46,abc,46.1")).toThrow(MapError);
    expect(() => parseBbox("11.2,46,11.0,46.1")).toThrow(/minimi maggiori/);
  });

  it("rifiuta un'area fuori dalla provincia di Trento", () => {
    expect(() => parseBbox("2.0,46.0,2.5,46.1")).toThrow(/fuori dalla provincia di Trento/);
    expect(() => parseBbox("11.0,46.0,12.5,46.1")).toThrow(/fuori dalla provincia di Trento/);
  });

  it("accetta un'area interna alla provincia", () => {
    expect(() => parseBbox("10.5,46.0,11.5,46.5")).not.toThrow();
  });
});

describe("MapService.getFeatures", () => {
  it("restituisce solo i livelli richiesti nell'area visualizzata", async () => {
    const collection = await service.getFeatures(["roadworks"], trento);

    expect(collection.type).toBe("FeatureCollection");
    expect(collection.features.length).toBeGreaterThan(0);
    expect(collection.features.every((f) => f.properties.layer === "roadworks")).toBe(true);
  });

  it("include tutti i livelli di Sprint 1 quando sono richiesti insieme", async () => {
    const collection = await service.getFeatures(
      ["traffic", "roadworks", "ordinances", "snowPlan", "alerts"],
      trento,
    );

    const layers = new Set(collection.features.map((f) => f.properties.layer));
    expect([...layers].sort()).toEqual(["alerts", "ordinances", "roadworks", "snowPlan", "traffic"]);
  });

  it("non restituisce elementi fuori dall'area visualizzata", async () => {
    const collection = await service.getFeatures(["traffic", "roadworks", "ordinances", "snowPlan", "alerts"], farAway);

    expect(collection.features).toHaveLength(0);
  });

  it("converte ogni evento in una Feature GeoJSON con id, geometry e properties", async () => {
    const collection = await service.getFeatures(["roadworks"], trento);
    const feature = collection.features[0];

    expect(feature.type).toBe("Feature");
    expect(typeof feature.id).toBe("string");
    expect(feature.geometry.type).toBe("Point");
    expect(feature.properties).toHaveProperty("titolo");
  });
});

describe("MapService.getFeature", () => {
  it("restituisce il dettaglio di un elemento esistente", async () => {
    const [any] = await service.getFeatures(["roadworks"], trento).then((c) => c.features);

    const detail = await service.getFeature(any.id);

    expect(detail.id).toBe(any.id);
    expect(detail.properties.impatto).toBeDefined();
  });

  it("rifiuta un identificativo non valido o inesistente", async () => {
    await expect(service.getFeature("non-un-id")).rejects.toMatchObject({ status: 400 });
    await expect(service.getFeature("64b64b64b64b64b64b64b64")).rejects.toMatchObject({ status: 400 });
  });
});
