import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import { generateKeyPairSync } from "node:crypto";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { createApp } from "../../src/app.js";
import { User } from "../../src/models/User.js";
import { Report } from "../../src/models/Report.js";
import { signSessionToken } from "../../src/utils/jwt.js";

describe("Report API endpoints (US-009)", () => {
  let app: ReturnType<typeof createApp>;
  let userToken: string;
  let userId: string;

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
    const user = await User.create({
      firstName: "Luigi",
      lastName: "Verdi",
      email: "luigi.verdi@example.com",
      verified: true,
      role: "user",
      provider: "local",
    });
    userId = user._id.toString();
    userToken = signSessionToken({ sub: userId, role: "user" });
  });

  it("POST /reports rifiuta richieste anonime con 401 (AC-US002-02, AC-US009-01)", async () => {
    const res = await request(app)
      .post("/reports")
      .send({
        type: "accident",
        location: { lat: 46.0679, lon: 11.1211 },
      });

    expect(res.status).toBe(401);
  });

  it("POST /reports crea una segnalazione con 201 per utente autenticato (AC-US009-01)", async () => {
    const res = await request(app)
      .post("/reports")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        type: "snowplow",
        location: { lat: 46.0679, lon: 11.1211 },
        comment: "Spazzaneve in azione su Via Belenzani",
      });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.type).toBe("snowplow");
    expect(res.body.status).toBe("inValidation");
    expect(res.body.comment).toBe("Spazzaneve in azione su Via Belenzani");
  });

  it("POST /reports risponde 400 per input non valido", async () => {
    const res = await request(app)
      .post("/reports")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        type: "invalidType",
        location: { lat: 46.0679, lon: 11.1211 },
      });

    expect(res.status).toBe(400);
  });

  it("GET /reports/:reportId restituisce il dettaglio della segnalazione", async () => {
    const createRes = await request(app)
      .post("/reports")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        type: "adverseWeather",
        location: { lat: 46.0679, lon: 11.1211 },
      });

    const reportId = createRes.body.id;

    const res = await request(app).get(`/reports/${reportId}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(reportId);
    expect(res.body.type).toBe("adverseWeather");
  });

  it("GET /me/reports restituisce la cronologia delle segnalazioni dell'utente (AC-US010-04)", async () => {
    await request(app)
      .post("/reports")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        type: "obstacle",
        location: { lat: 46.0679, lon: 11.1211 },
      });

    const res = await request(app)
      .get("/me/reports")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].type).toBe("obstacle");
  });
});
