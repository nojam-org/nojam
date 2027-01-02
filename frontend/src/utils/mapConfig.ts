/** Area di copertura: provincia di Trento (vedi PROVINCE_BOUNDS nel backend). */
export const PROVINCE_BOUNDS = {
  minLon: 10.37,
  minLat: 45.65,
  maxLon: 11.97,
  maxLat: 46.6,
} as const;

export const PROVINCE_CENTER: [number, number] = [11.12, 46.07];

export const MAP_LAYERS = [
  { id: "snowPlan", label: "Piano neve", hint: "Tratte programmate e stato di avanzamento" },
  { id: "roadworks", label: "Cantieri", hint: "Cantieri stradali attivi" },
  { id: "ordinances", label: "Ordinanze", hint: "Ordinanze comunali di viabilità" },
  { id: "traffic", label: "Traffico", hint: "Flussi stimati e rallentamenti" },
  { id: "alerts", label: "Allerte confermate", hint: "Solo eventi convalidati dal sistema" },
  {
    id: "reports",
    label: "Segnalazioni community",
    hint: "Segnalazioni degli utenti, provvisorie o confermate",
  },
] as const;

export type MapLayerId = (typeof MAP_LAYERS)[number]["id"];

export interface GeoPoint {
  lat: number;
  lon: number;
}

/** Precisione usata per le coordinate delle segnalazioni, come per la posizione GPS. */
export function roundCoordinate(value: number): number {
  return Number(value.toFixed(5));
}

/**
 * Vincola un punto ai confini della provincia di Trento, così da non inviare
 * coordinate che il backend rifiuterebbe con un 400 (AC-US009-02).
 */
export function clampPointToProvince(point: GeoPoint): GeoPoint {
  return {
    lat: roundCoordinate(
      Math.min(Math.max(point.lat, PROVINCE_BOUNDS.minLat), PROVINCE_BOUNDS.maxLat),
    ),
    lon: roundCoordinate(
      Math.min(Math.max(point.lon, PROVINCE_BOUNDS.minLon), PROVINCE_BOUNDS.maxLon),
    ),
  };
}

/** Limita un riquadro alla provincia di Trento. Restituisce null se non c'è intersezione. */
export function clampToProvince(bounds: {
  minLon: number;
  minLat: number;
  maxLon: number;
  maxLat: number;
}): { minLon: number; minLat: number; maxLon: number; maxLat: number } | null {
  const minLon = Math.max(bounds.minLon, PROVINCE_BOUNDS.minLon);
  const minLat = Math.max(bounds.minLat, PROVINCE_BOUNDS.minLat);
  const maxLon = Math.min(bounds.maxLon, PROVINCE_BOUNDS.maxLon);
  const maxLat = Math.min(bounds.maxLat, PROVINCE_BOUNDS.maxLat);
  if (minLon >= maxLon || minLat >= maxLat) return null;
  return { minLon, minLat, maxLon, maxLat };
}
