import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { User } from "../../src/models/User.js";
import { AuthService, AuthError } from "../../src/services/authService.js";
import type { Mailer } from "../../src/utils/mailer.js";

let mongo: MongoMemoryServer;

const validInput = {
  firstName: "Mario",
  lastName: "Rossi",
  email: "verify@example.com",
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

describe("AuthService.verifyEmail", () => {
  it("con token valido marca l'account come verificato e rimuove il token", async () => {
    const mailer = makeMailer();
    const service = new AuthService(mailer);
    await service.register(validInput);

    await service.verifyEmail(tokenFromMailer(mailer));

    const stored = await User.findOne({ email: validInput.email }).select(
      "+emailVerificationTokenHash +emailVerificationExpiresAt",
    );
    expect(stored?.verified).toBe(true);
    expect(stored?.emailVerificationTokenHash).toBeUndefined();
  });

  it("rifiuta un token sconosciuto", async () => {
    const service = new AuthService(makeMailer());
    await service.register(validInput);

    await expect(service.verifyEmail("token-inventato")).rejects.toBeInstanceOf(AuthError);
  });

  it("rifiuta un token scaduto", async () => {
    const mailer = makeMailer();
    const service = new AuthService(mailer);
    await service.register(validInput);
    const token = tokenFromMailer(mailer);

    await User.updateOne(
      { email: validInput.email },
      { emailVerificationExpiresAt: new Date(Date.now() - 1000) },
    );

    await expect(service.verifyEmail(token)).rejects.toMatchObject({ status: 400 });
    const stored = await User.findOne({ email: validInput.email });
    expect(stored?.verified).toBe(false);
  });

  it("rifiuta una richiesta senza token", async () => {
    const service = new AuthService(makeMailer());

    await expect(service.verifyEmail("")).rejects.toMatchObject({ status: 400 });
  });
});

describe("AuthService.resendVerificationEmail", () => {
  it("per un account non verificato invia una nuova email con un nuovo token", async () => {
    const mailer = makeMailer();
    const service = new AuthService(mailer);
    await service.register(validInput);
    const firstToken = tokenFromMailer(mailer);

    await service.resendVerificationEmail(validInput.email);

    expect(mailer.sendVerificationEmail).toHaveBeenCalledTimes(2);
    const secondToken = tokenFromMailer(mailer);
    expect(secondToken).not.toBe(firstToken);
    await expect(service.verifyEmail(firstToken)).rejects.toBeInstanceOf(AuthError);
    await service.verifyEmail(secondToken);
  });

  it("non invia nulla per un account già verificato o inesistente", async () => {
    const mailer = makeMailer();
    const service = new AuthService(mailer);
    await service.register(validInput);
    await service.verifyEmail(tokenFromMailer(mailer));

    await service.resendVerificationEmail(validInput.email);
    await service.resendVerificationEmail("nessuno@example.com");

    expect(mailer.sendVerificationEmail).toHaveBeenCalledTimes(1);
  });
});
