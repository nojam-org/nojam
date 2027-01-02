import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { startScheduledJobs } from "../../src/jobs/scheduler.js";

describe("Scheduler dei job periodici (US-010 AC-US010-02, US-011 AC-US011-02)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("esegue il job di decadimento all'intervallo configurato", async () => {
    const runDecay = vi.fn().mockResolvedValue(0);

    const stop = startScheduledJobs({
      decayIntervalMs: 1000,
      proactiveIntervalMs: 60_000,
      runDecay,
      runProactive: vi.fn().mockResolvedValue(0),
    });

    expect(runDecay).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1000);
    expect(runDecay).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(2000);
    expect(runDecay).toHaveBeenCalledTimes(3);

    stop();
  });

  it("continua a eseguire il job anche dopo un errore", async () => {
    const runDecay = vi
      .fn()
      .mockRejectedValueOnce(new Error("connessione al database interrotta"))
      .mockResolvedValue(0);
    const onError = vi.fn();

    const stop = startScheduledJobs({
      decayIntervalMs: 1000,
      proactiveIntervalMs: 60_000,
      runDecay,
      runProactive: vi.fn().mockResolvedValue(0),
      onError,
    });

    await vi.advanceTimersByTimeAsync(1000);
    expect(onError).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1000);
    expect(runDecay).toHaveBeenCalledTimes(2);

    stop();
  });

  it("interrompe le esecuzioni dopo l'arresto", async () => {
    const runDecay = vi.fn().mockResolvedValue(0);
    const runProactive = vi.fn().mockResolvedValue(0);

    const stop = startScheduledJobs({
      decayIntervalMs: 1000,
      proactiveIntervalMs: 1000,
      runDecay,
      runProactive,
    });

    await vi.advanceTimersByTimeAsync(1000);
    stop();
    await vi.advanceTimersByTimeAsync(5000);

    expect(runDecay).toHaveBeenCalledTimes(1);
    expect(runProactive).toHaveBeenCalledTimes(1);
  });
});
