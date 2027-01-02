<template>
  <div class="screen report-screen">
    <!-- Passo 1: tipo di evento -->
    <template v-if="step === 1">
      <div class="appbar">
        <router-link to="/map" class="back" aria-label="Annulla">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </router-link>
        <span>Segnala un evento</span>
        <span class="spacer"></span>
        <span class="step-num">1 di 2</span>
      </div>

      <div class="step-content">
        <div class="step-title">Cosa sta succedendo?</div>
        <div class="step-subtitle">Tocca il tipo di evento. Ti localizziamo automaticamente.</div>

        <ReportCategorySelector v-model="selectedType" />
      </div>

      <div class="bottom-action">
        <button
          type="button"
          class="btn btn-primary"
          :disabled="!selectedType"
          @click="step = 2"
        >
          Avanti
        </button>
      </div>
    </template>

    <!-- Passo 2: conferma posizione -->
    <template v-else-if="step === 2">
      <div class="map-full">
        <ReportMap v-model="location" interactive />
        <div class="crosshair"></div>
        <div class="pin center-pin" style="left: 50%; top: 50%"></div>
      </div>

      <div class="appbar overlay-bar">
        <button type="button" class="back" @click="step = 1" aria-label="Indietro">←</button>
        <span>Trascina per affinare la posizione</span>
      </div>

      <div class="sheet">
        <div class="grabber"></div>
        <div class="category-header">
          <div class="category-title">{{ categoryLabel }}</div>
          <div class="category-sub">Trento · Lat: {{ location.lat }}, Lon: {{ location.lon }}</div>
        </div>

        <div class="row" style="padding: 12px 0; margin-top: 6px">
          <div class="grow">
            <div class="title" style="font-size: 14px">
              {{ locating ? "Rilevamento posizione…" : locError ? "Posizione non rilevata" : "Posizione rilevata" }}
            </div>
            <div class="sub">
              {{
                locError
                  ? "Trascina la mappa per indicare il punto dell'evento"
                  : "Trascina la mappa per affinare la posizione"
              }}
            </div>
          </div>
          <span class="status" :class="locError ? 'warn' : 'ok'">
            {{ locError ? "Manuale" : "GPS" }}
          </span>
        </div>

        <div v-if="locError" class="hint error" style="margin-bottom: 8px">
          {{ locError }}
        </div>

        <div v-if="errorMessage" class="hint error" style="margin-bottom: 8px">
          {{ errorMessage }}
        </div>

        <button
          type="button"
          class="btn btn-primary"
          :disabled="submitting"
          @click="submitReport"
        >
          {{ submitting ? "Invio in corso..." : "Invia segnalazione" }}
        </button>
        <div class="touches-hint">Passo 2 di 2 · totale 3 tocchi</div>
      </div>
    </template>

    <!-- Passo 3: Esito -->
    <template v-else-if="step === 3">
      <div class="map-full">
        <ReportMap :model-value="location" />
      </div>

      <div class="card result-card">
        <div class="result-header">
          <div class="check-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <div class="result-title">Segnalazione inviata</div>
        </div>
        <div class="result-desc">
          Visibile agli altri utenti in stato <b>provvisorio</b>. Diventerà confermata quando altre segnalazioni concordanti o i dati ufficiali la validano.
        </div>
        <div v-if="duplicateWarning" class="duplicate-desc">
          {{ duplicateWarning }}
        </div>
        <div class="result-tags">
          <span class="status wait">In validazione</span>
          <span class="status info">Rif. {{ reportRef }}</span>
        </div>
      </div>

      <div class="sheet">
        <div class="grabber"></div>
        <router-link to="/map" class="btn btn-secondary">Torna alla mappa</router-link>
        <router-link to="/reputation" class="btn btn-secondary" style="margin-top: 10px">
          Vedi le mie segnalazioni
        </router-link>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import ReportCategorySelector from "../components/ReportCategorySelector.vue";
import ReportMap from "../components/ReportMap.vue";
import { reportApi, type ReportType, type GeoPoint } from "../utils/reportApi";
import { clampPointToProvince } from "../utils/mapConfig";
import { enqueueReport } from "../utils/reportQueue";
import { loadSession } from "../utils/session";
import { ApiError } from "../utils/api";

const step = ref<1 | 2 | 3>(1);
const selectedType = ref<ReportType | undefined>(undefined);
const location = ref<GeoPoint>({ lat: 46.0679, lon: 11.1211 }); // Trento centro
const locating = ref(false);
const locError = ref<string | null>(null);

const submitting = ref(false);
const duplicateWarning = ref<string | null>(null);
const errorMessage = ref<string | null>(null);
const reportRef = ref("#SEG-2026-0481");

const categoryLabel = computed(() => {
  const map: Record<ReportType, string> = {
    slowdown: "Rallentamento",
    accident: "Incidente",
    obstacle: "Ostacolo",
    adverseWeather: "Meteo avverso",
    snowplow: "Spazzaneve in transito",
  };
  return selectedType.value ? map[selectedType.value] : "";
});

function detectLocation() {
  if (!navigator.geolocation) {
    locError.value = "Geolocalizzazione non supportata";
    return;
  }
  locating.value = true;
  locError.value = null;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      // Vincolata alla provincia: il backend rifiuta le coordinate esterne
      location.value = clampPointToProvince({
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
      });
      locating.value = false;
    },
    (err) => {
      locError.value = `Impossibile rilevare la posizione: ${err.message}`;
      locating.value = false;
    },
    { enableHighAccuracy: true, timeout: 6000 },
  );
}

onMounted(() => {
  detectLocation();
});

async function submitReport() {
  if (!selectedType.value) {
    errorMessage.value = "Seleziona una categoria per la segnalazione.";
    return;
  }

  submitting.value = true;
  errorMessage.value = null;
  duplicateWarning.value = null;

  const payload = {
    type: selectedType.value,
    location: location.value,
  };

  const session = loadSession();
  if (!session?.token) {
    errorMessage.value = "Devi essere autenticato per inviare una segnalazione.";
    submitting.value = false;
    return;
  }

  if (!navigator.onLine) {
    try {
      await enqueueReport(payload);
      reportRef.value = `#OFFLINE-${Date.now().toString().slice(-4)}`;
      step.value = 3;
    } catch {
      errorMessage.value = "Errore durante il salvataggio locale della segnalazione.";
    } finally {
      submitting.value = false;
    }
    return;
  }

  try {
    const res = await reportApi.create(session.token, payload);
    if (res.existingReportId) {
      duplicateWarning.value =
        "È stata rilevata una segnalazione simile nella stessa zona. La tua segnalazione è stata registrata come conferma correlata.";
    }
    reportRef.value = `#SEG-2026-${res.id.slice(-4).toUpperCase()}`;
    step.value = 3;
  } catch (err) {
    if (err instanceof ApiError) {
      errorMessage.value = err.message;
    } else {
      errorMessage.value = "Errore durante l'invio della segnalazione.";
    }
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.step-num {
  font-size: 12px;
  color: var(--muted);
  font-weight: 600;
}

/* Mirino e pin restano sopra la mappa e non ne intercettano il trascinamento */
.center-pin {
  z-index: 3;
  pointer-events: none;
}

.map-full {
  position: absolute;
  inset: 0;
  bottom: 0;
}

.step-content {
  padding: 16px 16px 0;
  flex: 1;
}

.step-title {
  font-size: 20px;
  font-weight: 800;
  color: var(--ink);
}

.step-subtitle {
  font-size: 13px;
  color: var(--muted);
  margin-top: 4px;
}

.bottom-action {
  padding: 16px;
  margin-top: auto;
  margin-bottom: 24px;
}

.overlay-bar {
  position: absolute;
  top: 16px;
  left: 16px;
  right: 16px;
  height: 48px;
  border-radius: 4px;
  border: 1px solid var(--line);
  padding: 0 14px;
  font-size: 15px;
  z-index: 4;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.crosshair {
  position: absolute;
  z-index: 3;
  left: 50%;
  top: 50%;
  width: 120px;
  height: 120px;
  margin: -60px 0 0 -60px;
  border-radius: 2px;
  border: 1px solid var(--primary);
  pointer-events: none;
}

.category-header {
  display: flex;
  flex-direction: column;
}

.category-title {
  font-weight: 800;
  font-size: 17px;
  color: var(--ink);
}

.category-sub {
  font-size: 13px;
  color: var(--muted);
  margin-top: 2px;
}

.touches-hint {
  text-align: center;
  font-size: 12px;
  color: var(--muted);
  margin-top: 10px;
}

.result-card {
  position: absolute;
  left: 16px;
  right: 16px;
  top: 40px;
  max-width: 500px;
  margin: 0 auto;
  padding: 16px;
  z-index: 4;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.result-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.check-icon {
  width: 24px;
  color: var(--green);
  font-weight: 800;
  font-size: 18px;
}

.result-title {
  font-weight: 800;
  font-size: 16px;
  color: var(--ink);
}

.result-desc {
  font-size: 13px;
  color: var(--muted);
  margin-top: 8px;
  line-height: 1.45;
}

.duplicate-desc {
  font-size: 12px;
  color: var(--orange);
  margin-top: 8px;
  font-weight: 600;
}

.result-tags {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}
</style>
