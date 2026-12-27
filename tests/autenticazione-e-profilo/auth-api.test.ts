import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { generateKeyPairSync } from "node:crypto";
import { createApp } from "../../src/app.js";
import { User } from "../../src/models/User.js";
import type { Mailer } from "../../src/utils/mailer.js";

let mongo: MongoMemoryServer;

const validBody = {
  firstName: "Mario",
  lastName: "Rossi",
  email: "api@example.com",
  password: "Abcdefg1",
  birthDate: "1990-05-10",
  acceptedTerms: true,
};

function makeMailer() {
  const mailer: Mailer = {
    sendVerificationEmail: vi.fn().mockResolvedValue(undefined),
    sendPasswordRecoveryEmail: vi.fn().mockResolvedValue(undefined),
  };
  return mailer;
}

function tokenFromMailer(mailer: Mailer): string {
  const calls = (mailer.sendVerificationEmail as ReturnType<typeof vi.fn>).mock.calls;
  return calls[calls.length - 1][1];
}

beforeAll(async () => {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  process.env.JWT_PRIVATE_KEY = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  process.env.JWT_PUBLIC_KEY = publicKey.export({ type: "spki", format: "pem" }).toString();

  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await User.syncIndexes();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
});

describe("POST /auth/register", () => {
  it("risponde 201 con account non verificato", async () => {
    const app = createApp({ mailer: makeMailer() });

    const res = await request(app).post("/auth/register").send(validBody);

    expect(res.status).toBe(201);
    expect(res.body.verified).toBe(false);
    expect(res.body).not.toHaveProperty("passwordHash");
  });

  it("risponde 400 per dati non validi o termini non accettati", async () => {
    const app = createApp({ mailer: makeMailer() });

    const res = await request(app).post("/auth/register").send({ ...validBody, acceptedTerms: false });

    expect(res.status).toBe(400);
    expect(res.body.message).toBeDefined();
  });

  it("risponde 400 per email già registrata", async () => {
    const app = createApp({ mailer: makeMailer() });
    await request(app).post("/auth/register").send(validBody);

    const res = await request(app).post("/auth/register").send(validBody);

    expect(res.status).toBe(400);
  });
});

describe("POST /auth/verify-email", () => {
  it("risponde 204 con token valido e 400 con token non valido", async () => {
    const mailer = makeMailer();
    const app = createApp({ mailer });
    await request(app).post("/auth/register").send(validBody);

    const bad = await request(app).post("/auth/verify-email").send({ token: "inventato" });
    expect(bad.status).toBe(400);

    const ok = await request(app).post("/auth/verify-email").send({ token: tokenFromMailer(mailer) });
    expect(ok.status).toBe(204);
  });
});

describe("POST /auth/verify-email/resend", () => {
  it("risponde 202 per la richiesta accettata e 400 senza email", async () => {
    const mailer = makeMailer();
    const app = createApp({ mailer });
    await request(app).post("/auth/register").send(validBody);

    const accepted = await request(app).post("/auth/verify-email/resend").send({ email: validBody.email });
    expect(accepted.status).toBe(202);

    const bad = await request(app).post("/auth/verify-email/resend").send({});
    expect(bad.status).toBe(400);
  });
});

describe("POST /auth/login", () => {
  it("risponde 200 con token e utente per account verificato", async () => {
    const mailer = makeMailer();
    const app = createApp({ mailer });
    await request(app).post("/auth/register").send(validBody);
    await request(app).post("/auth/verify-email").send({ token: tokenFromMailer(mailer) });

    const res = await request(app)
      .post("/auth/login")
      .send({ email: validBody.email, password: validBody.password });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe("string");
    expect(res.body.user.email).toBe(validBody.email);
  });

  it("risponde 401 per account non verificato o credenziali errate", async () => {
    const app = createApp({ mailer: makeMailer() });
    await request(app).post("/auth/register").send(validBody);

    const notVerified = await request(app)
      .post("/auth/login")
      .send({ email: validBody.email, password: validBody.password });
    expect(notVerified.status).toBe(401);

    const wrongPassword = await request(app)
      .post("/auth/login")
      .send({ email: validBody.email, password: "Sbagliata1" });
    expect(wrongPassword.status).toBe(401);
  });

  it("risponde 400 per richiesta non conforme", async () => {
    const app = createApp({ mailer: makeMailer() });

    const res = await request(app).post("/auth/login").send({ email: "x@example.com" });

    expect(res.status).toBe(400);
  });
});

describe("POST /auth/federated/:provider", () => {
  it("risponde 401 quando il provider rifiuta l'autenticazione", async () => {
    const app = createApp({
      mailer: makeMailer(),
      googleVerifier: { exchangeCode: vi.fn().mockRejectedValue(new Error("invalid_grant")) },
    });

    const res = await request(app)
      .post("/auth/federated/google")
      .send({ authorizationCode: "bad", redirectUri: "http://localhost:3000/cb" });

    expect(res.status).toBe(401);
  });

  it("risponde 200 con sessione per un utente Google valido", async () => {
    const app = createApp({
      mailer: makeMailer(),
      googleVerifier: {
        exchangeCode: vi.fn().mockResolvedValue({
          sub: "g-1",
          email: "g@example.com",
          firstName: "Anna",
          lastName: "Bianchi",
        }),
      },
    });

    const res = await request(app)
      .post("/auth/federated/google")
      .send({ authorizationCode: "ok", redirectUri: "http://localhost:3000/cb" });

    expect(res.status).toBe(200);
    expect(res.body.isNewUser).toBe(true);
    expect(typeof res.body.token).toBe("string");
  });

  it("risponde 400 per un provider non supportato in Sprint 1", async () => {
    const app = createApp({ mailer: makeMailer() });

    const res = await request(app)
      .post("/auth/federated/spid")
      .send({ authorizationCode: "ok", redirectUri: "http://localhost:3000/cb" });

    expect(res.status).toBe(400);
  });
});
