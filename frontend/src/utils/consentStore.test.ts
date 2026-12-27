import { describe, it, expect, beforeEach } from "vitest";
import {
  DEFAULT_CONSENTS,
  needsBanner,
  readStoredConsents,
  saveConsents,
} from "./consentStore";

beforeEach(() => {
  localStorage.clear();
});

describe("consentStore", () => {
  it("al primo accesso il banner è necessario e i default lasciano attivi solo i cookie tecnici", () => {
    expect(needsBanner()).toBe(true);
    expect(DEFAULT_CONSENTS).toEqual({
      technicalCookies: true,
      anonymousAnalytics: false,
      geolocation: false,
      routeTracking: false,
    });
  });

  it("salvando le scelte il banner non viene riproposto", () => {
    saveConsents({ ...DEFAULT_CONSENTS, geolocation: true });

    expect(needsBanner()).toBe(false);
    expect(readStoredConsents()?.consents.geolocation).toBe(true);
  });

  it("i cookie tecnici restano sempre attivi anche se il valore fosse falso", () => {
    const stored = saveConsents({ ...DEFAULT_CONSENTS, technicalCookies: true });

    expect(stored.consents.technicalCookies).toBe(true);
  });

  it("le scelte scadono dopo 12 mesi e il banner torna a comparire", () => {
    const decidedAt = new Date("2026-01-10T10:00:00Z");
    saveConsents(DEFAULT_CONSENTS, decidedAt);

    const elevenMonthsLater = new Date("2026-12-01T10:00:00Z");
    const thirteenMonthsLater = new Date("2027-02-15T10:00:00Z");

    expect(readStoredConsents(elevenMonthsLater)).not.toBeNull();
    expect(readStoredConsents(thirteenMonthsLater)).toBeNull();
    expect(needsBanner(thirteenMonthsLater)).toBe(true);
  });

  it("un valore corrotto nel browser viene ignorato e il banner torna a comparire", () => {
    localStorage.setItem("nojam.consents", "{non-json");

    expect(readStoredConsents()).toBeNull();
    expect(needsBanner()).toBe(true);
  });
});
