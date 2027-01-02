import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { seedEventsIfEmpty } from "./utils/seedEvents.js";
import { startScheduledJobs } from "./jobs/scheduler.js";

const port = Number(process.env.PORT ?? 3000);
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI non configurata: vedi .env.example");
}

await mongoose.connect(mongoUri);
const seeded = await seedEventsIfEmpty();
if (seeded) {
  console.log(`Caricati ${seeded} eventi di esempio`);
}

const stopScheduledJobs = startScheduledJobs({
  decayIntervalMs: process.env.DECAY_INTERVAL_MS ? Number(process.env.DECAY_INTERVAL_MS) : undefined,
  proactiveIntervalMs: process.env.PROACTIVE_INTERVAL_MS
    ? Number(process.env.PROACTIVE_INTERVAL_MS)
    : undefined,
});

const server = createApp().listen(port, () => {
  console.log(`NoJam API in ascolto sulla porta ${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    stopScheduledJobs();
    server.close(() => {
      void mongoose.disconnect().then(() => process.exit(0));
    });
  });
}
