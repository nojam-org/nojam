import { Types } from "mongoose";
import { Event, EVENT_LAYERS } from "../models/Event.js";

export class MapError extends Error {
  constructor(
    message: string,
    public readonly status: 400,
  ) {
    super(message);
  }
}

export interface GeoFeature {
  type: "Feature";
  id: string;
  geometry: { type: string; coordinates: unknown };
  properties: Record<string, unknown>;
}

export interface GeoFeatureCollection {
  type: "FeatureCollection";
  features: GeoFeature[];
}

export interface Bbox {
  minLon: number;
  minLat: number;
  maxLon: number;
  maxLat: number;
}

export function parseLayers(raw: string | undefined): string[] {
  if (!raw?.trim()) {
    throw new MapError("Il parametro layers è obbligatorio", 400);
  }
  const layers = raw.split(",").map((l) => l.trim());
  const invalid = layers.filter((l) => !(EVENT_LAYERS as readonly string[]).includes(l));
  if (invalid.length) {
    throw new MapError(`Livelli non validi: ${invalid.join(", ")}`, 400);
  }
  return layers;
}

/**
 * Area di copertura della piattaforma: provincia di Trento.
 * Approssimata con un riquadro che include l'intero territorio provinciale;
 * i valori vanno confermati con il team prima della pubblicazione.
 */
export const PROVINCE_BOUNDS: Bbox = { minLon: 10.37, minLat: 45.65, maxLon: 11.97, maxLat: 46.6 };

export function parseBbox(raw: string | undefined): Bbox {
  if (!raw) {
    throw new MapError("Il parametro bbox è obbligatorio", 400);
  }
  const parts = raw.split(",").map((p) => Number(p.trim()));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) {
    throw new MapError("bbox deve avere il formato minLon,minLat,maxLon,maxLat", 400);
  }
  const [minLon, minLat, maxLon, maxLat] = parts;
  if (minLon > maxLon || minLat > maxLat) {
    throw new MapError("bbox non valido: minimi maggiori dei massimi", 400);
  }
  const outside =
    minLon < PROVINCE_BOUNDS.minLon ||
    maxLon > PROVINCE_BOUNDS.maxLon ||
    minLat < PROVINCE_BOUNDS.minLat ||
    maxLat > PROVINCE_BOUNDS.maxLat;
  if (outside) {
    throw new MapError("L'area richiesta è fuori dalla provincia di Trento", 400);
  }
  return { minLon, minLat, maxLon, maxLat };
}

interface StoredEvent {
  _id: Types.ObjectId;
  tipo: string;
  geometria?: { type: string; coordinates: unknown } | null;
  proprieta?: Record<string, unknown> | null;
}

function toFeature(doc: StoredEvent): GeoFeature {
  return {
    type: "Feature",
    id: doc._id.toString(),
    geometry: { type: doc.geometria!.type, coordinates: doc.geometria!.coordinates },
    properties: { layer: doc.tipo, ...(doc.proprieta ?? {}) },
  };
}

export class MapService {
  async getFeatures(layers: string[], bbox: Bbox): Promise<GeoFeatureCollection> {
    const polygon = {
      type: "Polygon" as const,
      coordinates: [[
        [bbox.minLon, bbox.minLat],
        [bbox.maxLon, bbox.minLat],
        [bbox.maxLon, bbox.maxLat],
        [bbox.minLon, bbox.maxLat],
        [bbox.minLon, bbox.minLat],
      ]],
    };
    const docs = await Event.find({
      tipo: { $in: layers },
      geometria: { $geoIntersects: { $geometry: polygon } },
    }).lean();
    return { type: "FeatureCollection", features: docs.map(toFeature) };
  }

  async getFeature(featureId: string): Promise<GeoFeature> {
    if (!Types.ObjectId.isValid(featureId)) {
      throw new MapError("Identificativo non valido", 400);
    }
    const doc = await Event.findById(featureId).lean();
    if (!doc) {
      throw new MapError("Elemento non trovato", 400);
    }
    return toFeature(doc);
  }
}
