import { reportApi, type ReportInput } from "./reportApi";
import { loadSession } from "./session";
import { ApiError } from "./api";

export interface QueuedReport {
  id?: number;
  input: ReportInput;
  timestamp: number;
}

const STORAGE_KEY = "nojam.pendingReports";

// In-memory / localStorage queue
function getLocalQueue(): QueuedReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalQueue(items: QueuedReport[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export async function enqueueReport(input: ReportInput): Promise<number> {
  const queue = getLocalQueue();
  const id = Date.now() + Math.floor(Math.random() * 1000);
  queue.push({
    id,
    input,
    timestamp: Date.now(),
  });
  saveLocalQueue(queue);
  return id;
}

export async function getQueuedReports(): Promise<QueuedReport[]> {
  return getLocalQueue();
}

export async function flushReportQueue(): Promise<{ sent: number; failed: number }> {
  const session = loadSession();
  if (!session?.token) {
    return { sent: 0, failed: 0 };
  }

  const items = getLocalQueue();
  if (items.length === 0) {
    return { sent: 0, failed: 0 };
  }

  let sent = 0;
  let failed = 0;
  const remaining: QueuedReport[] = [];

  for (const item of items) {
    try {
      await reportApi.create(session.token, item.input);
      sent++;
    } catch (err) {
      failed++;
      // Un errore 4xx è definitivo (es. coordinate fuori provincia): ritentarlo
      // a ogni riconnessione bloccherebbe la coda per sempre.
      const permanent = err instanceof ApiError && err.status >= 400 && err.status < 500;
      if (!permanent) {
        remaining.push(item);
      }
    }
  }

  saveLocalQueue(remaining);
  return { sent, failed };
}

let onlineListenerRegistered = false;

/**
 * Collega la coda al ciclo di vita dell'applicazione (AC-US009-03):
 * oltre a reagire al ritorno della connessione, tenta subito un invio, perché
 * la rete può essere tornata mentre l'applicazione era chiusa — in quel caso
 * l'evento "online" non viene mai emesso.
 */
export async function initReportQueue(): Promise<void> {
  if (typeof window !== "undefined" && !onlineListenerRegistered) {
    window.addEventListener("online", () => {
      flushReportQueue().catch(() => {});
    });
    onlineListenerRegistered = true;
  }

  if (typeof navigator === "undefined" || navigator.onLine) {
    await flushReportQueue().catch(() => ({ sent: 0, failed: 0 }));
  }
}
