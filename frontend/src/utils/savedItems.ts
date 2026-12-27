import { apiRequest, type ApiRequestOptions } from "./api";

export type SavedItemKind = "place" | "route";

export interface GeoPoint {
  lat: number;
  lon: number;
}

export interface SavedItemInput {
  kind: SavedItemKind;
  label: string;
  location?: GeoPoint;
  route?: {
    origin: GeoPoint;
    destination: GeoPoint;
    departureAt?: string;
  };
}

export interface SavedItem extends SavedItemInput {
  id: string;
}

export const MAX_SAVED_ITEMS = 20;

export const savedItemsApi = {
  list: (options: ApiRequestOptions) => apiRequest<SavedItem[]>("GET", "/me/saved-items", undefined, options),
  create: (input: SavedItemInput, options: ApiRequestOptions) =>
    apiRequest<SavedItem>("POST", "/me/saved-items", input, options),
  update: (id: string, input: SavedItemInput, options: ApiRequestOptions) =>
    apiRequest<SavedItem>("PUT", `/me/saved-items/${id}`, input, options),
  remove: (id: string, options: ApiRequestOptions) =>
    apiRequest<void>("DELETE", `/me/saved-items/${id}`, undefined, options),
};
