import { Schema, model, Types } from "mongoose";

export const CONSENT_TYPES = ["technicalCookies", "anonymousAnalytics", "geolocation", "routeTracking"] as const;
export const DOCUMENT_TYPES = ["terms", "privacy"] as const;

const userConsentSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    tipoConsenso: { type: String, enum: [...CONSENT_TYPES, ...DOCUMENT_TYPES], required: true },
    valore: { type: Boolean, required: true },
    timestamp: { type: Date, required: true, default: () => new Date() },
    versione: { type: String, required: false },
  },
  { timestamps: false },
);

userConsentSchema.index({ userId: 1, tipoConsenso: 1, timestamp: -1 });

export const UserConsent = model("UserConsent", userConsentSchema);
