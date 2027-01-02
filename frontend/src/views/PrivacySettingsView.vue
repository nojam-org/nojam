<!-- TODO(legal): testi di Termini e Privacy provvisori, da sostituire con i testi definitivi del team legale. -->
<template>
  <section class="screen">
    <header class="topbar">
      <RouterLink to="/" class="back" aria-label="Indietro">&larr;</RouterLink>
      <span>Privacy e dati</span>
    </header>

    <div class="content">
      <p v-if="notice" class="notice" role="status">{{ notice }}</p>
      <p v-if="error" class="alert" role="alert">{{ error }}</p>

      <h2>Consensi</h2>
      <div class="row">
        <div class="text">
          <span class="label">Cookie tecnici</span>
          <span class="hint">Necessari · sempre attivi</span>
        </div>
        <span class="badge">Attivi</span>
      </div>
      <div class="row">
        <div class="text">
          <span class="label">Analisi anonime</span>
          <span class="hint">Miglioramento del servizio</span>
        </div>
        <label class="switch">
          <input
            type="checkbox"
            :checked="consents.anonymousAnalytics"
            aria-label="Analisi anonime"
            @change="toggle('anonymousAnalytics', ($event.target as HTMLInputElement).checked)"
          />
          <span class="slider" />
        </label>
      </div>
      <div class="row">
        <div class="text">
          <span class="label">Geolocalizzazione</span>
          <span class="hint">Centratura mappa e alert di prossimità</span>
        </div>
        <label class="switch">
          <input
            type="checkbox"
            :checked="consents.geolocation"
            aria-label="Geolocalizzazione"
            @change="toggle('geolocation', ($event.target as HTMLInputElement).checked)"
          />
          <span class="slider" />
        </label>
      </div>
      <div class="row">
        <div class="text">
          <span class="label">Tracciamento del percorso</span>
          <span class="hint">Registrazione dei percorsi effettuati</span>
        </div>
        <label class="switch">
          <input
            type="checkbox"
            :checked="consents.routeTracking"
            aria-label="Tracciamento del percorso"
            @change="toggle('routeTracking', ($event.target as HTMLInputElement).checked)"
          />
          <span class="slider" />
        </label>
      </div>

      <h2>Storico</h2>
      <p v-if="!history.length" class="hint">Nessuna variazione registrata.</p>
      <ul v-else class="history">
        <li v-for="(record, i) in history" :key="i">
          {{ labels[record.consent] }}: {{ record.granted ? "concesso" : "revocato" }}
          <span class="hint">· {{ new Date(record.timestamp).toLocaleString("it-IT") }}</span>
        </li>
      </ul>

      <p class="placeholder">
        Testi di Termini di Servizio e Privacy Policy: <strong>provvisori</strong>, in attesa dei testi definitivi
        forniti dal team legale. Versione corrente: <code>{{ documentVersions.terms }}</code>.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { RouterLink } from "vue-router";
import { consentApi, type ConsentRecordDto } from "../utils/consentApi";
import { ApiError } from "../utils/api";
import { loadSession } from "../utils/session";
import {
  DEFAULT_CONSENTS,
  readStoredConsents,
  saveConsents,
  type LocalConsents,
} from "../utils/consentStore";
import { useGeolocation } from "../composables/useGeolocation";
import { currentDocumentVersions } from "../utils/documents";

const labels: Record<ConsentRecordDto["consent"], string> = {
  technicalCookies: "Cookie tecnici",
  anonymousAnalytics: "Analisi anonime",
  geolocation: "Geolocalizzazione",
  routeTracking: "Tracciamento del percorso",
};

const documentVersions = currentDocumentVersions();
const { notifyRevoked, notice } = useGeolocation();
const consents = ref<LocalConsents>({ ...DEFAULT_CONSENTS });
const history = ref<ConsentRecordDto[]>([]);
const error = ref("");

async function refreshFromServer(token: string) {
  consents.value = await consentApi.get(token);
  history.value = await consentApi.history(token);
}

onMounted(async () => {
  const stored = readStoredConsents();
  if (stored) consents.value = { ...stored.consents };

  const session = loadSession();
  if (!session) return;
  try {
    await refreshFromServer(session.token);
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : "Impossibile caricare i consensi.";
  }
});

async function toggle(key: keyof Omit<LocalConsents, "technicalCookies">, value: boolean) {
  const previous = consents.value[key];
  consents.value = { ...consents.value, [key]: value };
  saveConsents(consents.value);
  error.value = "";

  if (key === "geolocation" && !value && previous) {
    notifyRevoked();
  }

  const session = loadSession();
  if (!session) return;
  try {
    await consentApi.update(session.token, { [key]: value });
    await refreshFromServer(session.token);
  } catch (err) {
    consents.value = { ...consents.value, [key]: previous };
    saveConsents(consents.value);
    error.value = err instanceof ApiError ? err.message : "Modifica non salvata. Riprova.";
  }
}
</script>

<style scoped>
.screen { max-width: 600px; margin: 20px auto; min-height: calc(100vh - 40px); background: #fff; color: #1b1f24; font-family: system-ui, sans-serif; border: 1px solid #e3e7ec; border-radius: 6px; }
.topbar { display: flex; align-items: center; gap: 12px; padding: 16px; border-bottom: 1px solid #e3e7ec; font-weight: 600; }
.back { color: #1b1f24; text-decoration: none; font-size: 20px; }
.content { padding: 20px; }
h2 { font-size: 16px; margin: 20px 0 8px; }
.row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-top: 1px solid #e3e7ec; }
.text { display: flex; flex-direction: column; gap: 2px; }
.label { font-weight: 600; font-size: 15px; }
.hint { color: #7a8590; font-size: 12px; }
.badge { color: #2e7d32; font-size: 12px; font-weight: 600; }
.switch { position: relative; width: 44px; height: 24px; flex-shrink: 0; }
.switch input { opacity: 0; width: 0; height: 0; }
.slider { position: absolute; inset: 0; background: #c9d0d8; border-radius: 24px; transition: 0.2s; cursor: pointer; }
.slider::before { content: ""; position: absolute; width: 18px; height: 18px; left: 3px; top: 3px; background: #fff; border-radius: 50%; transition: 0.2s; }
.switch input:checked + .slider { background: #1f6fb2; }
.switch input:checked + .slider::before { transform: translateX(20px); }
.history { list-style: none; padding: 0; margin: 0; font-size: 14px; }
.history li { padding: 6px 0; border-top: 1px solid #e3e7ec; }
.notice { border-left: 3px solid #b26a00; background: #fff4e5; color: #6b4200; padding: 10px; font-size: 13px; }
.alert { border-left: 3px solid #c62828; background: #fdecea; color: #8a1f1f; padding: 10px; font-size: 13px; }
.placeholder { margin-top: 24px; font-size: 12px; color: #5a6470; background: #f4f6f8; padding: 10px; border-radius: 6px; }
</style>
