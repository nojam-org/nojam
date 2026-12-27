import { Report } from "../models/Report.js";

export class ReportDecayJob {
  public static async processDecay(now: Date = new Date()): Promise<number> {
    const result = await Report.updateMany(
      {
        status: "inValidation",
        expiresAt: { $lte: now },
      },
      {
        $set: { status: "expired" },
      },
    );

    return result.modifiedCount;
  }
}
