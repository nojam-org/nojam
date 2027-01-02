import { Event } from "../models/Event.js";
import { Report, type ValidationStatus } from "../models/Report.js";

export interface ReliabilityResult {
  reliabilityIndex: number;
  status: ValidationStatus;
  paMatched: boolean;
}

export class ReliabilityEngine {
  public static async calculateReliability(reportId: string): Promise<ReliabilityResult> {
    const report = await Report.findById(reportId);
    if (!report || !report.location) {
      throw new Error("Segnalazione non trovata per il calcolo dell'affidabilità");
    }

    const { lon, lat } = report.location;

    // Incrocio con dati ufficiali PA (raggio 500m)
    const paEvent = await Event.findOne({
      geometria: {
        $nearSphere: {
          $geometry: {
            type: "Point",
            coordinates: [lon, lat],
          },
          $maxDistance: 500,
        },
      },
    }).lean();

    const paMatched = !!paEvent;

    let score = 0.5; // Punteggio base

    // Bonus dati ufficiali PA
    if (paMatched) {
      score += 0.3;
    }

    // Conferme utenti
    const confirmations = report.confirmedBy?.length ?? 0;
    score += confirmations * 0.15;

    // Smentite utenti
    const refutations = report.refutedBy?.length ?? 0;
    score -= refutations * 0.25;

    // Normalizzazione 0..1
    const reliabilityIndex = Math.max(0, Math.min(1, Number(score.toFixed(2))));

    let status: ValidationStatus = report.status;

    // Se non è già scaduta
    if (status !== "expired") {
      if (reliabilityIndex >= 0.75) {
        status = "confirmed";
      } else if (reliabilityIndex <= 0.2) {
        status = "refuted";
      } else {
        status = "inValidation";
      }
    }

    return {
      reliabilityIndex,
      status,
      paMatched,
    };
  }
}
