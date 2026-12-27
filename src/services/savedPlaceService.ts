import { Types } from "mongoose";
import { SavedPlace } from "../models/SavedPlace.js";
import { SavedRoute } from "../models/SavedRoute.js";

export const MAX_SAVED_ITEMS = 20;

export class SavedItemError extends Error {
  constructor(
    message: string,
    public readonly status: 400,
  ) {
    super(message);
  }
}

export interface GeoPointInput {
  lat: number;
  lon: number;
}

export interface SavedItemInput {
  kind: "place" | "route";
  label: string;
  location?: GeoPointInput;
  route?: {
    origin: GeoPointInput;
    destination: GeoPointInput;
    departureAt?: string;
  };
}

export interface SavedItemDto {
  id: string;
  kind: "place" | "route";
  label: string;
  location?: GeoPointInput;
  route?: SavedItemInput["route"];
}

interface StoredRoute {
  origin: GeoPointInput;
  destination: GeoPointInput;
  departureAt?: Date | null;
}

interface StoredItem {
  _id: Types.ObjectId;
  label: string;
  location?: GeoPointInput | null;
  route?: StoredRoute | null;
}

function toDto(doc: StoredItem, kind: "place" | "route"): SavedItemDto {
  const base = { id: doc._id.toString(), kind, label: doc.label };
  if (kind === "place") {
    return { ...base, location: doc.location ?? undefined };
  }
  const route = doc.route;
  return {
    ...base,
    route: route
      ? {
          origin: route.origin,
          destination: route.destination,
          departureAt: route.departureAt ? new Date(route.departureAt).toISOString() : undefined,
        }
      : undefined,
  };
}

function validate(input: SavedItemInput): void {
  if (!input?.label?.trim()) {
    throw new SavedItemError("Etichetta obbligatoria", 400);
  }
  if (input.kind === "place") {
    if (!input.location) throw new SavedItemError("Posizione obbligatoria per un luogo", 400);
    return;
  }
  if (input.kind === "route") {
    if (!input.route?.origin || !input.route?.destination) {
      throw new SavedItemError("Origine e destinazione obbligatorie per un percorso", 400);
    }
    return;
  }
  throw new SavedItemError("Tipo di elemento non valido", 400);
}

export class SavedPlaceService {
  async countForUser(userId: string): Promise<number> {
    const id = new Types.ObjectId(userId);
    const [places, routes] = await Promise.all([
      SavedPlace.countDocuments({ userId: id }),
      SavedRoute.countDocuments({ userId: id }),
    ]);
    return places + routes;
  }

  async list(userId: string): Promise<SavedItemDto[]> {
    const id = new Types.ObjectId(userId);
    const [places, routes] = await Promise.all([
      SavedPlace.find({ userId: id }).sort({ createdAt: 1 }).lean(),
      SavedRoute.find({ userId: id }).sort({ createdAt: 1 }).lean(),
    ]);
    return [
      ...places.map((p) => toDto(p, "place")),
      ...routes.map((r) => toDto(r, "route")),
    ];
  }

  async create(userId: string, input: SavedItemInput): Promise<SavedItemDto> {
    validate(input);
    if ((await this.countForUser(userId)) >= MAX_SAVED_ITEMS) {
      throw new SavedItemError(
        `Limite di ${MAX_SAVED_ITEMS} elementi raggiunto: rimuoverne uno prima di aggiungerne altri`,
        400,
      );
    }

    const id = new Types.ObjectId(userId);
    if (input.kind === "place") {
      const doc = await SavedPlace.create({ userId: id, label: input.label.trim(), location: input.location });
      return toDto(doc.toObject(), "place");
    }
    const doc = await SavedRoute.create({
      userId: id,
      label: input.label.trim(),
      route: {
        origin: input.route!.origin,
        destination: input.route!.destination,
        departureAt: input.route!.departureAt ? new Date(input.route!.departureAt) : undefined,
      },
    });
    return toDto(doc.toObject(), "route");
  }

  async update(userId: string, savedItemId: string, input: SavedItemInput): Promise<SavedItemDto> {
    validate(input);
    const owned = await this.findOwned(userId, savedItemId);
    if (!owned) {
      throw new SavedItemError("Elemento non trovato", 400);
    }
    if (owned.kind !== input.kind) {
      throw new SavedItemError("Il tipo di elemento non può essere modificato", 400);
    }

    if (input.kind === "place") {
      const doc = await SavedPlace.findByIdAndUpdate(
        savedItemId,
        { label: input.label.trim(), location: input.location },
        { new: true },
      ).lean();
      return toDto(doc!, "place");
    }
    const doc = await SavedRoute.findByIdAndUpdate(
      savedItemId,
      {
        label: input.label.trim(),
        route: {
          origin: input.route!.origin,
          destination: input.route!.destination,
          departureAt: input.route!.departureAt ? new Date(input.route!.departureAt) : undefined,
        },
      },
      { new: true },
    ).lean();
    return toDto(doc!, "route");
  }

  async delete(userId: string, savedItemId: string): Promise<void> {
    const owned = await this.findOwned(userId, savedItemId);
    if (!owned) {
      throw new SavedItemError("Elemento non trovato", 400);
    }
    if (owned.kind === "place") {
      await SavedPlace.deleteOne({ _id: savedItemId });
    } else {
      await SavedRoute.deleteOne({ _id: savedItemId });
    }
  }

  private async findOwned(userId: string, savedItemId: string): Promise<{ kind: "place" | "route" } | null> {
    if (!Types.ObjectId.isValid(savedItemId)) return null;
    const id = new Types.ObjectId(userId);
    const itemId = new Types.ObjectId(savedItemId);
    if (await SavedPlace.exists({ _id: itemId, userId: id })) return { kind: "place" };
    if (await SavedRoute.exists({ _id: itemId, userId: id })) return { kind: "route" };
    return null;
  }
}
