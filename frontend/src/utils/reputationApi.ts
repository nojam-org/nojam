import { apiRequest } from "./api";
import type { Report } from "./reportApi";

export interface Badge {
  name: string;
  unlocked: boolean;
}

export interface Reputation {
  score: number;
  level: string;
  badges: Badge[];
}

export const reputationApi = {
  getMyReputation(token: string): Promise<Reputation> {
    return apiRequest<Reputation>("GET", "/me/reputation", undefined, { token });
  },

  confirmReport(token: string, reportId: string): Promise<Report> {
    return apiRequest<Report>("POST", `/reports/${encodeURIComponent(reportId)}/confirmations`, {}, { token });
  },

  refuteReport(token: string, reportId: string): Promise<Report> {
    return apiRequest<Report>("POST", `/reports/${encodeURIComponent(reportId)}/refutations`, {}, { token });
  },
};
