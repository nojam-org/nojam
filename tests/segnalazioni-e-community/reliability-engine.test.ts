import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { ReliabilityEngine } from "../../src/services/reliabilityEngine.js";
import { User } from "../../src/models/User.js";
import { Report } from "../../src/models/Report.js";
import { Event } from "../../src/models/Event.js";

describe("ReliabilityEngine (US-010 AC-US010-01)", () => {
  let userId: string;

  beforeAll(async () => {
    await connectTestDb();
    await Report.syncIndexes();
    await Event.syncIndexes();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Report.deleteMany({});
    await Event.deleteMany({});

    const user = await User.create({
      firstName: "Test",
      lastName: "User",
      email: "test@example.com",
      verified: true,
      role: "user",
    });
    userId = user._id.toString();
  });

  it("calcola affidabilità base 0.5 per una segnalazione isolata senza conferme né dati PA", async () => {
    const report = await Report.create({
      userId,
      type: "accident",
      location: { lat: 46.0679, lon: 11.1211 },
      geometry: { type: "Point", coordinates: [11.1211, 46.0679] },
      status: "inValidation",
    });

    const res = await ReliabilityEngine.calculateReliability(report._id.toString());
    expect(res.reliabilityIndex).toBe(0.5);
    expect(res.status).toBe("inValidation");
    expect(res.paMatched).toBe(false);
  });

  it("aumenta l'affidabilità quando è presente un dato ufficiale PA nell'area (AC-US010-01)", async () => {
    // Creiamo un evento ufficiale PA
    await Event.create({
      tipo: "roadworks",
      geometria: { type: "Point", coordinates: [11.1211, 46.0679] },
      proprieta: { titolo: "Cantiere ufficiale" },
    });

    const report = await Report.create({
      userId,
      type: "obstacle",
      location: { lat: 46.0679, lon: 11.1211 },
      geometry: { type: "Point", coordinates: [11.1211, 46.0679] },
      status: "inValidation",
    });

    const res = await ReliabilityEngine.calculateReliability(report._id.toString());
    expect(res.paMatched).toBe(true);
    expect(res.reliabilityIndex).toBe(0.8); // 0.5 + 0.3
    expect(res.status).toBe("confirmed"); // >= 0.75
  });
});
