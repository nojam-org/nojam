import { Types } from "mongoose";
import { User } from "../models/User.js";
import { Report } from "../models/Report.js";

export interface BadgeDTO {
  name: string;
  unlocked: boolean;
}

export interface ReputationDTO {
  score: number;
  level: string;
  badges: BadgeDTO[];
}

export const ALL_BADGES = [
  { name: "Sentinella della Strada", threshold: 120 },
  { name: "Cittadino Attivo", threshold: 150 },
  { name: "Super Contributore", threshold: 200 },
  { name: "Pioniere NoJam", threshold: 250 },
] as const;

function calculateLevel(score: number): string {
  if (score >= 250) return "Pioniere";
  if (score >= 200) return "Cittadino Oro";
  if (score >= 150) return "Cittadino Argento";
  if (score >= 120) return "Contributore";
  return "Esploratore";
}

export class ReputationService {
  public static async getReputation(userId: string): Promise<ReputationDTO> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new Error("Identificatore utente non valido");
    }

    const user = await User.findById(userId).lean();
    if (!user) {
      throw new Error("Utente non trovato");
    }

    const score = user.reputationScore ?? 100;
    const level = calculateLevel(score);

    const userBadgeNames = new Set((user.badges ?? []).map((b) => b.name));

    // Unica fonte di verità: i badge effettivamente attribuiti (AC-US010-03).
    // Il solo punteggio non sblocca un badge, altrimenti l'assegnazione registrata
    // in applyConfirmationReward risulterebbe irrilevante.
    const badges: BadgeDTO[] = ALL_BADGES.map((badgeDef) => ({
      name: badgeDef.name,
      unlocked: userBadgeNames.has(badgeDef.name),
    }));

    return {
      score,
      level,
      badges,
    };
  }

  public static async applyConfirmationReward(reportAuthorId: string, reportId: string): Promise<void> {
    const user = await User.findById(reportAuthorId);
    if (!user) return;

    user.reputationScore = (user.reputationScore ?? 100) + 10;

    // Controllo e assegnazione nuovi badge
    const existingBadgeNames = new Set((user.badges ?? []).map((b) => b.name));
    for (const badgeDef of ALL_BADGES) {
      if (user.reputationScore >= badgeDef.threshold && !existingBadgeNames.has(badgeDef.name)) {
        user.badges.push({ name: badgeDef.name, unlockedAt: new Date() });
      }
    }

    await user.save();

    await Report.findByIdAndUpdate(reportId, {
      reputationChange: 10,
    });
  }

  public static async applyRefutationPenalty(reportAuthorId: string, reportId: string): Promise<void> {
    const user = await User.findById(reportAuthorId);
    if (!user) return;

    // Penalità di 20 punti per segnalazione smentita (minimo 0)
    user.reputationScore = Math.max(0, (user.reputationScore ?? 100) - 20);
    await user.save();

    await Report.findByIdAndUpdate(reportId, {
      reputationChange: -20,
    });
  }
}
