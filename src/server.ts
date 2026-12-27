import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { seedEventsIfEmpty } from "./utils/seedEvents.js";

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

createApp().listen(port, () => {
  console.log(`NoJam API in ascolto sulla porta ${port}`);
});
