import type { Feature, FeatureCollection, Geometry } from "geojson";
import { apiRequest } from "./api";
import type { MapLayerId } from "./mapConfig";

export type MapFeature = Feature<Geometry, { layer: string; [key: string]: unknown }> & { id: string };

export type MapFeatureCollection = FeatureCollection<Geometry, MapFeature["properties"]>;

export function fetchMapFeatures(
  layers: MapLayerId[],
  bbox: { minLon: number; minLat: number; maxLon: number; maxLat: number },
): Promise<MapFeatureCollection> {
  const query = new URLSearchParams({
    layers: layers.join(","),
    bbox: [bbox.minLon, bbox.minLat, bbox.maxLon, bbox.maxLat].join(","),
  });
  return apiRequest<MapFeatureCollection>("GET", `/map/features?${query.toString()}`, undefined);
}

export function fetchMapFeature(id: string): Promise<MapFeature> {
  return apiRequest<MapFeature>("GET", `/map/features/${id}`, undefined);
}
