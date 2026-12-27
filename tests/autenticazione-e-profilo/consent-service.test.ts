import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { Types } from "mongoose";
import { connectTestDb, disconnectTestDb } from "../helpers/mongo.js";
import { UserConsent } from "../../src/models/UserConsent.js";
import { ConsentService, ConsentError } from "../../src/services/consentService.js";

const service = new ConsentService();
const userId = new Types.ObjectId().toString();
const other = new Types.ObjectId().toString();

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

describe("ConsentService.getConsents", () => {
  it("per un utente nuovo restituisce i default: solo i cookie tecnici attivi", async () => {
    expect(await service.getConsents(userId)).toEqual({
      technicalCookies: true,
      anonymousAnalytics: false,
      geolocation: false,
      routeTracking: false,
    });
  });
});

describe("ConsentService.updateConsents", () => {
  it("ogni modifica aggiunge un record e lo stato corrente usa il più recente (AC-US004-02)", async () => {
    await service.updateConsents(userId, { geolocation: true });
    await new Promise((r) => setTimeout(r, 5));
    const current = await service.updateConsents(userId, { geolocation: false });

    expect(current.geolocation).toBe(false);
    expect(await UserConsent.countDocuments({ userId, tipoConsenso: "geolocation" })).toBe(2);
  });

  it("non crea record quando il valore non cambia", async () => {
    await service.updateConsents(userId, { anonymousAnalytics: false });

    expect(await UserConsent.countDocuments({ userId })).toBe(0);
  });

  it("non consente di disattivare i cookie tecnici", async () => {
    await expect(service.updateConsents(userId, { technicalCookies: false })).rejects.toBeInstanceOf(ConsentError);
  });

  it("rifiuta chiavi non previste o valori non booleani", async () => {
    await expect(service.updateConsents(userId, { marketing: true } as never)).rejects.toMatchObject({ status: 400 });
    await expect(service.updateConsents(userId, { geolocation: "yes" } as never)).rejects.toMatchObject({
      status: 400,
    });
  });

  it("gli stati di un utente non influenzano quelli di un altro", async () => {
    await service.updateConsents(userId, { routeTracking: true });

    expect((await service.getConsents(other)).routeTracking).toBe(false);
  });
});

describe("ConsentService.getConsentHistory", () => {
  it("restituisce tutte le variazioni, dalla più recente", async () => {
    await service.updateConsents(userId, { geolocation: true });
    await new Promise((r) => setTimeout(r, 5));
    await service.updateConsents(userId, { geolocation: false });

    const history = await service.getConsentHistory(userId);

    expect(history).toHaveLength(2);
    expect(history[0].granted).toBe(false);
    expect(history[0].consent).toBe("geolocation");
    expect(new Date(history[0].timestamp).getTime()).toBeGreaterThanOrEqual(
      new Date(history[1].timestamp).getTime(),
    );
  });
});

describe("ConsentService Terms and Privacy acceptance", () => {
  it("alla registrazione conserva valore, timestamp e versione dei documenti (AC-US004-01)", async () => {
    await service.recordTermsAcceptance(userId, { terms: "2026-01", privacy: "2026-01" });

    const terms = await UserConsent.findOne({ userId, tipoConsenso: "terms" }).lean();
    expect(terms?.valore).toBe(true);
    expect(terms?.versione).toBe("2026-01");
    expect(terms?.timestamp).toBeInstanceOf(Date);
  });

  it("richiede una nuova accettazione quando la versione sostanziale cambia (AC-US004-01)", async () => {
    await service.recordTermsAcceptance(userId, { terms: "2026-01", privacy: "2026-01" });

    expect(await service.requiresReacceptance(userId, { terms: "2026-01", privacy: "2026-01" })).toBe(false);
    expect(await service.requiresReacceptance(userId, { terms: "2026-06", privacy: "2026-01" })).toBe(true);
  });

  it("richiede l'accettazione se l'utente non ha mai accettato i documenti", async () => {
    expect(await service.requiresReacceptance(userId, { terms: "2026-01", privacy: "2026-01" })).toBe(true);
  });
});
