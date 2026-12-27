import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import request from "supertest";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { createApp } from "../../src/app.js";
import { User } from "../../src/models/User.js";
import { UserConsent } from "../../src/models/UserConsent.js";
import { signSessionToken } from "../../src/utils/jwt.js";
import type { Mailer } from "../../src/utils/mailer.js";

const mailer: Mailer = {
  sendVerificationEmail: vi.fn().mockResolvedValue(undefined),
  sendPasswordRecoveryEmail: vi.fn().mockResolvedValue(undefined),
};

async function sessionFor(email: string): Promise<string> {
  const user = await User.create({ firstName: "A", lastName: "B", email, verified: true });
  return `Bearer ${signSessionToken({ sub: user.id, role: "user" })}`;
}

beforeAll(async () => {
  const { generateKeyPairSync } = await import("node:crypto");
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  process.env.JWT_PRIVATE_KEY = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  process.env.JWT_PUBLIC_KEY = publicKey.export({ type: "spki", format: "pem" }).toString();

  await connectTestDb();
  await User.syncIndexes();
  await UserConsent.syncIndexes();
});

afterAll(async () => {
  await disconnectTestDb();
});

beforeEach(async () => {
  await User.deleteMany({});
  await UserConsent.deleteMany({});
});

describe("/me/consents senza autenticazione", () => {
  it("risponde 401 a lettura, modifica e storico", async () => {
    const app = createApp({ mailer });

    expect((await request(app).get("/me/consents")).status).toBe(401);
    expect((await request(app).put("/me/consents").send({ geolocation: true })).status).toBe(401);
    expect((await request(app).get("/me/consents/history")).status).toBe(401);
  });
});

describe("GET /me/consents", () => {
  it("risponde 200 con il ConsentSet corrente, cookie tecnici sempre attivi", async () => {
    const app = createApp({ mailer });
    const auth = await sessionFor("consensi@example.com");

    const res = await request(app).get("/me/consents").set("Authorization", auth);

    expect(res.status).toBe(200);
    expect(res.body.technicalCookies).toBe(true);
    expect(res.body.geolocation).toBe(false);
  });
});

describe("PUT /me/consents", () => {
  it("risponde 200 con i consensi aggiornati", async () => {
    const app = createApp({ mailer });
    const auth = await sessionFor("aggiorna@example.com");

    const res = await request(app)
      .put("/me/consents")
      .set("Authorization", auth)
      .send({ geolocation: true, anonymousAnalytics: true });

    expect(res.status).toBe(200);
    expect(res.body.geolocation).toBe(true);
    expect(res.body.anonymousAnalytics).toBe(true);
  });

  it("risponde 400 per combinazioni o valori non conformi", async () => {
    const app = createApp({ mailer });
    const auth = await sessionFor("invalido@example.com");

    const disableCookies = await request(app)
      .put("/me/consents")
      .set("Authorization", auth)
      .send({ technicalCookies: false });
    const badValue = await request(app)
      .put("/me/consents")
      .set("Authorization", auth)
      .send({ geolocation: "si" });

    expect(disableCookies.status).toBe(400);
    expect(badValue.status).toBe(400);
  });
});

describe("GET /me/consents/history", () => {
  it("risponde 200 con le variazioni registrate", async () => {
    const app = createApp({ mailer });
    const auth = await sessionFor("storico@example.com");
    await request(app).put("/me/consents").set("Authorization", auth).send({ routeTracking: true });

    const res = await request(app).get("/me/consents/history").set("Authorization", auth);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ consent: "routeTracking", granted: true });
    expect(typeof res.body[0].timestamp).toBe("string");
  });
});

describe("registrazione e accettazione dei documenti", () => {
  it("la registrazione salva l'accettazione di Termini e Privacy con la versione (AC-US004-01)", async () => {
    const app = createApp({ mailer });

    const res = await request(app).post("/auth/register").send({
      firstName: "Mario",
      lastName: "Rossi",
      email: "accetta@example.com",
      password: "Abcdefg1",
      birthDate: "1990-05-10",
      acceptedTerms: true,
    });

    expect(res.status).toBe(201);
    const user = await User.findOne({ email: "accetta@example.com" });
    const terms = await UserConsent.findOne({ userId: user!._id, tipoConsenso: "terms" }).lean();
    const privacy = await UserConsent.findOne({ userId: user!._id, tipoConsenso: "privacy" }).lean();
    expect(terms?.versione).toBeDefined();
    expect(privacy?.versione).toBeDefined();
  });
});
