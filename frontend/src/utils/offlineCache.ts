import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { SavedItem } from "./savedItems";

const DB_NAME = "nojam-offline";
const DB_VERSION = 1;

interface NoJamDB extends DBSchema {
  savedItems: {
    key: string;
    value: SavedItem;
  };
  routes: {
    key: string;
    value: { id: string; downloadedAt: string; data: unknown };
  };
}

let dbPromise: Promise<IDBPDatabase<NoJamDB>> | null = null;

function db(): Promise<IDBPDatabase<NoJamDB>> {
  if (!dbPromise) {
    dbPromise = openDB<NoJamDB>(DB_NAME, DB_VERSION, {
      upgrade(database) {
        database.createObjectStore("savedItems", { keyPath: "id" });
        database.createObjectStore("routes", { keyPath: "id" });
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

export async function cacheRouteData(id: string, data: unknown): Promise<void> {
  const database = await db();
  await database.put("routes", { id, downloadedAt: new Date().toISOString(), data });
}

export async function readCachedRoute(id: string): Promise<{ id: string; downloadedAt: string; data: unknown } | undefined> {
  const database = await db();
  return database.get("routes", id);
}
