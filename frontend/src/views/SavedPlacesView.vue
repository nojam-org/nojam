<template>
  <section class="screen">
    <header class="topbar">
      <RouterLink to="/" class="back" aria-label="Indietro">&larr;</RouterLink>
      <span>Luoghi e percorsi salvati</span>
    </header>

    <div class="content">
      <p v-if="offline" class="notice" role="status">
        Sei offline: mostriamo l'ultima copia salvata sul dispositivo.
      </p>
      <p v-if="error" class="alert" role="alert">{{ error }}</p>

      <p class="counter">{{ items.length }} di {{ MAX_SAVED_ITEMS }} elementi salvati</p>

      <ul v-if="items.length" class="list">
        <li v-for="item in items" :key="item.id" class="card">
          <div class="card-main">
            <strong>{{ item.label }}</strong>
            <span class="kind">{{ item.kind === "place" ? "Luogo" : "Percorso" }}</span>
          </div>
          <div class="actions">
            <button type="button" class="link" :disabled="offline" @click="rename(item)">Modifica</button>
            <button type="button" class="link danger" :disabled="offline" @click="remove(item)">Elimina</button>
          </div>
        </li>
      </ul>
      <p v-else-if="!loading" class="empty">Non hai ancora salvato luoghi o percorsi.</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import { RouterLink } from "vue-router";
import { savedItemsApi, MAX_SAVED_ITEMS, type SavedItem } from "../utils/savedItems";
import { ApiError } from "../utils/api";
import { loadSession } from "../utils/session";
import { cacheSavedItems, readCachedSavedItems, enqueueOperation } from "../utils/offlineCache";
import { syncPendingOperations } from "../utils/syncQueue";

const items = ref<SavedItem[]>([]);
const loading = ref(false);
const offline = ref(!navigator.onLine);
const error = ref("");

async function load() {
  const session = loadSession();
  if (!session) {
    error.value = "Accedi per consultare i luoghi salvati.";
    return;
  }
  loading.value = true;
  error.value = "";
  try {
    if (navigator.onLine) {
      const sync = await syncPendingOperations(session.token);
      if (sync.failed.length) {
        error.value = `${sync.failed.length} modifiche offline non sono state applicate (regola non rispettata).`;
      }
      items.value = await savedItemsApi.list({ token: session.token });
      await cacheSavedItems(items.value);
    } else {
      items.value = await readCachedSavedItems();
    }
  } catch (err) {
    items.value = await readCachedSavedItems();
    if (!items.value.length) {
      error.value = err instanceof ApiError ? err.message : "Impossibile caricare i luoghi salvati.";
    }
  } finally {
    loading.value = false;
  }
}

async function rename(item: SavedItem) {
  const label = window.prompt("Nuova etichetta", item.label)?.trim();
  const session = loadSession();
  if (!label || !session) return;
  const { id, ...input } = item;
  const updated = { ...input, label };
  try {
    if (offline.value) {
      await enqueueOperation({ opId: crypto.randomUUID(), type: "update", savedItemId: id, input: updated });
      items.value = items.value.map((i) => (i.id === id ? { ...i, label } : i));
      await cacheSavedItems(items.value);
      return;
    }
    await savedItemsApi.update(id, updated, { token: session.token });
    await load();
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : "Modifica non riuscita. Riprova.";
  }
}

async function remove(item: SavedItem) {
  const session = loadSession();
  if (!session || !window.confirm(`Eliminare "${item.label}"?`)) return;
  try {
    if (offline.value) {
      await enqueueOperation({ opId: crypto.randomUUID(), type: "delete", savedItemId: item.id });
      items.value = items.value.filter((i) => i.id !== item.id);
      await cacheSavedItems(items.value);
      return;
    }
    await savedItemsApi.remove(item.id, { token: session.token });
    await load();
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : "Eliminazione non riuscita. Riprova.";
  }
}

function onOnline() {
  offline.value = false;
  load();
}
function onOffline() {
  offline.value = true;
}

onMounted(() => {
  load();
  window.addEventListener("online", onOnline);
  window.addEventListener("offline", onOffline);
});

onUnmounted(() => {
  window.removeEventListener("online", onOnline);
  window.removeEventListener("offline", onOffline);
});
</script>

<style scoped>
.screen { max-width: 600px; margin: 20px auto; min-height: calc(100vh - 40px); background: #fff; color: #1b1f24; font-family: system-ui, sans-serif; border: 1px solid #e3e7ec; border-radius: 6px; }
.topbar { display: flex; align-items: center; gap: 12px; padding: 16px; border-bottom: 1px solid #e3e7ec; font-weight: 600; }
.back { color: #1b1f24; text-decoration: none; font-size: 20px; }
.content { padding: 20px; }
.counter { color: #5a6470; font-size: 13px; margin: 0 0 12px; }
.list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 10px; }
.card { border: 1px solid #c9d0d8; border-radius: 8px; padding: 12px; display: flex; justify-content: space-between; align-items: center; }
.card-main { display: flex; flex-direction: column; gap: 4px; }
.kind { color: #7a8590; font-size: 12px; }
.actions { display: flex; gap: 12px; }
.link { background: none; border: none; color: #1f6fb2; font-weight: 600; cursor: pointer; font-size: 13px; }
.link.danger { color: #c62828; }
.link:disabled { opacity: 0.5; cursor: not-allowed; }
.empty { color: #5a6470; font-size: 14px; }
.notice { border-left: 3px solid #b26a00; background: #fff4e5; color: #6b4200; padding: 10px; font-size: 13px; }
.alert { border-left: 3px solid #c62828; background: #fdecea; color: #8a1f1f; padding: 10px; font-size: 13px; }
</style>
