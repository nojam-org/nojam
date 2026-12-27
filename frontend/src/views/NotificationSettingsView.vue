<template>
  <div class="settings-container">
    <header class="settings-header">
      <router-link to="/map" class="back-link">&larr; Torna alla mappa</router-link>
      <h1>Configurazione Notifiche Avanzate</h1>
    </header>

    <div v-if="loading" class="status-msg">Caricamento impostazioni...</div>
    <div v-else-if="error" class="alert alert-error">{{ error }}</div>

    <form v-else @submit.prevent="saveSettings" class="settings-form">
      <div v-if="successMsg" class="alert alert-success">{{ successMsg }}</div>

      <!-- Canali -->
      <fieldset class="form-section">
        <legend class="section-title">Canali di recapito (AC-US011-01)</legend>
        <div class="checkbox-group">
          <label class="checkbox-label">
            <input type="checkbox" value="push" v-model="channels" />
            <span>Notifiche Push</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" value="email" v-model="channels" />
            <span>Email</span>
          </label>
        </div>
      </fieldset>

      <!-- Tipologie di evento -->
      <fieldset class="form-section">
        <legend class="section-title">Tipologie di allerta</legend>
        <div class="checkbox-group">
          <label class="checkbox-label">
            <input type="checkbox" value="roadworks" v-model="categories" />
            <span>Cantieri e chiusure stradali</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" value="weatherEmergencies" v-model="categories" />
            <span>Emergenze meteo e allerte</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" value="snowPlan" v-model="categories" />
            <span>Piano Neve e sgombero</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" value="reportOutcomes" v-model="categories" />
            <span>Esiti delle tue segnalazioni</span>
          </label>
        </div>
      </fieldset>

      <!-- Raggio di prossimità -->
      <fieldset class="form-section">
        <legend class="section-title">Raggio di prossimità</legend>
        <label for="radius-input">Ricevi avvisi entro:</label>
        <div class="range-box">
          <input
            id="radius-input"
            type="range"
            min="500"
            max="25000"
            step="500"
            v-model.number="proximityRadiusMeters"
            class="range-slider"
          />
          <span class="range-val">{{ (proximityRadiusMeters / 1000).toFixed(1) }} km</span>
        </div>
      </fieldset>

      <!-- Fasce orarie di silenzio -->
      <fieldset class="form-section">
        <legend class="section-title">Fasce di silenzio (Quiet Hours)</legend>
        <p class="section-desc">
          Durante queste ore le notifiche standard non invieranno suoni o email. <em>Le emergenze ad alta priorità verranno comunque recapitate (AC-US011-03).</em>
        </p>

        <div v-for="(qh, idx) in quietHours" :key="idx" class="quiet-row">
          <label>
            Dalle:
            <input type="time" v-model="qh.from" required class="time-input" />
          </label>
          <label>
            Alle:
            <input type="time" v-model="qh.to" required class="time-input" />
          </label>
          <button type="button" @click="removeQuietHour(idx)" class="btn-remove" aria-label="Rimuovi fascia">
            &times;
          </button>
        </div>

        <button type="button" @click="addQuietHour" class="btn btn-secondary btn-sm">
          + Aggiungi fascia oraria
        </button>
      </fieldset>

      <button type="submit" :disabled="saving" class="btn btn-primary btn-block">
        {{ saving ? "Salvataggio in corso..." : "Salva configurazione" }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import {
  notificationApi,
  type NotificationChannel,
  type NotificationCategory,
  type QuietHour,
} from "../utils/notificationApi";
import { loadSession } from "../utils/session";
import { ApiError } from "../utils/api";

const loading = ref(true);
const saving = ref(false);
const error = ref<string | null>(null);
const successMsg = ref<string | null>(null);

const channels = ref<NotificationChannel[]>(["push", "email"]);
const categories = ref<NotificationCategory[]>([
  "roadworks",
  "weatherEmergencies",
  "snowPlan",
  "reportOutcomes",
]);
const proximityRadiusMeters = ref(5000);
const quietHours = ref<QuietHour[]>([{ from: "22:00", to: "07:00" }]);

onMounted(async () => {
  const session = loadSession();
  if (!session?.token) {
    error.value = "Devi essere autenticato per configurare le notifiche.";
    loading.value = false;
    return;
  }

  try {
    const s = await notificationApi.getSettings(session.token);
    channels.value = s.channels ?? ["push", "email"];
    categories.value = s.categories ?? ["roadworks", "weatherEmergencies", "snowPlan", "reportOutcomes"];
    proximityRadiusMeters.value = s.proximityRadiusMeters ?? 5000;
    quietHours.value = s.quietHours ?? [{ from: "22:00", to: "07:00" }];
  } catch (err: any) {
    error.value = err.message || "Errore durante il caricamento delle impostazioni.";
  } finally {
    loading.value = false;
  }
});

function addQuietHour() {
  quietHours.value.push({ from: "23:00", to: "06:00" });
}

function removeQuietHour(index: number) {
  quietHours.value.splice(index, 1);
}

async function saveSettings() {
  const session = loadSession();
  if (!session?.token) return;

  saving.value = true;
  error.value = null;
  successMsg.value = null;

  try {
    await notificationApi.updateSettings(session.token, {
      channels: channels.value,
      categories: categories.value,
      proximityRadiusMeters: proximityRadiusMeters.value,
      quietHours: quietHours.value,
    });
    successMsg.value = "Configurazione salvata con successo!";
  } catch (err: any) {
    if (err instanceof ApiError) {
      error.value = err.message;
    } else {
      error.value = "Errore durante il salvataggio delle impostazioni.";
    }
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.settings-container {
  max-width: 650px;
  margin: 0 auto;
  padding: 16px;
  font-family: sans-serif;
}

.settings-header {
  margin-bottom: 20px;
}

.back-link {
  color: #0066cc;
  text-decoration: none;
  font-size: 0.95rem;
}

.form-section {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 18px;
  background: #fff;
}

.section-title {
  font-weight: 600;
  font-size: 1.05rem;
  margin-bottom: 8px;
}

.section-desc {
  font-size: 0.88rem;
  color: #555;
  margin-bottom: 12px;
}

.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.95rem;
  cursor: pointer;
}

.range-box {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 8px;
}

.range-slider {
  flex: 1;
}

.range-val {
  font-weight: bold;
  font-size: 1rem;
  min-width: 60px;
}

.quiet-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.time-input {
  padding: 6px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.btn-remove {
  background: none;
  border: none;
  color: #cc0000;
  font-size: 1.4rem;
  cursor: pointer;
}

.btn {
  padding: 10px 16px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  display: inline-block;
  text-align: center;
}

.btn-primary {
  background: #0066cc;
  color: white;
}

.btn-secondary {
  background: #eee;
  color: #333;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 0.85rem;
}

.btn-block {
  width: 100%;
}

.alert {
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 16px;
}

.alert-success {
  background: #e6f7e6;
  color: #1a661a;
  border: 1px solid #b3e6b3;
}

.alert-error {
  background: #ffe6e6;
  color: #cc0000;
  border: 1px solid #ffb3b3;
}
</style>
