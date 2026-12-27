<template>
  <div class="reputation-container">
    <header class="reputation-header">
      <router-link to="/map" class="back-link">&larr; Torna alla mappa</router-link>
      <h1>Punteggio di Reputazione e Badge</h1>
    </header>

    <div v-if="loading" class="status-msg">Caricamento profilo e reputazione...</div>
    <div v-else-if="error" class="alert alert-error">{{ error }}</div>

    <div v-else>
      <!-- Score & Level Card -->
      <section class="score-card">
        <div class="score-circle">
          <span class="score-num">{{ reputation?.score ?? 100 }}</span>
          <span class="score-label">Punti</span>
        </div>
        <div class="score-info">
          <h2>Livello: <span class="badge-level">{{ reputation?.level ?? "Esploratore" }}</span></h2>
          <p class="score-desc">
            Ogni segnalazione confermata dalla community o dai dati ufficiali accresce la tua reputazione.
          </p>
        </div>
      </section>

      <!-- Badges Section -->
      <section class="section-box">
        <h3>Badge Sbloccati (Gamification)</h3>
        <div class="badges-grid">
          <div
            v-for="b in reputation?.badges"
            :key="b.name"
            class="badge-item"
            :class="{ unlocked: b.unlocked, locked: !b.unlocked }"
          >
            <span class="badge-icon" aria-hidden="true">
              <svg v-if="b.unlocked" viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
                <path d="M4 22h16"/>
                <path d="M10 14.66V17c0 .55-.45 1-1 1H7.5c-.55 0-1 .45-1 1v1c0 .55.45 1 1 1h9c.55 0 1-.45 1-1v-1c0-.55-.45-1-1-1H15c-.55 0-1-.45-1-1v-2.34"/>
                <path d="M18 4H6v5.5a6 6 0 0 0 12 0V4Z"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </span>
            <span class="badge-name">{{ b.name }}</span>
            <span class="badge-status">{{ b.unlocked ? "Sbloccato" : "Da sbloccare" }}</span>
          </div>
        </div>
      </section>

      <!-- Reports History Section -->
      <section class="section-box">
        <h3>Storico delle tue segnalazioni</h3>
        <div v-if="myReports.length === 0" class="empty-msg">
          Non hai ancora inviato segnalazioni. Invia una segnalazione per iniziare a guadagnare reputazione!
        </div>
        <ul v-else class="reports-list">
          <li v-for="rep in myReports" :key="rep.id" class="report-item">
            <div class="report-main">
              <strong class="report-type">{{ formatType(rep.type) }}</strong>
              <span class="report-date">{{ formatDate(rep.createdAt) }}</span>
            </div>
            <div class="report-details">
              <span class="status-badge" :class="'status-' + rep.status">
                {{ formatStatus(rep.status) }}
              </span>
              <span class="report-meta">Affidabilità: {{ Math.round((rep.reliabilityIndex ?? 0.5) * 100) }}%</span>
              <span class="report-meta">Impatto: {{ rep.communityImpact ?? "medio" }}</span>
              <span v-if="rep.reputationChange !== undefined" class="rep-change" :class="{ positive: rep.reputationChange > 0, negative: rep.reputationChange < 0 }">
                {{ rep.reputationChange > 0 ? '+' + rep.reputationChange : rep.reputationChange }} punti
              </span>
            </div>
            <p v-if="rep.comment" class="report-comment">"{{ rep.comment }}"</p>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { reputationApi, type Reputation } from "../utils/reputationApi";
import { reportApi, type Report } from "../utils/reportApi";
import { loadSession } from "../utils/session";

const loading = ref(true);
const error = ref<string | null>(null);
const reputation = ref<Reputation | null>(null);
const myReports = ref<Report[]>([]);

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

function formatStatus(status: string): string {
  const map: Record<string, string> = {
    inValidation: "In validazione",
    confirmed: "Confermata",
    expired: "Decaduta",
    refuted: "Smentita",
  };
  return map[status] ?? status;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("it-IT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

onMounted(async () => {
  const session = loadSession();
  if (!session?.token) {
    error.value = "Sessione non valida o scaduta. Effettua l'accesso.";
    loading.value = false;
    return;
  }

  try {
    const [repData, reportsData] = await Promise.all([
      reputationApi.getMyReputation(session.token),
      reportApi.getMyReports(session.token),
    ]);
    reputation.value = repData;
    myReports.value = reportsData;
  } catch (err: any) {
    error.value = err.message || "Errore durante il recupero dei dati di reputazione.";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.reputation-container {
  max-width: 700px;
  margin: 0 auto;
  padding: 16px;
  font-family: sans-serif;
}

.reputation-header {
  margin-bottom: 20px;
}

.back-link {
  color: #0066cc;
  text-decoration: none;
  font-size: 0.95rem;
}

.score-card {
  display: flex;
  align-items: center;
  gap: 20px;
  background: #f0f7ff;
  border: 1px solid #cce0ff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
}

.score-circle {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 90px;
  height: 90px;
  background: #0066cc;
  color: white;
  border-radius: 50%;
  flex-shrink: 0;
}

.score-num {
  font-size: 1.8rem;
  font-weight: bold;
}

.score-label {
  font-size: 0.75rem;
  text-transform: uppercase;
}

.badge-level {
  color: #0066cc;
}

.section-box {
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 18px;
  margin-bottom: 24px;
}

.badges-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
  margin-top: 12px;
}

.badge-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 14px 10px;
  border-radius: 8px;
  border: 1px solid #eee;
  text-align: center;
}

.badge-item.unlocked {
  background: #fcf8e3;
  border-color: #faebcc;
  color: #8a6d3b;
}

.badge-item.locked {
  background: #f9f9f9;
  border-color: #e5e5e5;
  color: #888;
  opacity: 0.75;
}

.badge-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
  color: currentColor;
}

.badge-name {
  font-weight: bold;
  font-size: 0.9rem;
}

.badge-status {
  font-size: 0.75rem;
  margin-top: 4px;
}

.reports-list {
  list-style: none;
  padding: 0;
  margin: 12px 0 0;
}

.report-item {
  padding: 12px;
  border-bottom: 1px solid #eee;
}

.report-item:last-child {
  border-bottom: none;
}

.report-main {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
}

.report-date {
  font-size: 0.85rem;
  color: #666;
}

.report-details {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  font-size: 0.85rem;
}

.status-badge {
  padding: 3px 8px;
  border-radius: 4px;
  font-weight: bold;
  font-size: 0.75rem;
}

.status-inValidation {
  background: #fff3cd;
  color: #856404;
}

.status-confirmed {
  background: #d4edda;
  color: #155724;
}

.status-expired {
  background: #e2e3e5;
  color: #383d41;
}

.status-refuted {
  background: #f8d7da;
  color: #721c24;
}

.rep-change {
  font-weight: bold;
}

.rep-change.positive {
  color: #28a745;
}

.rep-change.negative {
  color: #dc3545;
}

.report-comment {
  margin: 6px 0 0;
  font-style: italic;
  font-size: 0.9rem;
  color: #555;
}

.empty-msg {
  color: #666;
  font-size: 0.95rem;
  margin-top: 8px;
}

.alert-error {
  background: #f8d7da;
  color: #721c24;
  padding: 12px;
  border-radius: 6px;
}
</style>
