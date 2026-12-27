import { Event, EVENT_LAYERS } from "../models/Event.js";

/**
 * Dati di esempio per lo Sprint 1. L'ingestion automatica dalla PA è demandata
 * a US-012: questi record servono solo a rendere consultabile la mappa.
 */
export const SEED_EVENTS = [
  {
    tipo: "traffic",
    geometria: { type: "LineString", coordinates: [[11.1212, 46.0701], [11.1302, 46.0751]] },
    proprieta: { titolo: "Traffico intenso", livello: "medio", fonte: "seed" },
  },
  {
    tipo: "roadworks",
    geometria: { type: "Point", coordinates: [11.1215, 46.0688] },
    proprieta: { titolo: "Cantiere via Brennero", periodo: "2027-01-10/2027-02-28", impatto: "corsia chiusa", fonte: "Comune di Trento (seed)" },
  },
  {
    tipo: "ordinances",
    geometria: { type: "Polygon", coordinates: [[[11.118, 46.064], [11.126, 46.064], [11.126, 46.07], [11.118, 46.07], [11.118, 46.064]]] },
    proprieta: { titolo: "Ordinanza di restringimento", periodo: "2027-01-01/2027-03-31", fonte: "seed" },
  },
  {
    tipo: "snowPlan",
    geometria: { type: "LineString", coordinates: [[11.105, 46.072], [11.115, 46.075]] },
    proprieta: { titolo: "Tratta prioritaria sgombero neve", fonte: "seed" },
  },
  {
    tipo: "alerts",
    geometria: { type: "Point", coordinates: [11.1235, 46.0715] },
    proprieta: { titolo: "Rallentamento segnalato dalla community", confermata: true, fonte: "seed" },
  },
] as const;

export async function seedEventsIfEmpty(): Promise<number> {
  if ((await Event.estimatedDocumentCount()) > 0) return 0;
  const docs = SEED_EVENTS.map((e) => ({ ...e }));
  await Event.insertMany(docs);
  return docs.length;
}

export { EVENT_LAYERS };
