import { apiRequest } from "./api";
import type { LocalConsents } from "./consentStore";

export interface ConsentRecordDto {
  consent: "technicalCookies" | "anonymousAnalytics" | "geolocation" | "routeTracking";
  granted: boolean;
  timestamp: string;
}

export const consentApi = {
  get: (token: string) => apiRequest<LocalConsents>("GET", "/me/consents", undefined, { token }),
  update: (token: string, consents: Partial<LocalConsents>) =>
    apiRequest<LocalConsents>("PUT", "/me/consents", consents, { token }),
  history: (token: string) => apiRequest<ConsentRecordDto[]>("GET", "/me/consents/history", undefined, { token }),
};
