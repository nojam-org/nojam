import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { subscribeToReportStream } from "./reportStream";

class FakeEventSource {
  static instances: FakeEventSource[] = [];
  public listeners = new Map<string, (event: MessageEvent) => void>();
  public closed = false;

  constructor(public readonly url: string) {
    FakeEventSource.instances.push(this);
  }

  addEventListener(type: string, listener: (event: MessageEvent) => void): void {
    this.listeners.set(type, listener);
  }

  close(): void {
    this.closed = true;
  }

  emit(type: string, data: unknown): void {
    this.listeners.get(type)?.({ data: JSON.stringify(data) } as MessageEvent);
  }
}

const report = {
  id: "652f9a1f4f1a2b3c4d5e6f70",
  type: "accident",
  location: { lat: 46.0679, lon: 11.1211 },
  status: "inValidation",
};

describe("reportStream (US-009 AC-US009-04)", () => {
  beforeEach(() => {
    FakeEventSource.instances = [];
    vi.stubGlobal("EventSource", FakeEventSource);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("notifica le segnalazioni create e gli aggiornamenti di stato separatamente", () => {
    const onCreated = vi.fn();
    const onUpdated = vi.fn();

    subscribeToReportStream({ onCreated, onUpdated });
    const source = FakeEventSource.instances[0];

    source.emit("report:created", report);
    expect(onCreated).toHaveBeenCalledTimes(1);
    expect(onCreated.mock.calls[0][0].id).toBe(report.id);
    expect(onUpdated).not.toHaveBeenCalled();

    source.emit("report:updated", { ...report, status: "confirmed" });
    expect(onUpdated).toHaveBeenCalledTimes(1);
    expect(onUpdated.mock.calls[0][0].status).toBe("confirmed");
  });

  it("chiude la connessione quando ci si disiscrive", () => {
    const unsubscribe = subscribeToReportStream({ onCreated: vi.fn(), onUpdated: vi.fn() });
    const source = FakeEventSource.instances[0];

    expect(source.closed).toBe(false);
    unsubscribe();
    expect(source.closed).toBe(true);
  });
});
