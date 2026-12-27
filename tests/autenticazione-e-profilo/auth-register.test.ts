import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { User } from "../../src/models/User.js";
import { AuthService, AuthError, hashToken } from "../../src/services/authService.js";
import type { Mailer } from "../../src/utils/mailer.js";

let mongo: MongoMemoryServer;

const validInput = {
  firstName: "Mario",
  lastName: "Rossi",
  email: "Mario.Rossi@Example.com",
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

describe("AuthService.register", () => {
  it("rifiuta i campi obbligatori mancanti", async () => {
    const service = new AuthService(makeMailer());

    await expect(service.register({ ...validInput, email: "" })).rejects.toBeInstanceOf(AuthError);
    await expect(service.register({ ...validInput, birthDate: "" })).rejects.toMatchObject({ status: 400 });
  });

  it("rifiuta una password non valida", async () => {
    const service = new AuthService(makeMailer());

    await expect(service.register({ ...validInput, password: "debole" })).rejects.toMatchObject({
      status: 400,
    });
  });

  it("rifiuta la registrazione senza accettazione di Termini e Privacy", async () => {
    const service = new AuthService(makeMailer());

    await expect(service.register({ ...validInput, acceptedTerms: false })).rejects.toMatchObject({
      status: 400,
    });
    expect(await User.countDocuments()).toBe(0);
  });

  it("rifiuta un'email già registrata, senza distinzione di maiuscole", async () => {
    const service = new AuthService(makeMailer());
    await service.register(validInput);

    await expect(
      service.register({ ...validInput, email: "mario.rossi@example.com" }),
    ).rejects.toThrow("Email già registrata");
  });

  it("crea un account non verificato con password hashata e invia l'email di verifica", async () => {
    const mailer = makeMailer();
    const service = new AuthService(mailer);

    const result = await service.register(validInput);

    expect(result.verified).toBe(false);
    expect(result.email).toBe("mario.rossi@example.com");

    const stored = await User.findOne({ email: "mario.rossi@example.com" }).select(
      "+passwordHash +emailVerificationTokenHash +emailVerificationExpiresAt",
    );
    expect(stored?.verified).toBe(false);
    expect(stored?.passwordHash).toBeDefined();
    expect(stored?.passwordHash).not.toBe("Abcdefg1");

    expect(mailer.sendVerificationEmail).toHaveBeenCalledTimes(1);
    const [sentTo, sentToken] = (mailer.sendVerificationEmail as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(sentTo).toBe("mario.rossi@example.com");

    expect(stored?.emailVerificationTokenHash).toBe(hashToken(sentToken));
    expect(stored?.emailVerificationTokenHash).not.toBe(sentToken);
  });

  it("imposta la scadenza del link di verifica a 24 ore", async () => {
    const service = new AuthService(makeMailer());
    const before = Date.now();

    await service.register(validInput);

    const stored = await User.findOne({ email: "mario.rossi@example.com" }).select(
      "+emailVerificationExpiresAt",
    );
    const expiresIn = stored!.emailVerificationExpiresAt!.getTime() - before;
    expect(expiresIn).toBeGreaterThan(23.9 * 60 * 60 * 1000);
    expect(expiresIn).toBeLessThanOrEqual(24 * 60 * 60 * 1000 + 5000);
  });
});
