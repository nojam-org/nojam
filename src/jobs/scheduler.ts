import { ReportDecayJob } from "./reportDecayJob.js";
import { ProactiveNotificationJob } from "./proactiveNotificationJob.js";

export const DEFAULT_DECAY_INTERVAL_MS = 5 * 60 * 1000; // 5 minuti
export const DEFAULT_PROACTIVE_INTERVAL_MS = 15 * 60 * 1000; // 15 minuti

export interface ScheduledJobsOptions {
  decayIntervalMs?: number;
  proactiveIntervalMs?: number;
  runDecay?: () => Promise<unknown>;
  runProactive?: () => Promise<unknown>;
  onError?: (error: unknown, jobName: string) => void;
}

function defaultOnError(error: unknown, jobName: string): void {
  console.error(`[scheduler] errore nel job ${jobName}:`, error);
}

/**
 * Avvia l'esecuzione periodica dei job di manutenzione:
 * - ReportDecayJob fa decadere le segnalazioni non confermate (AC-US010-02)
 * - ProactiveNotificationJob invia gli avvisi preventivi (AC-US011-02)
 *
 * Un errore in una esecuzione viene registrato senza interrompere le successive.
 * Restituisce la funzione per fermare entrambi i timer.
 */
export function startScheduledJobs(options: ScheduledJobsOptions = {}): () => void {
  const decayIntervalMs = options.decayIntervalMs ?? DEFAULT_DECAY_INTERVAL_MS;
  const proactiveIntervalMs = options.proactiveIntervalMs ?? DEFAULT_PROACTIVE_INTERVAL_MS;
  const runDecay = options.runDecay ?? (() => ReportDecayJob.processDecay());
  const runProactive = options.runProactive ?? (() => ProactiveNotificationJob.run());
  const onError = options.onError ?? defaultOnError;

  const schedule = (task: () => Promise<unknown>, intervalMs: number, name: string) => {
    const timer = setInterval(() => {
      void task().catch((error) => onError(error, name));
    }, intervalMs);
    // Non trattiene il processo in vita: utile in test e alla chiusura del server
    timer.unref?.();
    return timer;
  };

  const timers = [
    schedule(runDecay, decayIntervalMs, "ReportDecayJob"),
    schedule(runProactive, proactiveIntervalMs, "ProactiveNotificationJob"),
  ];

  return () => {
    for (const timer of timers) {
      clearInterval(timer);
    }
  };
}
