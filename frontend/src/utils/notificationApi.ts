import { apiRequest } from "./api";

export interface QuietHour {
  from: string;
  to: string;
}

export type NotificationChannel = "push" | "email";
export type NotificationCategory = "roadworks" | "weatherEmergencies" | "snowPlan" | "reportOutcomes";

export interface NotificationSettings {
  channels?: NotificationChannel[];
  categories?: NotificationCategory[];
  proximityRadiusMeters?: number;
  quietHours?: QuietHour[];
  suspendedUntil?: string;
}

export interface InAppNotification {
  id: string;
  title?: string;
  message: string;
  priority?: "low" | "medium" | "high" | "emergency";
  category?: string;
  channel?: string;
  read?: boolean;
  createdAt: string;
}

export const notificationApi = {
  getSettings(token: string): Promise<NotificationSettings> {
    return apiRequest<NotificationSettings>("GET", "/me/notification-settings", undefined, { token });
  },

  updateSettings(token: string, settings: NotificationSettings): Promise<NotificationSettings> {
    return apiRequest<NotificationSettings>("PUT", "/me/notification-settings", settings, { token });
  },

  listNotifications(token: string): Promise<InAppNotification[]> {
    return apiRequest<InAppNotification[]>("GET", "/me/notifications", undefined, { token });
  },
};
