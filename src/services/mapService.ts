import { Types } from "mongoose";
import { Event, EVENT_LAYERS } from "../models/Event.js";
import { Report } from "../models/Report.js";

/**
 * Livello dedicato alle segnalazioni inviate dagli utenti: non è un tipo di
 * Event, perché le segnalazioni vivono in una collection propria, ma è
 * richiedibile come gli altri livelli della mappa (AC-US009-04).
 */
export const REPORTS_LAYER = "reports";

/** Livelli richiedibili da /map/features: dati ufficiali PA più le segnalazioni. */
export const MAP_LAYERS = [...EVENT_LAYERS, REPORTS_LAYER] as const;

/** Stati delle segnalazioni visibili sulla mappa: decadute e smentite sono escluse. */
const VISIBLE_REPORT_STATUSES = ["inValidation", "confirmed"];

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
  const invalid = layers.filter((l) => !(MAP_LAYERS as readonly string[]).includes(l));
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

interface StoredReport {
  _id: Types.ObjectId;
  type: string;
  status: string;
  reliabilityIndex?: number;
  createdAt?: Date;
  geometry?: { type: string; coordinates: unknown } | null;
}

function toReportFeature(doc: StoredReport): GeoFeature {
  return {
    type: "Feature",
    id: doc._id.toString(),
    geometry: { type: doc.geometry!.type, coordinates: doc.geometry!.coordinates },
    properties: {
      layer: REPORTS_LAYER,
      type: doc.type,
      status: doc.status,
      reliabilityIndex: doc.reliabilityIndex,
      createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
    },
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
    const eventLayers = layers.filter((l) => l !== REPORTS_LAYER);

    const docs = eventLayers.length
      ? await Event.find({
          tipo: { $in: eventLayers },
          geometria: { $geoIntersects: { $geometry: polygon } },
        }).lean()
      : [];

    const features = docs.map(toFeature);

    // Segnalazioni degli utenti, così da renderle visibili agli altri (AC-US009-04)
    if (layers.includes(REPORTS_LAYER)) {
      const reports = await Report.find({
        status: { $in: VISIBLE_REPORT_STATUSES },
        geometry: { $geoIntersects: { $geometry: polygon } },
      }).lean();
      features.push(...reports.map(toReportFeature));
    }

    return { type: "FeatureCollection", features };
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
