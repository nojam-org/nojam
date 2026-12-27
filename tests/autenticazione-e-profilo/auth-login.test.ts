import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { generateKeyPairSync } from "node:crypto";
import { User } from "../../src/models/User.js";
import { AuthService, AuthError } from "../../src/services/authService.js";
import { verifySessionToken } from "../../src/utils/jwt.js";
import type { Mailer } from "../../src/utils/mailer.js";

let mongo: MongoMemoryServer;

const validInput = {
  firstName: "Mario",
  lastName: "Rossi",
  email: "login@example.com",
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
  process.env.JWT_EXPIRES_IN = "7d";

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

describe("AuthService.login", () => {
  it("con credenziali valide e account verificato restituisce un token RS256 con il ruolo", async () => {
    const mailer = makeMailer();
    const service = new AuthService(mailer);
    await service.register(validInput);
    await service.verifyEmail(tokenFromMailer(mailer));

    const result = await service.login(validInput.email, validInput.password);

    expect(result.user.email).toBe(validInput.email);
    expect(result.user.role).toBe("user");
    const payload = verifySessionToken(result.token);
    expect(payload.sub).toBe(result.user.id);
    expect(payload.role).toBe("user");
  });

  it("blocca l'accesso a un account non verificato", async () => {
    const service = new AuthService(makeMailer());
    await service.register(validInput);

    await expect(service.login(validInput.email, validInput.password)).rejects.toMatchObject({
      status: 401,
      message: "Account non verificato",
    });
  });

  it("rifiuta una password errata senza rivelare quale campo è sbagliato", async () => {
    const mailer = makeMailer();
    const service = new AuthService(mailer);
    await service.register(validInput);
    await service.verifyEmail(tokenFromMailer(mailer));

    await expect(service.login(validInput.email, "Sbagliata1")).rejects.toMatchObject({
      status: 401,
      message: "Credenziali non valide",
    });
  });

  it("rifiuta un'email inesistente con lo stesso messaggio di credenziali errate", async () => {
    const service = new AuthService(makeMailer());

    await expect(service.login("nessuno@example.com", "Abcdefg1")).rejects.toMatchObject({
      status: 401,
      message: "Credenziali non valide",
    });
  });

  it("rifiuta richieste senza email o password", async () => {
    const service = new AuthService(makeMailer());

    await expect(service.login("", "Abcdefg1")).rejects.toBeInstanceOf(AuthError);
    await expect(service.login(validInput.email, "")).rejects.toMatchObject({ status: 400 });
  });
});
