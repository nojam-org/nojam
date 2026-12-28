<template>
  <div class="notification-center">
    <div class="nc-header">
      <div style="font-weight: 800; font-size: 16px">Centro Notifiche</div>
      <button type="button" @click="$emit('close')" class="nc-close" aria-label="Chiudi">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>

    <div v-if="loading" class="nc-status">Caricamento notifiche...</div>
    <div v-else-if="error" class="nc-alert">{{ error }}</div>
    <div v-else-if="notifications.length === 0" class="nc-empty">
      Non ci sono notifiche al momento.
    </div>

    <ul v-else class="nc-list">
      <li
        v-for="n in notifications"
        :key="n.id"
        class="nc-item"
        :class="{ unread: !n.read, emergency: n.priority === 'emergency' || n.priority === 'high' }"
      >
        <div class="nc-item-head">
          <span class="status" :class="n.priority === 'emergency' ? 'bad' : n.priority === 'high' ? 'wait' : 'info'">
            <svg v-if="n.priority === 'emergency'" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <svg v-else-if="n.priority === 'high'" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <svg v-else-if="n.priority === 'medium' || !n.priority" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="16" x2="12" y2="12"/>
              <line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>
            <span>{{ formatPriority(n.priority) }}</span>
          </span>
          <span class="nc-date">{{ formatDate(n.createdAt) }}</span>
        </div>
        <div v-if="n.title" class="nc-title">{{ n.title }}</div>
        <div class="nc-message">{{ n.message }}</div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { notificationApi, type InAppNotification } from "../utils/notificationApi";
import { loadSession } from "../utils/session";

defineEmits<{
  (e: "close"): void;
}>();

const notifications = ref<InAppNotification[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

function formatPriority(priority?: string): string {
  switch (priority) {
    case "emergency":
      return "Emergenza";
    case "high":
      return "Alta";
    case "medium":
      return "Informativa";
    case "low":
      return "Bassa";
    default:
      return "Notifica";
  }
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("it-IT", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

onMounted(async () => {
  const session = loadSession();
  if (!session?.token) {
    error.value = "Accesso richiesto per visualizzare le notifiche.";
    loading.value = false;
    return;
  }

  try {
    notifications.value = await notificationApi.listNotifications(session.token);
  } catch (err: any) {
    error.value = err.message || "Impossibile recuperare le notifiche.";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.notification-center {
  background: var(--card);
  border-radius: 2px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  max-width: 360px;
  width: 100%;
  max-height: 500px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--line);
}

.nc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  background: #f8f9fa;
  border-bottom: 1px solid var(--line);
}

.nc-close {
  background: none;
  border: none;
  font-size: 16px;
  color: var(--muted);
  cursor: pointer;
  padding: 0;
}

.nc-status,
.nc-empty {
  padding: 24px;
  text-align: center;
  color: var(--muted);
  font-size: 13px;
}

.nc-alert {
  padding: 14px;
  color: var(--red);
  font-size: 13px;
}

.nc-list {
  list-style: none;
  margin: 0;
  padding: 0;
  overflow-y: auto;
}

.nc-item {
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
}

.nc-item:last-child {
  border-bottom: none;
}

.nc-item-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.nc-date {
  font-size: 11px;
  color: var(--muted);
}

.nc-title {
  font-weight: 700;
  font-size: 13px;
  color: var(--ink);
  margin-bottom: 2px;
}

.nc-message {
  font-size: 12px;
  color: var(--muted);
  line-height: 1.4;
}
</style>
