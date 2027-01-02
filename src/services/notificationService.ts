import { Types } from "mongoose";
import {
  NotificationPreference,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_CATEGORIES,
  type NotificationChannel,
  type NotificationCategory,
} from "../models/NotificationPreference.js";
import {
  Notification,
  type NotificationPriority,
  NOTIFICATION_PRIORITIES,
} from "../models/Notification.js";
import { PushService } from "./pushService.js";

export class NotificationError extends Error {
  constructor(
    message: string,
    public readonly status: 400 | 404,
  ) {
    super(message);
  }
}

export interface QuietHourDTO {
  from: string;
  to: string;
}

export interface NotificationSettingsDTO {
  channels?: NotificationChannel[];
  categories?: NotificationCategory[];
  proximityRadiusMeters?: number;
  quietHours?: QuietHourDTO[];
  suspendedUntil?: string;
}

export interface NotificationDTO {
  id: string;
  title?: string;
  message: string;
  priority?: NotificationPriority;
  category?: string;
  channel?: string;
  read?: boolean;
  createdAt: string;
}

/**
 * Fuso orario di riferimento per le fasce di silenzio. Le fasce sono espresse
 * dall'utente in ora locale, quindi non vanno valutate con l'ora del processo,
 * che in produzione gira in UTC. Configurabile per l'estensione ad altri comuni.
 */
export const NOTIFICATIONS_TIMEZONE = process.env.NOTIFICATIONS_TIMEZONE ?? "Europe/Rome";

export function formatTimeInTimezone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("it-IT", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function isTimeInQuietHours(timeStr: string, quietHours: QuietHourDTO[]): boolean {
  for (const q of quietHours) {
    if (!q.from || !q.to) continue;
    if (q.from <= q.to) {
      if (timeStr >= q.from && timeStr < q.to) {
        return true;
      }
    } else {
      // Fascia notturna che scavalca la mezzanotte (es. 22:00 -> 07:00)
      if (timeStr >= q.from || timeStr < q.to) {
        return true;
      }
    }
  }
  return false;
}

export class NotificationService {
  public static async getSettings(userId: string): Promise<NotificationSettingsDTO> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new NotificationError("Identificatore utente non valido", 400);
    }

    let pref = await NotificationPreference.findOne({ userId: new Types.ObjectId(userId) }).lean();
    if (!pref) {
      pref = await NotificationPreference.create({
        userId: new Types.ObjectId(userId),
        channels: ["push", "email"],
        categories: ["roadworks", "weatherEmergencies", "snowPlan", "reportOutcomes"],
        proximityRadiusMeters: 5000,
        quietHours: [],
      });
    }

    return {
      channels: (pref.channels as NotificationChannel[]) ?? [],
      categories: (pref.categories as NotificationCategory[]) ?? [],
      proximityRadiusMeters: pref.proximityRadiusMeters ?? 5000,
      quietHours: pref.quietHours ?? [],
      suspendedUntil: pref.suspendedUntil ? new Date(pref.suspendedUntil).toISOString() : undefined,
    };
  }

  public static async updateSettings(
    userId: string,
    input: NotificationSettingsDTO,
  ): Promise<NotificationSettingsDTO> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new NotificationError("Identificatore utente non valido", 400);
    }

    if (!input || typeof input !== "object") {
      throw new NotificationError("Corpo della richiesta mancante", 400);
    }

    if (input.channels) {
      const invalid = input.channels.filter((c) => !NOTIFICATION_CHANNELS.includes(c));
      if (invalid.length > 0) {
        throw new NotificationError(`Canali non validi: ${invalid.join(", ")}`, 400);
      }
    }

    if (input.categories) {
      const invalid = input.categories.filter((c) => !NOTIFICATION_CATEGORIES.includes(c));
      if (invalid.length > 0) {
        throw new NotificationError(`Categorie non valide: ${invalid.join(", ")}`, 400);
      }
    }

    if (input.proximityRadiusMeters !== undefined) {
      if (typeof input.proximityRadiusMeters !== "number" || input.proximityRadiusMeters < 0) {
        throw new NotificationError("proximityRadiusMeters deve essere un intero positivo", 400);
      }
    }

    if (input.quietHours) {
      for (const q of input.quietHours) {
        const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
        if (!timeRegex.test(q.from) || !timeRegex.test(q.to)) {
          throw new NotificationError("Formato orario fasce di silenzio non valido (atteso HH:MM)", 400);
        }
      }
    }

    const updated = await NotificationPreference.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      {
        $set: {
          ...(input.channels !== undefined && { channels: input.channels }),
          ...(input.categories !== undefined && { categories: input.categories }),
          ...(input.proximityRadiusMeters !== undefined && { proximityRadiusMeters: input.proximityRadiusMeters }),
          ...(input.quietHours !== undefined && { quietHours: input.quietHours }),
          ...(input.suspendedUntil !== undefined && {
            suspendedUntil: input.suspendedUntil ? new Date(input.suspendedUntil) : null,
          }),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean();

    return {
      channels: (updated.channels as NotificationChannel[]) ?? [],
      categories: (updated.categories as NotificationCategory[]) ?? [],
      proximityRadiusMeters: updated.proximityRadiusMeters ?? 5000,
      quietHours: updated.quietHours ?? [],
      suspendedUntil: updated.suspendedUntil ? new Date(updated.suspendedUntil).toISOString() : undefined,
    };
  }

  public static async listNotifications(userId: string): Promise<NotificationDTO[]> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new NotificationError("Identificatore utente non valido", 400);
    }

    const notifications = await Notification.find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .lean();

    return notifications.map((n) => ({
      id: n._id.toString(),
      title: n.title || undefined,
      message: n.message,
      priority: n.priority as NotificationPriority,
      category: n.category || undefined,
      channel: n.channel,
      read: n.read,
      createdAt: n.createdAt ? new Date(n.createdAt).toISOString() : new Date().toISOString(),
    }));
  }

  public static async sendNotification(
    userId: string,
    payload: {
      title?: string;
      message: string;
      priority?: NotificationPriority;
      category?: NotificationCategory;
      relatedEntityId?: string;
      now?: Date;
    },
  ): Promise<NotificationDTO> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new NotificationError("Identificatore utente non valido", 400);
    }

    const priority = payload.priority ?? "medium";
    const isUrgent = priority === "high" || priority === "emergency";
    const now = payload.now ?? new Date();

    const pref = await NotificationPreference.findOne({ userId: new Types.ObjectId(userId) }).lean();
    const settings = pref ?? {
      channels: ["push", "email"],
      categories: ["roadworks", "weatherEmergencies", "snowPlan", "reportOutcomes"],
      quietHours: [],
      suspendedUntil: null,
    };

    // Controllo sospensione e fasce di silenzio per notifiche non critiche
    let deliverExternally = true;
    if (!isUrgent) {
      if (settings.suspendedUntil && new Date(settings.suspendedUntil) > now) {
        deliverExternally = false;
      }

      const currentHHMM = formatTimeInTimezone(now, NOTIFICATIONS_TIMEZONE);
      if (settings.quietHours && isTimeInQuietHours(currentHHMM, settings.quietHours)) {
        deliverExternally = false;
      }

      // Categoria disattivata dall'utente: l'avviso resta consultabile in-app
      // (AC-US011-04) ma non viene recapitato sui canali esterni (AC-US011-01)
      if (payload.category && settings.categories && !settings.categories.includes(payload.category)) {
        deliverExternally = false;
      }
    }

    const doc = await Notification.create({
      userId: new Types.ObjectId(userId),
      title: payload.title,
      message: payload.message,
      priority,
      category: payload.category,
      channel: deliverExternally ? (settings.channels?.[0] ?? "in_app") : "in_app",
      read: false,
      relatedEntityId: payload.relatedEntityId,
    });

    if (deliverExternally && settings.channels?.includes("push")) {
      await PushService.sendPush({
        userId,
        title: payload.title ?? "Aggiornamento Viabilità NoJam",
        body: payload.message,
      });
    }

    return {
      id: doc._id.toString(),
      title: doc.title || undefined,
      message: doc.message,
      priority: doc.priority as NotificationPriority,
      category: doc.category || undefined,
      channel: doc.channel,
      read: doc.read,
      createdAt: doc.createdAt.toISOString(),
    };
  }
}
