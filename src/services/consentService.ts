import { Types } from "mongoose";
import { UserConsent, CONSENT_TYPES, DOCUMENT_TYPES } from "../models/UserConsent.js";

export class ConsentError extends Error {
  constructor(
    message: string,
    public readonly status: 400,
  ) {
    super(message);
  }
}

export type ConsentType = (typeof CONSENT_TYPES)[number];

export interface ConsentSet {
  technicalCookies: boolean;
  anonymousAnalytics: boolean;
  geolocation: boolean;
  routeTracking: boolean;
}

export interface ConsentRecordDto {
  consent: ConsentType;
  granted: boolean;
  timestamp: string;
}

/** Cookie tecnici sempre attivi: non possono essere disattivati dall'utente. */
const DEFAULTS: ConsentSet = {
  technicalCookies: true,
  anonymousAnalytics: false,
  geolocation: false,
  routeTracking: false,
};

export class ConsentService {
  async getConsents(userId: string): Promise<ConsentSet> {
    const id = new Types.ObjectId(userId);
    const current: ConsentSet = { ...DEFAULTS };

    for (const type of CONSENT_TYPES) {
      const latest = await UserConsent.findOne({ userId: id, tipoConsenso: type })
        .sort({ timestamp: -1 })
        .lean();
      if (latest) current[type] = latest.valore;
    }
    current.technicalCookies = true;
    return current;
  }

  async updateConsents(userId: string, input: Partial<ConsentSet>): Promise<ConsentSet> {
    if (!input || typeof input !== "object") {
      throw new ConsentError("Richiesta non conforme", 400);
    }
    for (const key of Object.keys(input)) {
      if (!(CONSENT_TYPES as readonly string[]).includes(key)) {
        throw new ConsentError(`Consenso non previsto: ${key}`, 400);
      }
      if (typeof input[key as ConsentType] !== "boolean") {
        throw new ConsentError(`Il valore di ${key} deve essere booleano`, 400);
      }
    }
    if (input.technicalCookies === false) {
      throw new ConsentError("I cookie tecnici non possono essere disattivati", 400);
    }

    const id = new Types.ObjectId(userId);
    const current = await this.getConsents(userId);
    const changes = (Object.keys(input) as ConsentType[]).filter(
      (type) => type !== "technicalCookies" && input[type] !== current[type],
    );

    if (changes.length) {
      const timestamp = new Date();
      await UserConsent.insertMany(
        changes.map((type) => ({ userId: id, tipoConsenso: type, valore: input[type]!, timestamp })),
      );
    }
    return this.getConsents(userId);
  }

  async getConsentHistory(userId: string): Promise<ConsentRecordDto[]> {
    const id = new Types.ObjectId(userId);
    const records = await UserConsent.find({
      userId: id,
      tipoConsenso: { $in: CONSENT_TYPES },
    })
      .sort({ timestamp: -1 })
      .lean();

    return records.map((r) => ({
      consent: r.tipoConsenso as ConsentType,
      granted: r.valore,
      timestamp: new Date(r.timestamp).toISOString(),
    }));
  }

  /**
   * Registra l'accettazione di Termini di Servizio e Privacy Policy alla registrazione
   * (AC-US004-01). Ogni documento è versionato.
   */
  async recordTermsAcceptance(userId: string, versions: { terms: string; privacy: string }): Promise<void> {
    const id = new Types.ObjectId(userId);
    const timestamp = new Date();
    await UserConsent.insertMany(
      DOCUMENT_TYPES.map((doc) => ({
        userId: id,
        tipoConsenso: doc,
        valore: true,
        timestamp,
        versione: versions[doc],
      })),
    );
  }

  /**
   * True se l'utente deve riaccettare Termini o Privacy perché la versione corrente
   * è cambiata (aggiornamento sostanziale, AC-US004-01).
   */
  async requiresReacceptance(userId: string, current: { terms: string; privacy: string }): Promise<boolean> {
    const id = new Types.ObjectId(userId);
    for (const doc of DOCUMENT_TYPES) {
      const latest = await UserConsent.findOne({ userId: id, tipoConsenso: doc })
        .sort({ timestamp: -1 })
        .lean();
      if (!latest || latest.versione !== current[doc]) return true;
    }
    return false;
  }
}
