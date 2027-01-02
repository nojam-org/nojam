import { describe, it, expect } from "vitest";
import { roundCoordinate, clampPointToProvince, PROVINCE_BOUNDS } from "./mapConfig";

describe("roundCoordinate", () => {
  it("arrotonda a cinque decimali, come la posizione rilevata via GPS", () => {
    expect(roundCoordinate(46.06791234)).toBe(46.06791);
    expect(roundCoordinate(11.12119876)).toBe(11.1212);
  });
});

describe("clampPointToProvince (AC-US009-02)", () => {
  it("lascia invariato un punto interno alla provincia", () => {
    expect(clampPointToProvince({ lat: 46.0679, lon: 11.1211 })).toEqual({
      lat: 46.0679,
      lon: 11.1211,
    });
  });

  it("riporta dentro i confini un punto esterno, così da non inviare coordinate rifiutate dal backend", () => {
    const clamped = clampPointToProvince({ lat: 48.5, lon: 9.1 });

    expect(clamped.lat).toBe(PROVINCE_BOUNDS.maxLat);
    expect(clamped.lon).toBe(PROVINCE_BOUNDS.minLon);
  });

  it("arrotonda il punto vincolato", () => {
    const clamped = clampPointToProvince({ lat: 46.067912345, lon: 11.121198765 });

    expect(clamped).toEqual({ lat: 46.06791, lon: 11.1212 });
  });
});
