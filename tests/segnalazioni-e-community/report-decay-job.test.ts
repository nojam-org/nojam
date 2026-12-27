import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { ReportDecayJob } from "../../src/jobs/reportDecayJob.js";
import { User } from "../../src/models/User.js";
import { Report } from "../../src/models/Report.js";

describe("ReportDecayJob (US-010 AC-US010-02)", () => {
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
      firstName: "Test",
      lastName: "User",
      email: "test.decay@example.com",
      verified: true,
      role: "user",
    });
    userId = user._id.toString();
  });

  it("fa decadere automaticamente le segnalazioni non confermate scadute (AC-US010-02)", async () => {
    const expiredReport = await Report.create({
      userId,
      type: "slowdown",
      location: { lat: 46.0679, lon: 11.1211 },
      geometry: { type: "Point", coordinates: [11.1211, 46.0679] },
      status: "inValidation",
      expiresAt: new Date(Date.now() - 1000), // Nel passato
    });

    const activeReport = await Report.create({
      userId,
      type: "obstacle",
      location: { lat: 46.0679, lon: 11.1211 },
      geometry: { type: "Point", coordinates: [11.1211, 46.0679] },
      status: "inValidation",
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // Nel futuro
    });

    const modified = await ReportDecayJob.processDecay();
    expect(modified).toBe(1);

    const checkExpired = await Report.findById(expiredReport._id);
    expect(checkExpired?.status).toBe("expired");

    const checkActive = await Report.findById(activeReport._id);
    expect(checkActive?.status).toBe("inValidation");
  });
});
