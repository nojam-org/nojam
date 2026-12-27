import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { Types } from "mongoose";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { UserConsent } from "../../src/models/UserConsent.js";

const userId = new Types.ObjectId();

beforeAll(async () => {
  await connectTestDb();
  await UserConsent.syncIndexes();
});

afterAll(async () => {
  await disconnectTestDb();
});

beforeEach(async () => {
  await UserConsent.deleteMany({});
});

describe("UserConsent model", () => {
  it("salva una variazione con tipo, valore e timestamp", async () => {
    const record = await UserConsent.create({ userId, tipoConsenso: "geolocation", valore: true });

    expect(record.valore).toBe(true);
    expect(record.timestamp).toBeInstanceOf(Date);
  });

  it("conserva la versione dei documenti per le accettazioni di Termini e Privacy", async () => {
    const record = await UserConsent.create({
      userId,
      tipoConsenso: "terms",
      valore: true,
      versione: "2026-01",
    });

    expect(record.versione).toBe("2026-01");
  });

  it("rifiuta un tipo di consenso non previsto", async () => {
    await expect(
      UserConsent.create({ userId, tipoConsenso: "marketing", valore: true } as never),
    ).rejects.toThrow();
  });
});
