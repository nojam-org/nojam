const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export interface StreamedReport {
  id: string;
  type: string;
  location: { lat: number; lon: number };
  status: string;
  reliabilityIndex?: number;
  createdAt?: string;
}

export interface ReportStreamHandlers {
  onCreated: (report: StreamedReport) => void;
  onUpdated: (report: StreamedReport) => void;
}

/**
 * Sottoscrive il flusso SSE delle segnalazioni, così che una nuova segnalazione
 * compaia sulla mappa degli altri utenti entro 3 secondi (AC-US009-04).
 * Restituisce la funzione per chiudere la connessione.
 */
export function subscribeToReportStream(handlers: ReportStreamHandlers): () => void {
  if (typeof EventSource === "undefined") {
    return () => {};
  }

  const source = new EventSource(`${API_BASE}/reports/stream`);

  const parse = (event: MessageEvent): StreamedReport | null => {
    try {
      return JSON.parse(event.data) as StreamedReport;
    } catch {
      return null;
    }
  };

  source.addEventListener("report:created", (event) => {
    const report = parse(event as MessageEvent);
    if (report) handlers.onCreated(report);
  });

  source.addEventListener("report:updated", (event) => {
    const report = parse(event as MessageEvent);
    if (report) handlers.onUpdated(report);
  });

  return () => {
    source.close();
  };
}
