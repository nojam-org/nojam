import { computed, ref } from "vue";
import { readStoredConsents } from "../utils/consentStore";

/**
 * Funzionalità che dipendono dalla posizione dell'utente. Alla revoca del consenso
 * alla geolocalizzazione vengono disattivate tutte e sole queste (AC-US004-03).
 */
export const LOCATION_FEATURES = [
  "centerMapOnUser",
  "routeTracking",
  "proximityAlerts",
  "locationBasedRouteSuggestions",
] as const;

export type LocationFeature = (typeof LOCATION_FEATURES)[number];

const notice = ref<string>("");

export function useGeolocation() {
  const enabled = computed<boolean>(() => {
    const stored = readStoredConsents();
    return stored?.consents.geolocation === true;
  });

  function isFeatureAvailable(feature: LocationFeature): boolean {
    return LOCATION_FEATURES.includes(feature) && enabled.value;
  }

  function notifyRevoked(): void {
    notice.value =
      "Hai revocato il consenso alla geolocalizzazione: centratura della mappa, percorsi tracciati, alert di prossimità e suggerimenti basati sulla posizione sono disattivati.";
  }

  return { enabled, isFeatureAvailable, notice, notifyRevoked };
}
