import { Schema, model, Types } from "mongoose";

const savedPlaceSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    label: { type: String, required: true, trim: true },
    location: {
      lat: { type: Number, required: true, min: -90, max: 90 },
      lon: { type: Number, required: true, min: -180, max: 180 },
    },
    tipo: { type: String, required: false, trim: true },
  },
  { timestamps: true },
);

export const SavedPlace = model("SavedPlace", savedPlaceSchema);
