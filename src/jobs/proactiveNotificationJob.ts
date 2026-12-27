import { SavedRoute } from "../models/SavedRoute.js";
import { Event } from "../models/Event.js";
import { NotificationService } from "../services/notificationService.js";

export class ProactiveNotificationJob {
  public static async run(): Promise<number> {
    const routes = await SavedRoute.find({}).lean();
    let notificationsCount = 0;

    for (const savedRoute of routes) {
      const origin = savedRoute.route?.origin;
      const destination = savedRoute.route?.destination;

      if (!origin || !destination) continue;

      // Cerca eventi ufficiali vicino a origine o destinazione (raggio 1 km)
      const nearbyEvent = await Event.findOne({
        tipo: { $in: ["roadworks", "ordinances", "snowPlan", "traffic", "alerts"] },
        geometria: {
          $nearSphere: {
            $geometry: {
              type: "Point",
              coordinates: [origin.lon, origin.lat],
            },
            $maxDistance: 1000,
          },
        },
      }).lean();

      if (nearbyEvent) {
        const title = "Avviso preventivo sul tuo percorso";
        const message = `Attenzione: rilevato evento (${nearbyEvent.tipo}) vicino al punto di partenza del tuo percorso salvato "${savedRoute.label}".`;

        await NotificationService.sendNotification(savedRoute.userId.toString(), {
          title,
          message,
          priority: "high",
          category: nearbyEvent.tipo === "roadworks" ? "roadworks" : "weatherEmergencies",
          relatedEntityId: savedRoute._id.toString(),
        });

        notificationsCount++;
      }
    }

    return notificationsCount;
  }
}
