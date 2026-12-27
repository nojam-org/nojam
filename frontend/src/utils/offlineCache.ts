import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { SavedItem, SavedItemInput } from "./savedItems";

const DB_NAME = "nojam-offline";
const DB_VERSION = 2;

export type PendingOperation =
  | { opId: string; type: "create"; input: SavedItemInput }
  | { opId: string; type: "update"; savedItemId: string; input: SavedItemInput }
  | { opId: string; type: "delete"; savedItemId: string };

interface NoJamDB extends DBSchema {
  savedItems: {
    key: string;
    value: SavedItem;
  };
  routes: {
    key: string;
    value: { id: string; downloadedAt: string; data: unknown };
  };
  pendingOps: {
    key: string;
    value: PendingOperation;
  };
}

let dbPromise: Promise<IDBPDatabase<NoJamDB>> | null = null;

function db(): Promise<IDBPDatabase<NoJamDB>> {
  if (!dbPromise) {
    dbPromise = openDB<NoJamDB>(DB_NAME, DB_VERSION, {
      upgrade(database, oldVersion) {
        if (oldVersion < 1) {
          database.createObjectStore("savedItems", { keyPath: "id" });
          database.createObjectStore("routes", { keyPath: "id" });
        }
        if (oldVersion < 2) {
          database.createObjectStore("pendingOps", { keyPath: "opId" });
        }
      },
    });
  }
  return dbPromise;
}

export async function cacheSavedItems(items: SavedItem[]): Promise<void> {
  const database = await db();
  const tx = database.transaction("savedItems", "readwrite");
  await tx.store.clear();
  for (const item of items) {
    await tx.store.put(item);
  }
  await tx.done;
}

export async function readCachedSavedItems(): Promise<SavedItem[]> {
  const database = await db();
  return database.getAll("savedItems");
}

export async function enqueueOperation(op: PendingOperation): Promise<void> {
  const database = await db();
  await database.put("pendingOps", op);
}

export async function readPendingOperations(): Promise<PendingOperation[]> {
  const database = await db();
  return database.getAll("pendingOps");
}

export async function removePendingOperation(opId: string): Promise<void> {
  const database = await db();
  await database.delete("pendingOps", opId);
}

export async function cacheRouteData(id: string, data: unknown): Promise<void> {
  const database = await db();
  await database.put("routes", { id, downloadedAt: new Date().toISOString(), data });
}

export async function readCachedRoute(id: string): Promise<{ id: string; downloadedAt: string; data: unknown } | undefined> {
  const database = await db();
  return database.get("routes", id);
}
