<template>
  <div class="notification-center">
    <div class="nc-header">
      <h3>Centro Notifiche</h3>
      <button type="button" @click="$emit('close')" class="nc-close">&times;</button>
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
          <span class="nc-priority-badge" :class="'priority-' + (n.priority || 'medium')">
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
        <h4 v-if="n.title" class="nc-title">{{ n.title }}</h4>
        <p class="nc-message">{{ n.message }}</p>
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
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  max-width: 400px;
  width: 100%;
  max-height: 500px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #ddd;
}

.nc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #eee;
}

.nc-header h3 {
  margin: 0;
  font-size: 1.1rem;
}

.nc-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #666;
}

.nc-list {
  list-style: none;
  padding: 0;
  margin: 0;
  overflow-y: auto;
}

.nc-item {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.nc-item.unread {
  background: #f4f8ff;
}

.nc-item.emergency {
  border-left: 4px solid #cc0000;
}

.nc-item-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.nc-priority-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: bold;
}

.priority-emergency {
  background: #ffcccc;
  color: #990000;
}

.priority-high {
  background: #ffe6b3;
  color: #8a6600;
}

.priority-medium {
  background: #e6f0ff;
  color: #004c99;
}

.nc-date {
  font-size: 0.75rem;
  color: #888;
}

.nc-title {
  margin: 4px 0 2px;
  font-size: 0.95rem;
}

.nc-message {
  margin: 0;
  font-size: 0.88rem;
  color: #444;
}

.nc-empty,
.nc-status,
.nc-alert {
  padding: 20px;
  text-align: center;
  font-size: 0.9rem;
  color: #666;
}
</style>
