import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { generateKeyPairSync } from "node:crypto";
import { createApp } from "../../src/app.js";
import { User } from "../../src/models/User.js";
import type { Mailer } from "../../src/utils/mailer.js";

let mongo: MongoMemoryServer;

const account = {
  firstName: "Mario",
  lastName: "Rossi",
  email: "reset@example.com",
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

function resetTokenFromMailer(mailer: Mailer): string {
  const calls = (mailer.sendPasswordRecoveryEmail as ReturnType<typeof vi.fn>).mock.calls;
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

describe("POST /auth/password-recovery", () => {
  it("risponde 202 e invia l'email per un account esistente", async () => {
    const mailer = makeMailer();
    const app = createApp({ mailer });
    await request(app).post("/auth/register").send(account);

    const res = await request(app).post("/auth/password-recovery").send({ email: account.email });

    expect(res.status).toBe(202);
    expect(mailer.sendPasswordRecoveryEmail).toHaveBeenCalledTimes(1);
  });

  it("risponde 202 anche per un'email inesistente, senza inviare nulla", async () => {
    const mailer = makeMailer();
    const app = createApp({ mailer });

    const res = await request(app).post("/auth/password-recovery").send({ email: "nessuno@example.com" });

    expect(res.status).toBe(202);
    expect(mailer.sendPasswordRecoveryEmail).not.toHaveBeenCalled();
  });

  it("risponde 400 senza email", async () => {
    const app = createApp({ mailer: makeMailer() });

    const res = await request(app).post("/auth/password-recovery").send({});

    expect(res.status).toBe(400);
  });
});

describe("POST /auth/password-reset", () => {
  it("con token valido aggiorna la password e risponde 204", async () => {
    const mailer = makeMailer();
    const app = createApp({ mailer });
    await request(app).post("/auth/register").send(account);
    await request(app).post("/auth/password-recovery").send({ email: account.email });
    const token = resetTokenFromMailer(mailer);

    const res = await request(app)
      .post("/auth/password-reset")
      .send({ token, password: "Nuova12345" });

    expect(res.status).toBe(204);
  });

  it("il token di reset è monouso", async () => {
    const mailer = makeMailer();
    const app = createApp({ mailer });
    await request(app).post("/auth/register").send(account);
    await request(app).post("/auth/password-recovery").send({ email: account.email });
    const token = resetTokenFromMailer(mailer);

    await request(app).post("/auth/password-reset").send({ token, password: "Nuova12345" });
    const reused = await request(app).post("/auth/password-reset").send({ token, password: "Altra12345" });

    expect(reused.status).toBe(400);
  });

  it("rifiuta un token sconosciuto o una password non valida", async () => {
    const app = createApp({ mailer: makeMailer() });

    const unknown = await request(app)
      .post("/auth/password-reset")
      .send({ token: "inventato", password: "Nuova12345" });
    expect(unknown.status).toBe(400);

    const weak = await request(app)
      .post("/auth/password-reset")
      .send({ token: "inventato", password: "debole" });
    expect(weak.status).toBe(400);
  });
});
