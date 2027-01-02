import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { ReputationService } from "../../src/services/reputationService.js";
import { User } from "../../src/models/User.js";
import { Report } from "../../src/models/Report.js";

describe("ReputationService (US-010 AC-US010-02, AC-US010-03)", () => {
  let userId: string;

  beforeAll(async () => {
    await connectTestDb();
    await Report.syncIndexes();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Report.deleteMany({});

    const user = await User.create({
      firstName: "Giacomo",
      lastName: "Neri",
      email: "giacomo@example.com",
      verified: true,
      role: "user",
      reputationScore: 115,
    });
    userId = user._id.toString();
  });

  it("applica un premio di reputazione e sblocca badge al raggiungimento della soglia (AC-US010-03)", async () => {
    const report = await Report.create({
      userId,
      type: "snowplow",
      location: { lat: 46.0679, lon: 11.1211 },
      geometry: { type: "Point", coordinates: [11.1211, 46.0679] },
    });

    await ReputationService.applyConfirmationReward(userId, report._id.toString());

    const rep = await ReputationService.getReputation(userId);
    expect(rep.score).toBe(125); // 115 + 10
    expect(rep.level).toBe("Contributore");

    const sentinellaBadge = rep.badges.find((b) => b.name === "Sentinella della Strada");
    expect(sentinellaBadge?.unlocked).toBe(true);
  });

  it("applica una penalità al segnalatore in caso di segnalazione smentita (AC-US010-02)", async () => {
    const report = await Report.create({
      userId,
      type: "accident",
      location: { lat: 46.0679, lon: 11.1211 },
      geometry: { type: "Point", coordinates: [11.1211, 46.0679] },
    });

    await ReputationService.applyRefutationPenalty(userId, report._id.toString());

    const rep = await ReputationService.getReputation(userId);
    expect(rep.score).toBe(95); // 115 - 20
  });

  it("non considera sbloccato un badge mai attribuito, anche se il punteggio supera la soglia (AC-US010-03)", async () => {
    // Punteggio oltre la soglia del primo badge, ma nessun badge nello storico:
    // è il caso di un utente il cui punteggio è cresciuto senza passare da applyConfirmationReward.
    await User.findByIdAndUpdate(userId, { reputationScore: 130, badges: [] });

    const rep = await ReputationService.getReputation(userId);

    const sentinella = rep.badges.find((b) => b.name === "Sentinella della Strada");
    expect(sentinella?.unlocked).toBe(false);
  });
});
