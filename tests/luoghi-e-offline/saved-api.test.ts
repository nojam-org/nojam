import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { generateKeyPairSync } from "node:crypto";
import { createApp } from "../../src/app.js";
import { User } from "../../src/models/User.js";
import { SavedPlace } from "../../src/models/SavedPlace.js";
import { SavedRoute } from "../../src/models/SavedRoute.js";
import { signSessionToken } from "../../src/utils/jwt.js";
import { MAX_SAVED_ITEMS } from "../../src/services/savedPlaceService.js";

let mongo: MongoMemoryServer;

const place = { kind: "place", label: "Casa", location: { lat: 46.07, lon: 11.12 } };
const route = {
  kind: "route",
  label: "Casa-ufficio",
  route: { origin: { lat: 46.07, lon: 11.12 }, destination: { lat: 46.06, lon: 11.15 } },
};

async function sessionFor(email: string): Promise<string> {
  const user = await User.create({ firstName: "A", lastName: "B", email, verified: true });
  return `Bearer ${signSessionToken({ sub: user.id, role: "user" })}`;
}

const mailer = {
  sendVerificationEmail: vi.fn().mockResolvedValue(undefined),
  sendPasswordRecoveryEmail: vi.fn().mockResolvedValue(undefined),
};

beforeAll(async () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  process.env.JWT_PRIVATE_KEY = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  process.env.JWT_PUBLIC_KEY = publicKey.export({ type: "spki", format: "pem" }).toString();

  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await User.syncIndexes();
  await SavedPlace.syncIndexes();
  await SavedRoute.syncIndexes();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await SavedPlace.deleteMany({});
  await SavedRoute.deleteMany({});
});

describe("/me/saved-items senza autenticazione", () => {
  it("risponde 401 a tutte le operazioni", async () => {
    const app = createApp({ mailer });

    expect((await request(app).get("/me/saved-items")).status).toBe(401);
    expect((await request(app).post("/me/saved-items").send(place)).status).toBe(401);
    expect((await request(app).put("/me/saved-items/abc").send(place)).status).toBe(401);
    expect((await request(app).delete("/me/saved-items/abc")).status).toBe(401);
  });

  it("risponde 401 con un token non valido", async () => {
    const app = createApp({ mailer });

    const res = await request(app).get("/me/saved-items").set("Authorization", "Bearer falso");

    expect(res.status).toBe(401);
  });
});

describe("POST /me/saved-items", () => {
  it("risponde 201 con l'elemento creato, luogo o percorso", async () => {
    const app = createApp({ mailer });
    const auth = await sessionFor("crea@example.com");

    const savedPlace = await request(app).post("/me/saved-items").set("Authorization", auth).send(place);
    const savedRoute = await request(app).post("/me/saved-items").set("Authorization", auth).send(route);

    expect(savedPlace.status).toBe(201);
    expect(savedPlace.body.id).toBeDefined();
    expect(savedPlace.body.kind).toBe("place");
    expect(savedRoute.status).toBe(201);
    expect(savedRoute.body.kind).toBe("route");
  });

  it("risponde 400 per input non valido o limite raggiunto", async () => {
    const app = createApp({ mailer });
    const auth = await sessionFor("limite@example.com");

    const invalid = await request(app)
      .post("/me/saved-items")
      .set("Authorization", auth)
      .send({ kind: "place", label: "" });
    expect(invalid.status).toBe(400);

    for (let i = 0; i < MAX_SAVED_ITEMS; i++) {
      await request(app).post("/me/saved-items").set("Authorization", auth).send({ ...place, label: `L${i}` });
    }
    const overLimit = await request(app).post("/me/saved-items").set("Authorization", auth).send(place);
    expect(overLimit.status).toBe(400);
    expect(overLimit.body.message).toMatch(/Limite/);
  });
});

describe("GET /me/saved-items", () => {
  it("risponde 200 con i soli elementi dell'utente", async () => {
    const app = createApp({ mailer });
    const mine = await sessionFor("mio@example.com");
    const theirs = await sessionFor("altro@example.com");
    await request(app).post("/me/saved-items").set("Authorization", mine).send(place);
    await request(app).post("/me/saved-items").set("Authorization", theirs).send(route);

    const res = await request(app).get("/me/saved-items").set("Authorization", mine);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].kind).toBe("place");
  });
});

describe("PUT and DELETE /me/saved-items/:savedItemId", () => {
  it("modifica e poi elimina un elemento proprio con 200 e 204", async () => {
    const app = createApp({ mailer });
    const auth = await sessionFor("modifica@example.com");
    const created = await request(app).post("/me/saved-items").set("Authorization", auth).send(place);
    const id = created.body.id;

    const updated = await request(app)
      .put(`/me/saved-items/${id}`)
      .set("Authorization", auth)
      .send({ ...place, label: "Nuova" });
    expect(updated.status).toBe(200);
    expect(updated.body.label).toBe("Nuova");

    const deleted = await request(app).delete(`/me/saved-items/${id}`).set("Authorization", auth);
    expect(deleted.status).toBe(204);
  });

  it("risponde 400 quando si modifica o elimina un elemento di un altro utente", async () => {
    const app = createApp({ mailer });
    const owner = await sessionFor("proprietario@example.com");
    const intruder = await sessionFor("intruso@example.com");
    const created = await request(app).post("/me/saved-items").set("Authorization", owner).send(place);
    const id = created.body.id;

    const update = await request(app).put(`/me/saved-items/${id}`).set("Authorization", intruder).send(place);
    const del = await request(app).delete(`/me/saved-items/${id}`).set("Authorization", intruder);

    expect(update.status).toBe(400);
    expect(del.status).toBe(400);
  });
});
