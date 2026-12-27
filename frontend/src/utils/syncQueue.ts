import { savedItemsApi } from "./savedItems";
import { ApiError } from "./api";
import {
  readPendingOperations,
  removePendingOperation,
  type PendingOperation,
} from "./offlineCache";

export interface SyncResult {
  applied: number;
  failed: PendingOperation[];
}

async function applyOperation(op: PendingOperation, token: string): Promise<void> {
  const options = { token };
  if (op.type === "create") {
    await savedItemsApi.create(op.input, options);
  } else if (op.type === "update") {
    await savedItemsApi.update(op.savedItemId, op.input, options);
  } else {
    await savedItemsApi.remove(op.savedItemId, options);
  }
}

export async function syncPendingOperations(token: string): Promise<SyncResult> {
  const pending = await readPendingOperations();
  const result: SyncResult = { applied: 0, failed: [] };

  for (const op of pending) {
    try {
      await applyOperation(op, token);
      await removePendingOperation(op.opId);
      result.applied += 1;
    } catch (err) {
      // 400 = regola di dominio (es. limite raggiunto, elemento inesistente):
      // l'operazione non verrà più riprovata, viene rimossa e segnalata.
      if (err instanceof ApiError && err.status === 400) {
        await removePendingOperation(op.opId);
        result.failed.push(op);
      } else {
        // errore di rete o server: l'operazione resta in coda per il prossimo tentativo
        break;
      }
    }
  }

  return result;
}
