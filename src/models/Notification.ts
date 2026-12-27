import { Schema, model, type InferSchemaType } from "mongoose";

export const NOTIFICATION_PRIORITIES = ["low", "medium", "high", "emergency"] as const;
export type NotificationPriority = (typeof NOTIFICATION_PRIORITIES)[number];

const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: false },
    message: { type: String, required: true },
    priority: {
      type: String,
      enum: NOTIFICATION_PRIORITIES,
      default: "medium",
      required: true,
    },
    category: { type: String, required: false },
    channel: { type: String, default: "in_app" },
    read: { type: Boolean, default: false },
    relatedEntityId: { type: String, required: false },
  },
  { timestamps: true },
);

notificationSchema.index({ userId: 1, createdAt: -1 });

export type NotificationDocument = InferSchemaType<typeof notificationSchema>;

export const Notification = model("Notification", notificationSchema);
