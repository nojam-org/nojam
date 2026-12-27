import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { randomBytes } from "node:crypto";

let memoryServer: MongoMemoryServer | undefined;

/**
 * Connette Mongoose a un database dedicato al file di test.
 * In CI usa il servizio MongoDB indicato da MONGO_URI; in locale, se la variabile
 * non è impostata, avvia un'istanza in memoria. Ogni file ottiene un database
 * con nome unico, così i test paralleli non condividono dati.
 */
export async function connectTestDb(): Promise<void> {
  const suffix = randomBytes(4).toString("hex");
  const uri = process.env.MONGO_URI;
  if (uri) {
    const base = uri.replace(/\/[^/?]*(\?.*)?$/, "");
    await mongoose.connect(`${base}/nojam-test-${suffix}`);
    return;
  }
  memoryServer = await MongoMemoryServer.create();
  await mongoose.connect(`${memoryServer.getUri()}nojam-test-${suffix}`);
}

export async function disconnectTestDb(): Promise<void> {
  if (mongoose.connection.db) {
    await mongoose.connection.db.dropDatabase();
  }
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = undefined;
  }
}
