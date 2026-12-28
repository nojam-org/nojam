<template>
  <div class="screen notif-screen" style="padding-bottom: 40px">
    <div class="appbar">
      <router-link to="/map" class="back" aria-label="Indietro">←</router-link>
      <span>Notifiche e preferenze</span>
      <span class="spacer"></span>
      <button
        type="button"
        class="bell-btn"
        @click="showNotificationCenter = !showNotificationCenter"
        aria-label="Centro Notifiche"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
      </button>
    </div>

    <div v-if="loading" style="padding: 24px 16px; color: var(--muted); font-size: 14px">
      Caricamento impostazioni...
    </div>
    <div v-else-if="error" style="padding: 16px; color: var(--red); font-size: 14px">
      {{ error }}
    </div>

    <div v-else style="padding: 0 16px; overflow: hidden">
      <div v-if="successMsg" class="save-toast">
        {{ successMsg }}
      </div>

      <!-- Canali di recapito -->
      <div class="section-title" style="margin-top: 12px">Canali di recapito</div>
      <div class="card" style="padding: 4px 14px">
        <div class="row">
          <div class="grow">
            <div class="title">Notifiche push</div>
            <div class="sub">Sul dispositivo</div>
          </div>
          <div
            class="toggle"
            :class="{ off: !channels.includes('push') }"
            role="switch"
            :aria-checked="channels.includes('push')"
            tabindex="0"
            @click="toggleChannel('push')"
            @keydown.space.prevent="toggleChannel('push')"
          ></div>
        </div>
        <div class="row">
          <div class="grow">
            <div class="title">Email</div>
            <div class="sub">Per allerte non urgenti e riepilogo settimanale</div>
          </div>
          <div
            class="toggle"
            :class="{ off: !channels.includes('email') }"
            role="switch"
            :aria-checked="channels.includes('email')"
            tabindex="0"
            @click="toggleChannel('email')"
            @keydown.space.prevent="toggleChannel('email')"
          ></div>
        </div>
      </div>

      <!-- Tipi di avviso -->
      <div class="section-title">Tipi di avviso</div>
      <div class="card" style="padding: 4px 14px">
        <div class="row">
          <div class="grow">
            <div class="title">Cantieri sui miei percorsi</div>
            <div class="sub">Preavviso prima della partenza</div>
          </div>
          <div
            class="toggle"
            :class="{ off: !categories.includes('roadworks') }"
            role="switch"
            :aria-checked="categories.includes('roadworks')"
            tabindex="0"
            @click="toggleCategory('roadworks')"
            @keydown.space.prevent="toggleCategory('roadworks')"
          ></div>
        </div>
        <div class="row">
          <div class="grow">
            <div class="title">Piano neve</div>
            <div class="sub">Tratte nella zona dei tuoi luoghi salvati</div>
          </div>
          <div
            class="toggle"
            :class="{ off: !categories.includes('snowPlan') }"
            role="switch"
            :aria-checked="categories.includes('snowPlan')"
            tabindex="0"
            @click="toggleCategory('snowPlan')"
            @keydown.space.prevent="toggleCategory('snowPlan')"
          ></div>
        </div>
        <div class="row">
          <div class="grow">
            <div class="title">Emergenze viabilità</div>
            <div class="sub">Sempre recapitate, anche in silenzio</div>
          </div>
          <span class="status info">Sempre attive</span>
        </div>
        <div class="row">
          <div class="grow">
            <div class="title">Esito delle mie segnalazioni</div>
          </div>
          <div
            class="toggle"
            :class="{ off: !categories.includes('reportOutcomes') }"
            role="switch"
            :aria-checked="categories.includes('reportOutcomes')"
            tabindex="0"
            @click="toggleCategory('reportOutcomes')"
            @keydown.space.prevent="toggleCategory('reportOutcomes')"
          ></div>
        </div>
      </div>

      <!-- Raggio di prossimità -->
      <div class="section-title">Raggio di prossimità</div>
      <div class="card" style="padding: 16px">
        <div style="display: flex; justify-content: space-between; font-size: 13px; color: var(--muted)">
          <span>500 m</span>
          <span style="font-weight: 800; color: var(--primary-dark); font-size: 16px">
            {{ (proximityRadiusMeters / 1000).toFixed(0) }} km
          </span>
          <span>10 km</span>
        </div>
        <div style="position: relative; height: 6px; border-radius: 2px; background: #E3E9EF; margin: 14px 0 4px">
          <div
            :style="{ width: Math.min(100, (proximityRadiusMeters / 10000) * 100) + '%' }"
            style="position: absolute; left: 0; height: 100%; border-radius: 2px; background: var(--primary)"
          ></div>
          <input
            type="range"
            min="500"
            max="10000"
            step="500"
            v-model.number="proximityRadiusMeters"
            class="styled-slider"
            aria-label="Raggio di prossimità"
          />
        </div>
      </div>

      <!-- Silenzio notturno -->
      <div class="section-title">Silenzio notturno</div>
      <div class="card" style="padding: 4px 14px">
        <div class="row">
          <div class="grow">
            <div class="title">Fascia di silenzio</div>
            <div class="sub">22:00 – 07:00 · le emergenze la superano</div>
          </div>
          <div
            class="toggle"
            :class="{ off: quietHoursEnabled === false }"
            role="switch"
            :aria-checked="quietHoursEnabled"
            tabindex="0"
            @click="toggleQuietHours"
            @keydown.space.prevent="toggleQuietHours"
          ></div>
        </div>
        <div class="row" style="padding: 12px 0">
          <div class="grow"><div class="title">Sospendi le notifiche non critiche</div></div>
          <div class="chips">
            <span
              class="chip"
              :class="{ on: suspensionHours === 1 }"
              @click="setSuspension(1)"
            >
              1 ora
            </span>
            <span
              class="chip"
              :class="{ on: suspensionHours === 8 }"
              @click="setSuspension(8)"
            >
              8 ore
            </span>
          </div>
        </div>
      </div>

      <!-- Lingua -->
      <div class="section-title">Lingua</div>
      <div class="chips">
        <span
          class="chip"
          :class="{ on: selectedLanguage === 'it' }"
          @click="selectedLanguage = 'it'"
        >
          Italiano
        </span>
        <span
          class="chip"
          :class="{ on: selectedLanguage === 'en' }"
          @click="selectedLanguage = 'en'"
        >
          English
        </span>
        <span
          class="chip"
          :class="{ on: selectedLanguage === 'de' }"
          @click="selectedLanguage = 'de'"
        >
          Deutsch
        </span>
      </div>
      <div class="hint" style="margin-top: 8px">
        Il cambio è immediato e si applica anche ai messaggi di sistema.
      </div>

      <button
        type="button"
        class="btn btn-primary"
        style="margin-top: 20px"
        :disabled="saving"
        @click="saveSettings"
      >
        {{ saving ? "Salvataggio in corso..." : "Salva configurazione" }}
      </button>
    </div>

    <!-- Centro Notifiche Drawer -->
    <div v-if="showNotificationCenter" class="modal-backdrop" @click.self="showNotificationCenter = false">
      <NotificationCenter @close="showNotificationCenter = false" />
    </div>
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
import NotificationCenter from "../components/NotificationCenter.vue";
import { loadSession } from "../utils/session";
import { ApiError } from "../utils/api";

const loading = ref(true);
const saving = ref(false);
const error = ref<string | null>(null);
const successMsg = ref<string | null>(null);
const showNotificationCenter = ref(false);

const channels = ref<NotificationChannel[]>(["push", "email"]);
const categories = ref<NotificationCategory[]>([
  "roadworks",
  "weatherEmergencies",
  "snowPlan",
  "reportOutcomes",
]);
const proximityRadiusMeters = ref(2000);
const quietHours = ref<QuietHour[]>([{ from: "22:00", to: "07:00" }]);
const quietHoursEnabled = ref(true);
const suspensionHours = ref<number | null>(null);
const selectedLanguage = ref("it");

function toggleChannel(ch: NotificationChannel) {
  if (channels.value.includes(ch)) {
    channels.value = channels.value.filter((c) => c !== ch);
  } else {
    channels.value.push(ch);
  }
}

function toggleCategory(cat: NotificationCategory) {
  if (categories.value.includes(cat)) {
    categories.value = categories.value.filter((c) => c !== cat);
  } else {
    categories.value.push(cat);
  }
}

function toggleQuietHours() {
  quietHoursEnabled.value = !quietHoursEnabled.value;
  if (!quietHoursEnabled.value) {
    quietHours.value = [];
  } else {
    quietHours.value = [{ from: "22:00", to: "07:00" }];
  }
}

function setSuspension(hours: number) {
  if (suspensionHours.value === hours) {
    suspensionHours.value = null;
  } else {
    suspensionHours.value = hours;
  }
}

async function saveSettings() {
  const session = loadSession();
  if (!session?.token) {
    error.value = "Accesso richiesto per modificare le impostazioni.";
    return;
  }

  saving.value = true;
  error.value = null;
  successMsg.value = null;

  let suspendedUntil: string | undefined = undefined;
  if (suspensionHours.value) {
    suspendedUntil = new Date(Date.now() + suspensionHours.value * 3600 * 1000).toISOString();
  }

  try {
    await notificationApi.updateSettings(session.token, {
      channels: channels.value,
      categories: categories.value,
      proximityRadiusMeters: proximityRadiusMeters.value,
      quietHours: quietHoursEnabled.value ? quietHours.value : [],
      suspendedUntil,
    });
    successMsg.value = "Configurazione salvata con successo!";
    setTimeout(() => {
      successMsg.value = null;
    }, 3000);
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : "Errore durante il salvataggio.";
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  const session = loadSession();
  if (!session?.token) {
    error.value = "Sessione non valida. Effettua l'accesso.";
    loading.value = false;
    return;
  }

  try {
    const settings = await notificationApi.getSettings(session.token);
    if (settings.channels) channels.value = settings.channels;
    if (settings.categories) categories.value = settings.categories;
    if (settings.proximityRadiusMeters !== undefined) {
      proximityRadiusMeters.value = settings.proximityRadiusMeters;
    }
    if (settings.quietHours && settings.quietHours.length > 0) {
      quietHours.value = settings.quietHours;
      quietHoursEnabled.value = true;
    } else {
      quietHoursEnabled.value = false;
    }
  } catch (err: any) {
    error.value = err.message || "Impossibile caricare le impostazioni.";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.bell-btn {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 4px;
}

.save-toast {
  background: #e8f5e9;
  color: var(--green);
  border: 1px solid #c8e6c9;
  padding: 10px 14px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  margin-top: 12px;
}

.styled-slider {
  position: absolute;
  inset: -10px 0;
  width: 100%;
  height: 26px;
  opacity: 0;
  cursor: pointer;
  margin: 0;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  padding: 16px;
}
</style>
