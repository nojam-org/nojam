import { Types } from "mongoose";
import { Report, REPORT_TYPES, type ReportType, type ValidationStatus } from "../models/Report.js";
import { realtimeService } from "./realtimeService.js";
import { PROVINCE_BOUNDS } from "./mapService.js";

export class ReportError extends Error {
  constructor(
    message: string,
    public readonly status: 400 | 404,
  ) {
    super(message);
  }
}

export interface GeoPoint {
  lat: number;
  lon: number;
}

export interface ReportInput {
  type: ReportType;
  location: GeoPoint;
  comment?: string;
  photo?: string;
}

export interface ReportDTO {
  id: string;
  type: ReportType;
  location: GeoPoint;
  status: ValidationStatus;
  reliabilityIndex?: number;
  communityImpact?: string;
  reputationChange?: number;
  existingReportId?: string;
  comment?: string;
  photo?: string;
  createdAt?: string;
}

function toReportDTO(doc: any): ReportDTO {
  return {
    id: doc._id.toString(),
    type: doc.type,
    location: {
      lat: doc.location.lat,
      lon: doc.location.lon,
    },
    status: doc.status,
    reliabilityIndex: doc.reliabilityIndex,
    communityImpact: doc.communityImpact,
    reputationChange: doc.reputationChange,
    existingReportId: doc.existingReportId || undefined,
    comment: doc.comment || undefined,
    photo: doc.photo || undefined,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : undefined,
  };
}

export class ReportService {
  public static async createReport(userId: string, input: ReportInput): Promise<ReportDTO> {
    if (!input || typeof input !== "object") {
      throw new ReportError("Corpo della richiesta mancante", 400);
    }

    if (!input.type || !(REPORT_TYPES as readonly string[]).includes(input.type)) {
      throw new ReportError(
        `Categoria non valida. Valori ammessi: ${REPORT_TYPES.join(", ")}`,
        400,
      );
    }

    if (
      !input.location ||
      typeof input.location.lat !== "number" ||
      typeof input.location.lon !== "number" ||
      Number.isNaN(input.location.lat) ||
      Number.isNaN(input.location.lon) ||
      input.location.lat < -90 ||
      input.location.lat > 90 ||
      input.location.lon < -180 ||
      input.location.lon > 180
    ) {
      throw new ReportError("Coordinate geografiche non valide", 400);
    }

    const { lat, lon } = input.location;

    // Controllo opzionale sui confini della provincia di Trento (se presente)
    if (
      lat < PROVINCE_BOUNDS.minLat ||
      lat > PROVINCE_BOUNDS.maxLat ||
      lon < PROVINCE_BOUNDS.minLon ||
      lon > PROVINCE_BOUNDS.maxLon
    ) {
      throw new ReportError("La posizione della segnalazione è fuori dalla provincia di Trento", 400);
    }

    // Ricerca duplicati nello spazio-tempo (raggio ~200m, ultimi 30 minuti)
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    const existingDuplicate = await Report.findOne({
      type: input.type,
      status: { $in: ["inValidation", "confirmed"] },
      createdAt: { $gte: thirtyMinutesAgo },
      geometry: {
        $nearSphere: {
          $geometry: {
            type: "Point",
            coordinates: [lon, lat],
          },
          $maxDistance: 200, // 200 metri
        },
      },
    }).lean();

    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000); // Decadimento predefinito a 2 ore

    const report = await Report.create({
      userId: new Types.ObjectId(userId),
      type: input.type,
      location: { lat, lon },
      geometry: {
        type: "Point",
        coordinates: [lon, lat],
      },
      status: "inValidation",
      reliabilityIndex: existingDuplicate ? 0.6 : 0.5,
      communityImpact: "medio",
      reputationChange: 0,
      existingReportId: existingDuplicate ? existingDuplicate._id.toString() : undefined,
      comment: input.comment?.trim(),
      photo: input.photo,
      expiresAt,
    });

    const dto = toReportDTO(report);

    // Propagazione in tempo reale
    realtimeService.emitNewReport(dto);

    return dto;
  }

  public static async getReport(reportId: string): Promise<ReportDTO> {
    if (!Types.ObjectId.isValid(reportId)) {
      throw new ReportError("Identificatore segnalazione non valido", 400);
    }

    const report = await Report.findById(reportId).lean();
    if (!report) {
      throw new ReportError("Segnalazione non trovata", 404);
    }

    return toReportDTO(report);
  }

  public static async listMyReports(userId: string): Promise<ReportDTO[]> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new ReportError("Identificatore utente non valido", 400);
    }

    const reports = await Report.find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .lean();

    return reports.map(toReportDTO);
  }
}
