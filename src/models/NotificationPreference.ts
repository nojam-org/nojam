import { Schema, model, type InferSchemaType } from "mongoose";

export const NOTIFICATION_CHANNELS = ["push", "email"] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

export const NOTIFICATION_CATEGORIES = [
  "roadworks",
  "weatherEmergencies",
  "snowPlan",
  "reportOutcomes",
] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

const quietHourSchema = new Schema(
  {
    from: { type: String, required: true }, // e.g. "22:00"
    to: { type: String, required: true }, // e.g. "07:00"
  },
  { _id: false },
);

const notificationPreferenceSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    channels: {
      type: [{ type: String, enum: NOTIFICATION_CHANNELS }],
      default: ["push", "email"],
    },
    categories: {
      type: [{ type: String, enum: NOTIFICATION_CATEGORIES }],
      default: ["roadworks", "weatherEmergencies", "snowPlan", "reportOutcomes"],
    },
    proximityRadiusMeters: { type: Number, default: 5000, min: 0 },
    quietHours: { type: [quietHourSchema], default: [] },
    suspendedUntil: { type: Date, required: false },
  },
  { timestamps: true },
);

export type NotificationPreferenceDocument = InferSchemaType<typeof notificationPreferenceSchema>;

export const NotificationPreference = model("NotificationPreference", notificationPreferenceSchema);
