import { apiRequest } from "./api";

export interface GeoPoint {
  lat: number;
  lon: number;
}

export type ReportType = "accident" | "slowdown" | "obstacle" | "adverseWeather" | "snowplow";
export type ValidationStatus = "inValidation" | "confirmed" | "expired" | "refuted";

export interface ReportInput {
  type: ReportType;
  location: GeoPoint;
  comment?: string;
  photo?: string;
}

export interface Report {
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

export const reportApi = {
  create(token: string, input: ReportInput): Promise<Report> {
    return apiRequest<Report>("POST", "/reports", input, { token });
  },

  getById(reportId: string): Promise<Report> {
    return apiRequest<Report>("GET", `/reports/${encodeURIComponent(reportId)}`, undefined);
  },

  getMyReports(token: string): Promise<Report[]> {
    return apiRequest<Report[]>("GET", "/me/reports", undefined, { token });
  },
};
