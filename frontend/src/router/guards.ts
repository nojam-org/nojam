import type { RouteLocationNormalized, NavigationGuardNext } from "vue-router";
import { loadSession } from "../utils/session";

/** Rotte riservate agli utenti autenticati (invio segnalazioni, luoghi salvati, percorsi). */
export const RESERVED_ROUTE_NAMES = ["saved"] as const;

export function requireAuth(
  to: RouteLocationNormalized,
  _from: RouteLocationNormalized,
  next: NavigationGuardNext,
): void {
  if (loadSession()) {
    next();
    return;
  }
  next({ name: "login", query: { redirect: to.fullPath } });
}
