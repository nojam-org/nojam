import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { User } from "../../src/models/User.js";

let mongo: MongoMemoryServer;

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

describe("User model", () => {
  it("crea un account standard non verificato con ruolo user", async () => {
    const user = await User.create({
      firstName: "Mario",
      lastName: "Rossi",
      email: "mario@example.com",
      birthDate: new Date("1990-01-01"),
    });

    expect(user.role).toBe("user");
    expect(user.verified).toBe(false);
    expect(user.provider).toBe("local");
  });

  it("normalizza l'email in minuscolo", async () => {
    const user = await User.create({
      firstName: "Mario",
      lastName: "Rossi",
      email: "  Mario@Example.COM ",
    });

    expect(user.email).toBe("mario@example.com");
  });

  it("rifiuta due account con la stessa email", async () => {
    await User.create({ firstName: "A", lastName: "B", email: "dup@example.com" });

    await expect(
      User.create({ firstName: "C", lastName: "D", email: "dup@example.com" }),
    ).rejects.toThrow();
  });

  it("non restituisce i campi sensibili di default", async () => {
    await User.create({
      firstName: "Mario",
      lastName: "Rossi",
      email: "sec@example.com",
      passwordHash: "hash",
      emailVerificationTokenHash: "tok",
    });

    const found = await User.findOne({ email: "sec@example.com" }).lean();
    expect(found).not.toHaveProperty("passwordHash");
    expect(found).not.toHaveProperty("emailVerificationTokenHash");
  });

  it("rifiuta un ruolo non previsto", async () => {
    await expect(
      User.create({
        firstName: "A",
        lastName: "B",
        email: "role@example.com",
        role: "superuser" as never,
      }),
    ).rejects.toThrow();
  });
});
