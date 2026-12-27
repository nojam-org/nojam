import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import mongoose, { Types } from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { SavedPlace } from "../../src/models/SavedPlace.js";
import { SavedRoute } from "../../src/models/SavedRoute.js";
import { SavedPlaceService, SavedItemError, MAX_SAVED_ITEMS } from "../../src/services/savedPlaceService.js";

let mongo: MongoMemoryServer;
const service = new SavedPlaceService();
const owner = new Types.ObjectId().toString();
const other = new Types.ObjectId().toString();

const place = { kind: "place" as const, label: "Casa", location: { lat: 46.07, lon: 11.12 } };
const route = {
  kind: "route" as const,
  label: "Casa-ufficio",
  route: { origin: { lat: 46.07, lon: 11.12 }, destination: { lat: 46.06, lon: 11.15 } },
};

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

describe("SavedPlaceService.create", () => {
  it("salva un luogo e un percorso e li restituisce con il loro tipo", async () => {
    const savedPlace = await service.create(owner, place);
    const savedRoute = await service.create(owner, route);

    expect(savedPlace.kind).toBe("place");
    expect(savedPlace.location).toEqual(place.location);
    expect(savedRoute.kind).toBe("route");
    expect(savedRoute.route?.destination).toEqual(route.route.destination);
  });

  it("rifiuta un luogo senza posizione e un percorso senza destinazione", async () => {
    await expect(service.create(owner, { kind: "place", label: "X" } as never)).rejects.toBeInstanceOf(SavedItemError);
    await expect(
      service.create(owner, { kind: "route", label: "X", route: { origin: { lat: 1, lon: 1 } } } as never),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("rifiuta un'etichetta vuota", async () => {
    await expect(service.create(owner, { ...place, label: "   " })).rejects.toMatchObject({ status: 400 });
  });

  it("applica il limite complessivo tra luoghi e percorsi", async () => {
    for (let i = 0; i < MAX_SAVED_ITEMS / 2; i++) {
      await service.create(owner, { ...place, label: `Luogo ${i}` });
      await service.create(owner, { ...route, label: `Percorso ${i}` });
    }

    await expect(service.create(owner, place)).rejects.toThrow(/Limite di 20/);
    expect(await service.countForUser(owner)).toBe(MAX_SAVED_ITEMS);
  });

  it("consente di salvare di nuovo dopo aver eliminato un elemento", async () => {
    const items = [];
    for (let i = 0; i < MAX_SAVED_ITEMS; i++) {
      items.push(await service.create(owner, { ...place, label: `Luogo ${i}` }));
    }
    await service.delete(owner, items[0].id);

    const again = await service.create(owner, place);
    expect(again.kind).toBe("place");
  });

  it("il limite è per utente", async () => {
    for (let i = 0; i < MAX_SAVED_ITEMS; i++) {
      await service.create(owner, { ...place, label: `Luogo ${i}` });
    }

    const otherItem = await service.create(other, place);
    expect(otherItem.kind).toBe("place");
  });
});

describe("SavedPlaceService.list", () => {
  it("restituisce solo gli elementi dell'utente autenticato", async () => {
    await service.create(owner, place);
    await service.create(owner, route);
    await service.create(other, place);

    const items = await service.list(owner);

    expect(items).toHaveLength(2);
    expect(items.map((i) => i.kind).sort()).toEqual(["place", "route"]);
  });
});

describe("SavedPlaceService.update", () => {
  it("modifica l'etichetta di un elemento dell'utente", async () => {
    const created = await service.create(owner, place);

    const updated = await service.update(owner, created.id, { ...place, label: "Nuova casa" });

    expect(updated.label).toBe("Nuova casa");
    expect(updated.id).toBe(created.id);
  });

  it("non modifica un elemento di un altro utente", async () => {
    const created = await service.create(owner, place);

    await expect(service.update(other, created.id, { ...place, label: "Furto" })).rejects.toMatchObject({
      status: 400,
    });
    const stored = await SavedPlace.findById(created.id);
    expect(stored?.label).toBe("Casa");
  });

  it("rifiuta di cambiare il tipo di un elemento", async () => {
    const created = await service.create(owner, place);

    await expect(service.update(owner, created.id, route)).rejects.toThrow(/tipo/);
  });
});

describe("SavedPlaceService.delete", () => {
  it("elimina un elemento dell'utente", async () => {
    const created = await service.create(owner, route);

    await service.delete(owner, created.id);

    expect(await SavedRoute.findById(created.id)).toBeNull();
  });

  it("non elimina un elemento di un altro utente", async () => {
    const created = await service.create(owner, place);

    await expect(service.delete(other, created.id)).rejects.toMatchObject({ status: 400 });
    expect(await SavedPlace.findById(created.id)).not.toBeNull();
  });

  it("gestisce un identificativo non valido senza errori di database", async () => {
    await expect(service.delete(owner, "non-un-id")).rejects.toMatchObject({ status: 400 });
  });
});
