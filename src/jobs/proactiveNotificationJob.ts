import { SavedRoute } from "../models/SavedRoute.js";
import { Event } from "../models/Event.js";
import { Notification } from "../models/Notification.js";
import { NotificationPreference } from "../models/NotificationPreference.js";
import { NotificationService } from "../services/notificationService.js";

const DEFAULT_PROXIMITY_RADIUS_METERS = 1000;
const MONITORED_EVENT_TYPES = ["roadworks", "ordinances", "snowPlan", "traffic", "alerts"];
const EARTH_RADIUS_METERS = 6_378_100;

export class ProactiveNotificationJob {
  public static async run(): Promise<number> {
    const routes = await SavedRoute.find({}).lean();
    let notificationsCount = 0;

    for (const savedRoute of routes) {
      const origin = savedRoute.route?.origin;
      const destination = savedRoute.route?.destination;

      if (!origin || !destination) continue;

      // Raggio di prossimità scelto dall'utente (AC-US011-01)
      const pref = await NotificationPreference.findOne({ userId: savedRoute.userId }).lean();
      const radiusMeters = pref?.proximityRadiusMeters ?? DEFAULT_PROXIMITY_RADIUS_METERS;
      const radiusRadians = radiusMeters / EARTH_RADIUS_METERS;

      // Eventi ufficiali vicini all'origine oppure alla destinazione (AC-US011-02).
      // Si usa $geoWithin/$centerSphere perché $nearSphere non è ammesso dentro $or.
      const nearbyEvent = await Event.findOne({
        tipo: { $in: MONITORED_EVENT_TYPES },
        $or: [
          {
            geometria: {
              $geoWithin: { $centerSphere: [[origin.lon, origin.lat], radiusRadians] },
            },
          },
          {
            geometria: {
              $geoWithin: { $centerSphere: [[destination.lon, destination.lat], radiusRadians] },
            },
          },
        ],
      }).lean();

      if (!nearbyEvent) continue;

      // Deduplica: un avviso per evento e per utente, così esecuzioni ripetute
      // del job non rigenerano la stessa notifica
      const alreadyNotified = await Notification.findOne({
        userId: savedRoute.userId,
        relatedEntityId: nearbyEvent._id.toString(),
      }).lean();

      if (alreadyNotified) continue;

      const title = "Avviso preventivo sul tuo percorso";
      const message = `Attenzione: rilevato evento (${nearbyEvent.tipo}) lungo il tuo percorso salvato "${savedRoute.label}".`;

      await NotificationService.sendNotification(savedRoute.userId.toString(), {
        title,
        message,
        // Priorità ordinaria: gli avvisi preventivi devono rispettare le fasce
        // di silenzio, che solo le emergenze possono scavalcare (AC-US011-03)
        priority: "medium",
        category: nearbyEvent.tipo === "roadworks" ? "roadworks" : "weatherEmergencies",
        relatedEntityId: nearbyEvent._id.toString(),
      });

      notificationsCount++;
    }

    return notificationsCount;
  }
}
