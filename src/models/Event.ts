import { Schema, model } from "mongoose";

export const EVENT_LAYERS = ["traffic", "roadworks", "ordinances", "snowPlan", "alerts"] as const;

const eventSchema = new Schema(
  {
    tipo: { type: String, enum: EVENT_LAYERS, required: true, index: true },
    geometria: {
      type: {
        type: String,
        enum: ["Point", "LineString", "Polygon", "MultiLineString", "MultiPolygon"],
        required: true,
      },
      coordinates: { type: Schema.Types.Mixed, required: true },
    },
    proprieta: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

eventSchema.index({ geometria: "2dsphere" });

export const Event = model("Event", eventSchema);
