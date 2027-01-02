import { Schema, model, type InferSchemaType, Types } from "mongoose";

export const REPORT_TYPES = [
  "accident",
  "slowdown",
  "obstacle",
  "adverseWeather",
  "snowplow",
] as const;

export type ReportType = (typeof REPORT_TYPES)[number];

export const VALIDATION_STATUSES = [
  "inValidation",
  "confirmed",
  "expired",
  "refuted",
] as const;

export type ValidationStatus = (typeof VALIDATION_STATUSES)[number];

const reportSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: REPORT_TYPES, required: true, index: true },
    location: {
      lat: { type: Number, required: true },
      lon: { type: Number, required: true },
    },
    geometry: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
        required: true,
      },
      coordinates: {
        type: [Number], // [lon, lat]
        required: true,
      },
    },
    status: {
      type: String,
      enum: VALIDATION_STATUSES,
      default: "inValidation",
      required: true,
      index: true,
    },
    reliabilityIndex: { type: Number, default: 0.5, min: 0, max: 1 },
    communityImpact: { type: String, default: "medio" },
    reputationChange: { type: Number, default: 0 },
    existingReportId: { type: String, required: false },
    comment: { type: String, required: false, trim: true, maxlength: 500 },
    photo: { type: String, required: false },
    confirmationsCount: { type: Number, default: 0 },
    confirmedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
    refutedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
    expiresAt: { type: Date, required: false, index: true },
  },
  { timestamps: true },
);

reportSchema.index({ geometry: "2dsphere" });
reportSchema.index({ createdAt: -1 });

export type ReportDocument = InferSchemaType<typeof reportSchema>;

export const Report = model("Report", reportSchema);
