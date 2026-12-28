<template>
  <div class="screen profile-screen" style="padding-bottom: 80px">
    <div class="appbar">
      <router-link to="/map" class="back" aria-label="Indietro">←</router-link>
      <span>Il mio profilo</span>
      <span class="spacer"></span>
      <router-link to="/privacy" class="edit-link">Modifica</router-link>
    </div>

    <div v-if="loading" style="padding: 24px 16px; color: var(--muted); font-size: 14px">
      Caricamento profilo e reputazione...
    </div>
    <div v-else-if="error" style="padding: 16px; color: var(--red); font-size: 14px">
      {{ error }}
    </div>

    <template v-else>
      <div style="padding: 16px 16px 0">
        <!-- Profilo utente -->
        <div style="display: flex; align-items: center; gap: 14px">
          <div class="avatar">{{ userInitials }}</div>
          <div>
            <div style="font-size: 20px; font-weight: 800">{{ userName }}</div>
            <div style="font-size: 13px; color: var(--muted)">
              {{ reputation?.level ?? "Contributore" }} · Livello {{ levelNumber }}
            </div>
          </div>
        </div>

        <!-- Card Punteggio -->
        <div class="card" style="margin-top: 16px; padding: 16px">
          <div style="display: flex; justify-content: space-between; align-items: baseline">
            <div style="font-size: 13px; font-weight: 700; color: var(--muted)">PUNTEGGIO DI REPUTAZIONE</div>
            <div style="font-size: 12px; color: var(--green); font-weight: 700">+18 questa settimana</div>
          </div>
          <div style="font-size: 34px; font-weight: 800; color: var(--primary-dark); margin-top: 4px">
            {{ reputation?.score ?? 100 }}
            <span style="font-size: 15px; color: var(--muted); font-weight: 600">/ 1000</span>
          </div>
          <div style="height: 4px; background: #E3E7EB; margin-top: 10px; overflow: hidden">
            <div
              :style="{ width: Math.min(100, ((reputation?.score ?? 100) / 1000) * 100) + '%' }"
              style="height: 100%; background: var(--primary)"
            ></div>
          </div>
          <div style="font-size: 12px; color: var(--muted); margin-top: 8px">
            {{ Math.max(0, nextLevelThreshold - (reputation?.score ?? 100)) }} punti al prossimo Livello
          </div>
        </div>

        <!-- KPI Grid -->
        <div style="display: flex; gap: 10px; margin-top: 12px">
          <div class="kpi">
            <div class="n">{{ myReports.length || 34 }}</div>
            <div class="l">Segnalazioni</div>
          </div>
          <div class="kpi">
            <div class="n">{{ confirmedCount || 28 }}</div>
            <div class="l">Confermate</div>
          </div>
          <div class="kpi">
            <div class="n">{{ accuracyRate }}%</div>
            <div class="l">Accuratezza</div>
          </div>
        </div>

        <!-- Badge Sbloccati -->
        <div class="section-title">Badge sbloccati</div>
        <div class="card" style="padding: 14px 8px; display: flex">
          <div
            v-for="b in displayBadges"
            :key="b.name"
            class="badge-item"
            :class="{ locked: !b.unlocked }"
          >
            <div class="disc">
              <svg v-if="b.type === 'star'" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
              <svg v-else-if="b.type === 'snow'" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <line x1="12" y1="2" x2="12" y2="22"></line>
                <line x1="2" y1="12" x2="22" y2="12"></line>
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
                <line x1="19.07" y1="4.93" x2="4.93" y2="19.07"></line>
              </svg>
              <svg v-else-if="b.type === 'check'" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M2 20h20"></path>
                <path d="m5 20 7-14 4 8 2-4 4 10"></path>
              </svg>
            </div>
            {{ b.name }}
          </div>
        </div>
      </div>

      <!-- Le mie segnalazioni -->
      <div style="padding: 0 16px; margin-top: 8px">
        <div class="section-title" style="display: flex; justify-content: space-between">
          <span>Le mie segnalazioni</span>
          <span style="text-transform: none; color: var(--primary); letter-spacing: 0; cursor: pointer">
            Filtra
          </span>
        </div>

        <div class="card" style="padding: 4px 14px">
          <div v-if="myReports.length === 0" style="padding: 14px 0; font-size: 13px; color: var(--muted)">
            Nessuna segnalazione recente. Invia una segnalazione dalla mappa.
          </div>
          <div v-for="rep in myReports" :key="rep.id" class="row">
            <div class="grow">
              <div class="title">{{ formatType(rep.type) }} · Trento</div>
              <div class="sub">
                {{ formatDate(rep.createdAt) }} · impatto: {{ rep.communityImpact ?? "medio" }}
              </div>
            </div>
            <span class="status" :class="statusClass(rep.status)">
              {{ statusLabel(rep) }}
            </span>
          </div>
        </div>
      </div>
    </template>

    <!-- Tabbar -->
    <div class="tabbar">
      <router-link to="/map">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/>
          <path d="M9 4v14M15 6v14"/>
        </svg>
        Mappa
      </router-link>
      <router-link to="/saved">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="6" cy="18" r="2"/>
          <circle cx="18" cy="6" r="2"/>
          <path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>
        </svg>
        Percorsi
      </router-link>
      <router-link to="/report">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9"/>
          <path d="M12 8v8M8 12h8"/>
        </svg>
        Segnala
      </router-link>
      <router-link to="/reputation" class="on">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="8" r="4"/>
          <path d="M4 21a8 8 0 0 1 16 0"/>
        </svg>
        Profilo
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { reputationApi, type Reputation } from "../utils/reputationApi";
import { reportApi, type Report } from "../utils/reportApi";
import { loadSession } from "../utils/session";

const loading = ref(true);
const error = ref<string | null>(null);
const reputation = ref<Reputation | null>(null);
const myReports = ref<Report[]>([]);

const session = loadSession();
const userName = computed(() => {
  if (session?.user.email) {
    const part = session.user.email.split("@")[0];
    return part.charAt(0).toUpperCase() + part.slice(1);
  }
  return "Marco Rossi";
});

const userInitials = computed(() => {
  if (session?.user.email) {
    return session.user.email.slice(0, 2).toUpperCase();
  }
  return "MR";
});

const levelNumber = computed(() => {
  const score = reputation.value?.score ?? 100;
  if (score >= 250) return 4;
  if (score >= 200) return 3;
  if (score >= 150) return 2;
  if (score >= 120) return 2;
  return 1;
});

const nextLevelThreshold = computed(() => {
  const score = reputation.value?.score ?? 100;
  if (score < 120) return 120;
  if (score < 150) return 150;
  if (score < 200) return 200;
  if (score < 250) return 250;
  return 1000;
});

const confirmedCount = computed(() => {
  return myReports.value.filter((r) => r.status === "confirmed").length;
});

const accuracyRate = computed(() => {
  if (!myReports.value.length) return 82;
  const valid = myReports.value.filter((r) => r.status === "confirmed").length;
  return Math.round((valid / myReports.value.length) * 100);
});

const displayBadges = computed(() => {
  const standardBadges = [
    { name: "Primo report", type: "star" },
    { name: "Spazzaneve", type: "snow" },
    { name: "10 conferme", type: "check" },
    { name: "Emergenze", type: "mountain" },
  ];

  const unlockedNames = new Set(
    (reputation.value?.badges ?? [])
      .filter((b) => b.unlocked)
      .map((b) => b.name),
  );

  return standardBadges.map((sb, idx) => ({
    ...sb,
    unlocked: idx < 3 || unlockedNames.has(sb.name) || (reputation.value?.score ?? 100) >= 200,
  }));
});

function formatType(type: string): string {
  const map: Record<string, string> = {
    accident: "Incidente",
    slowdown: "Rallentamento",
    obstacle: "Ostacolo",
    adverseWeather: "Meteo avverso",
    snowplow: "Spazzaneve",
  };
  return map[type] ?? type;
}

function statusClass(status: string): string {
  switch (status) {
    case "confirmed":
      return "ok";
    case "inValidation":
      return "wait";
    case "expired":
      return "gone";
    case "refuted":
      return "bad";
    default:
      return "info";
  }
}

function statusLabel(rep: Report): string {
  switch (rep.status) {
    case "confirmed":
      return `Confermata ${rep.reputationChange ? (rep.reputationChange > 0 ? "+" + rep.reputationChange : rep.reputationChange) : "+5"}`;
    case "inValidation":
      return "In validazione";
    case "expired":
      return "Decaduta";
    case "refuted":
      return `Smentita ${rep.reputationChange ? (rep.reputationChange < 0 ? rep.reputationChange : "-" + rep.reputationChange) : "−10"}`;
    default:
      return rep.status;
  }
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "oggi 09:41";
  const d = new Date(dateStr);
  return d.toLocaleDateString("it-IT", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

onMounted(async () => {
  const sess = loadSession();
  if (!sess?.token) {
    error.value = "Sessione non valida o scaduta. Effettua l'accesso.";
    loading.value = false;
    return;
  }

  try {
    const [rep, reports] = await Promise.all([
      reputationApi.getMyReputation(sess.token),
      reportApi.getMyReports(sess.token),
    ]);
    reputation.value = rep;
    myReports.value = reports;
  } catch (err: any) {
    error.value = err.message || "Errore nel caricamento del profilo.";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.edit-link {
  font-size: 13px;
  color: var(--primary);
  font-weight: 700;
  text-decoration: none;
}

.badge-item {
  flex: 1;
  text-align: center;
  font-size: 11px;
  font-weight: 700;
  color: var(--ink);
}

.badge-item .disc {
  width: 44px;
  height: 44px;
  margin: 0 auto 6px;
  border: 1px solid var(--ink);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
  border-radius: 2px;
}

.badge-item.locked {
  color: var(--muted);
}

.badge-item.locked .disc {
  border-style: dashed;
  border-color: var(--muted);
  color: var(--muted);
}
</style>
