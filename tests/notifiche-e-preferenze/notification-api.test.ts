import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import { generateKeyPairSync } from "node:crypto";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { createApp } from "../../src/app.js";
import { User } from "../../src/models/User.js";
import { Notification } from "../../src/models/Notification.js";
import { NotificationPreference } from "../../src/models/NotificationPreference.js";
import { signSessionToken } from "../../src/utils/jwt.js";

describe("Notification API endpoints (US-011)", () => {
  let app: ReturnType<typeof createApp>;
  let userToken: string;
  let userId: string;

  beforeAll(async () => {
    const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    process.env.JWT_PRIVATE_KEY = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
    process.env.JWT_PUBLIC_KEY = publicKey.export({ type: "spki", format: "pem" }).toString();

    await connectTestDb();
    await Notification.syncIndexes();
    await NotificationPreference.syncIndexes();
    app = createApp();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Notification.deleteMany({});
    await NotificationPreference.deleteMany({});

    const user = await User.create({
      firstName: "Carla",
      lastName: "Bruni",
      email: "carla@example.com",
      verified: true,
      role: "user",
    });
    userId = user._id.toString();
    userToken = signSessionToken({ sub: userId, role: "user" });
  });

  it("GET & PUT /me/notification-settings gestisce la configurazione (AC-US011-01)", async () => {
    const getRes = await request(app)
      .get("/me/notification-settings")
      .set("Authorization", `Bearer ${userToken}`);

    expect(getRes.status).toBe(200);
    expect(getRes.body.proximityRadiusMeters).toBe(5000);

    const putRes = await request(app)
      .put("/me/notification-settings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        channels: ["push", "email"],
        categories: ["roadworks", "weatherEmergencies"],
        proximityRadiusMeters: 3000,
        quietHours: [{ from: "23:00", to: "06:00" }],
      });

    expect(putRes.status).toBe(200);
    expect(putRes.body.proximityRadiusMeters).toBe(3000);
    expect(putRes.body.categories).toEqual(["roadworks", "weatherEmergencies"]);
    expect(putRes.body.quietHours).toEqual([{ from: "23:00", to: "06:00" }]);
  });

  it("PUT /me/notification-settings restituisce 400 per input non valido", async () => {
    const res = await request(app)
      .put("/me/notification-settings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        channels: ["invalid_channel"],
      });

    expect(res.status).toBe(400);
  });

  it("GET /me/notifications restituisce l'elenco delle notifiche in-app (AC-US011-04)", async () => {
    await Notification.create({
      userId,
      title: "Avviso Test",
      message: "Messaggio di prova",
      priority: "medium",
      category: "roadworks",
    });

    const res = await request(app)
      .get("/me/notifications")
      .set("Authorization", `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].message).toBe("Messaggio di prova");
  });
});
