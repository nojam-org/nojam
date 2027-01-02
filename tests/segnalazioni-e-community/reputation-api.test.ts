import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import { generateKeyPairSync } from "node:crypto";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { createApp } from "../../src/app.js";
import { User } from "../../src/models/User.js";
import { Report } from "../../src/models/Report.js";
import { signSessionToken } from "../../src/utils/jwt.js";

describe("Reputation and Confirmation API (US-010)", () => {
  let app: ReturnType<typeof createApp>;
  let authorToken: string;
  let authorId: string;
  let otherToken: string;
  let otherUserId: string;

  beforeAll(async () => {
    const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    process.env.JWT_PRIVATE_KEY = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
    process.env.JWT_PUBLIC_KEY = publicKey.export({ type: "spki", format: "pem" }).toString();

    await connectTestDb();
    await Report.syncIndexes();
    app = createApp();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Report.deleteMany({});

    const author = await User.create({
      firstName: "Autore",
      lastName: "Segnalazione",
      email: "author@example.com",
      verified: true,
      role: "user",
      reputationScore: 100,
    });
    authorId = author._id.toString();
    authorToken = signSessionToken({ sub: authorId, role: "user" });

    const otherUser = await User.create({
      firstName: "Altro",
      lastName: "Utente",
      email: "other@example.com",
      verified: true,
      role: "user",
      reputationScore: 100,
    });
    otherUserId = otherUser._id.toString();
    otherToken = signSessionToken({ sub: otherUserId, role: "user" });
  });

  it("GET /me/reputation restituisce punteggio, livello e badge (AC-US010-03)", async () => {
    const res = await request(app)
      .get("/me/reputation")
      .set("Authorization", `Bearer ${authorToken}`);

    expect(res.status).toBe(200);
    expect(res.body.score).toBe(100);
    expect(res.body.level).toBeDefined();
    expect(Array.isArray(res.body.badges)).toBe(true);
  });

  it("POST /reports/:id/confirmations permette a un altro utente di confermare una segnalazione (AC-US010-01, AC-US010-02)", async () => {
    const report = await Report.create({
      userId: authorId,
      type: "accident",
      location: { lat: 46.0679, lon: 11.1211 },
      geometry: { type: "Point", coordinates: [11.1211, 46.0679] },
      status: "inValidation",
      reliabilityIndex: 0.5,
    });

    const res = await request(app)
      .post(`/reports/${report._id}/confirmations`)
      .set("Authorization", `Bearer ${otherToken}`)
      .send({});

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(report._id.toString());
    expect(res.body.reliabilityIndex).toBeGreaterThan(0.5);
  });

  it("POST /reports/:id/confirmations rifiuta la conferma della propria segnalazione", async () => {
    const report = await Report.create({
      userId: authorId,
      type: "accident",
      location: { lat: 46.0679, lon: 11.1211 },
      geometry: { type: "Point", coordinates: [11.1211, 46.0679] },
    });

    const res = await request(app)
      .post(`/reports/${report._id}/confirmations`)
      .set("Authorization", `Bearer ${authorToken}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.message).toContain("stessa");
  });
});
