<template>
  <div class="report-container">
    <header class="report-header">
      <router-link to="/map" class="back-link">&larr; Torna alla mappa</router-link>
      <h1>Invia Segnalazione in Tempo Reale</h1>
    </header>

    <div v-if="successMessage" class="alert alert-success">
      <p>{{ successMessage }}</p>
      <router-link to="/map" class="btn btn-primary">Vai alla mappa</router-link>
    </div>

    <div v-if="duplicateWarning" class="alert alert-warning">
      <p>{{ duplicateWarning }}</p>
    </div>

    <div v-if="errorMessage" class="alert alert-error">
      <p>{{ errorMessage }}</p>
    </div>

    <form v-if="!successMessage" @submit.prevent="submitReport" class="report-form">
      <fieldset class="form-section">
        <legend class="section-title">1. Seleziona la categoria (obbligatorio)</legend>
        <ReportCategorySelector v-model="selectedType" />
      </fieldset>

      <fieldset class="form-section">
        <legend class="section-title">2. Posizione rilevata</legend>
        <div class="location-status">
          <p v-if="locating">Rilevamento posizione GPS in corso...</p>
          <p v-else-if="locError" class="loc-warning">{{ locError }}</p>
          <p v-else class="loc-ok">Posizione rilevata automaticamente.</p>
        </div>

        <div class="coords-inputs">
          <label>
            Latitudine:
            <input
              type="number"
              step="0.0001"
              v-model.number="location.lat"
              required
              class="form-control"
            />
          </label>
          <label>
            Longitudine:
            <input
              type="number"
              step="0.0001"
              v-model.number="location.lon"
              required
              class="form-control"
            />
          </label>
          <button type="button" @click="detectLocation" class="btn btn-secondary btn-sm">
            Rileva GPS
          </button>
        </div>
      </fieldset>

      <fieldset class="form-section">
        <legend class="section-title">3. Dettagli facoltativi</legend>
        <label for="report-comment">Commento:</label>
        <textarea
          id="report-comment"
          v-model="comment"
          placeholder="Aggiungi una descrizione utile..."
          rows="2"
          class="form-control"
        ></textarea>
      </fieldset>

      <button
        type="submit"
        :disabled="submitting || !selectedType"
        class="btn btn-primary btn-block submit-btn"
      >
        {{ submitting ? "Invio in corso..." : "Invia Segnalazione (3 tocchi)" }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import ReportCategorySelector from "../components/ReportCategorySelector.vue";
import { reportApi, type ReportType, type GeoPoint } from "../utils/reportApi";
import { enqueueReport } from "../utils/reportQueue";
import { loadSession } from "../utils/session";
import { ApiError } from "../utils/api";

const selectedType = ref<ReportType | undefined>(undefined);
const location = ref<GeoPoint>({ lat: 46.0679, lon: 11.1211 }); // Trento default
const comment = ref("");
const locating = ref(false);
const locError = ref<string | null>(null);

const submitting = ref(false);
const successMessage = ref<string | null>(null);
const duplicateWarning = ref<string | null>(null);
const errorMessage = ref<string | null>(null);

function detectLocation() {
  if (!navigator.geolocation) {
    locError.value = "Geolocalizzazione non supportata dal dispositivo";
    return;
  }
  locating.value = true;
  locError.value = null;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      location.value = {
        lat: Number(pos.coords.latitude.toFixed(5)),
        lon: Number(pos.coords.longitude.toFixed(5)),
      };
      locating.value = false;
    },
    (err) => {
      locError.value = `Impossibile rilevare la posizione: ${err.message}. Puoi inserire o modificare i valori manualmente.`;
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
    comment: comment.value.trim() || undefined,
  };

  const session = loadSession();
  if (!session?.token) {
    errorMessage.value = "Devi essere autenticato per inviare una segnalazione.";
    submitting.value = false;
    return;
  }

  // Check if offline
  if (!navigator.onLine) {
    try {
      await enqueueReport(payload);
      successMessage.value =
        "Sei offline: la segnalazione è stata salvata in locale e verrà trasmessa non appena tornerà la connessione.";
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
    successMessage.value = "Segnalazione inviata con successo! Visibile sulla mappa in tempo reale.";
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
.report-container {
  max-width: 600px;
  margin: 0 auto;
  padding: 16px;
  font-family: sans-serif;
}

.report-header {
  margin-bottom: 20px;
}

.back-link {
  color: #0066cc;
  text-decoration: none;
  font-size: 0.95rem;
}

.section-title {
  font-weight: 600;
  font-size: 1.05rem;
  margin-bottom: 8px;
}

.form-section {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 14px;
  margin-bottom: 16px;
  background: #fff;
}

.coords-inputs {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-end;
  margin-top: 8px;
}

.form-control {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
}

.location-status {
  font-size: 0.9rem;
  margin-bottom: 6px;
}

.loc-warning {
  color: #b35900;
}

.loc-ok {
  color: #1a7a1a;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  text-decoration: none;
  display: inline-block;
  text-align: center;
}

.btn-primary {
  background: #0066cc;
  color: white;
}

.btn-secondary {
  background: #e6e6e6;
  color: #333;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 0.85rem;
}

.btn-block {
  width: 100%;
}

.submit-btn {
  padding: 14px;
  font-size: 1.1rem;
}

.alert {
  padding: 12px 16px;
  border-radius: 6px;
  margin-bottom: 16px;
}

.alert-success {
  background: #e6f7e6;
  color: #1a661a;
  border: 1px solid #b3e6b3;
}

.alert-warning {
  background: #fff8e6;
  color: #8a6600;
  border: 1px solid #ffe699;
}

.alert-error {
  background: #ffe6e6;
  color: #cc0000;
  border: 1px solid #ffb3b3;
}
</style>
