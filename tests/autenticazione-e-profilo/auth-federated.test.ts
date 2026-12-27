import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { User } from "../../src/models/User.js";
import { AuthError } from "../../src/services/authService.js";
import { GoogleAuthService, type GoogleTokenVerifier } from "../../src/services/googleAuthService.js";

let mongo: MongoMemoryServer;
const redirectUri = "http://localhost:3000/auth/federated/google/callback";

function verifierReturning(profile: { sub: string; email: string; firstName: string; lastName: string }) {
  const verifier: GoogleTokenVerifier = {
    exchangeCode: vi.fn().mockResolvedValue(profile),
  };
  return verifier;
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

describe("GoogleAuthService.authenticate", () => {
  const profile = { sub: "google-123", email: "federated@example.com", firstName: "Anna", lastName: "Bianchi" };

  it("crea un nuovo account verificato al primo accesso con Google", async () => {
    const service = new GoogleAuthService(verifierReturning(profile));

    const result = await service.authenticate("google", "code", redirectUri);

    expect(result.isNew).toBe(true);
    const stored = await User.findOne({ email: profile.email });
    expect(stored?.provider).toBe("google");
    expect(stored?.providerUserId).toBe("google-123");
    expect(stored?.verified).toBe(true);
  });

  it("riconosce un account già associato a Google senza crearne un altro", async () => {
    const service = new GoogleAuthService(verifierReturning(profile));
    await service.authenticate("google", "code", redirectUri);

    const second = await service.authenticate("google", "code", redirectUri);

    expect(second.isNew).toBe(false);
    expect(await User.countDocuments({ email: profile.email })).toBe(1);
  });

  it("associa l'identità Google a un account locale esistente con la stessa email", async () => {
    await User.create({
      firstName: "Anna",
      lastName: "Bianchi",
      email: profile.email,
      provider: "local",
      verified: false,
    });
    const service = new GoogleAuthService(verifierReturning(profile));

    const result = await service.authenticate("google", "code", redirectUri);

    expect(result.isNew).toBe(false);
    const stored = await User.findOne({ email: profile.email });
    expect(stored?.provider).toBe("google");
    expect(stored?.providerUserId).toBe("google-123");
  });

  it("rifiuta un provider diverso da Google in Sprint 1", async () => {
    const service = new GoogleAuthService(verifierReturning(profile));

    await expect(service.authenticate("spid", "code", redirectUri)).rejects.toMatchObject({
      status: 400,
    });
  });

  it("restituisce 401 se il provider rifiuta l'autenticazione o il token non è valido", async () => {
    const verifier: GoogleTokenVerifier = {
      exchangeCode: vi.fn().mockRejectedValue(new Error("invalid_grant")),
    };
    const service = new GoogleAuthService(verifier);

    await expect(service.authenticate("google", "bad", redirectUri)).rejects.toBeInstanceOf(AuthError);
    await expect(service.authenticate("google", "bad", redirectUri)).rejects.toMatchObject({
      status: 401,
    });
    expect(await User.countDocuments()).toBe(0);
  });

  it("rifiuta una richiesta senza codice di autorizzazione", async () => {
    const service = new GoogleAuthService(verifierReturning(profile));

    await expect(service.authenticate("google", "", redirectUri)).rejects.toMatchObject({ status: 400 });
  });
});
