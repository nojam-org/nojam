import { Schema, model, Types } from "mongoose";

const pointSchema = new Schema(
  {
    lat: { type: Number, required: true, min: -90, max: 90 },
    lon: { type: Number, required: true, min: -180, max: 180 },
  },
  { _id: false },
);

const savedRouteSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    label: { type: String, required: true, trim: true },
    route: {
      origin: { type: pointSchema, required: true },
      destination: { type: pointSchema, required: true },
      departureAt: { type: Date, required: false },
    },
    geometria: { type: Schema.Types.Mixed, required: false },
  },
  { timestamps: true },
);

export const SavedRoute = model("SavedRoute", savedRouteSchema);
