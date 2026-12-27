import { describe, it, expect, beforeEach } from "vitest";
import { useGeolocation, LOCATION_FEATURES } from "./useGeolocation";
import { DEFAULT_CONSENTS, saveConsents } from "../utils/consentStore";

beforeEach(() => {
  localStorage.clear();
});

describe("useGeolocation", () => {
  it("senza consenso alla geolocalizzazione tutte le funzionalità di posizione sono disattivate", () => {
    saveConsents({ ...DEFAULT_CONSENTS, geolocation: false });
    const { isFeatureAvailable, enabled } = useGeolocation();

    expect(enabled.value).toBe(false);
    for (const feature of LOCATION_FEATURES) {
      expect(isFeatureAvailable(feature)).toBe(false);
    }
  });

  it("con il consenso le funzionalità di posizione sono disponibili", () => {
    saveConsents({ ...DEFAULT_CONSENTS, geolocation: true });
    const { isFeatureAvailable } = useGeolocation();

    expect(isFeatureAvailable("centerMapOnUser")).toBe(true);
    expect(isFeatureAvailable("proximityAlerts")).toBe(true);
  });

  it("alla revoca mostra un avviso che elenca le funzionalità disattivate (AC-US004-03)", () => {
    const { notifyRevoked, notice } = useGeolocation();

    notifyRevoked();

    expect(notice.value).toMatch(/revocato il consenso alla geolocalizzazione/);
    expect(notice.value).toMatch(/alert di prossimità/);
  });
});
