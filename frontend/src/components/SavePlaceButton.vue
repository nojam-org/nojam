<template>
  <div class="save">
    <button type="button" class="btn" :disabled="busy" @click="save">
      {{ busy ? "Salvataggio..." : "Salva" }}
    </button>
    <p v-if="error" class="alert" role="alert">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { savedItemsApi, type SavedItemInput } from "../utils/savedItems";
import { ApiError } from "../utils/api";
import { loadSession } from "../utils/session";

const props = defineProps<{ item: SavedItemInput }>();
const emit = defineEmits<{ saved: [] }>();

const busy = ref(false);
const error = ref("");

async function save() {
  const session = loadSession();
  if (!session) {
    error.value = "Accedi per salvare luoghi e percorsi.";
    return;
  }
  error.value = "";
  busy.value = true;
  try {
    await savedItemsApi.create(props.item, { token: session.token });
    emit("saved");
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : "Salvataggio non riuscito. Riprova.";
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.btn { padding: 10px 16px; border-radius: 6px; border: none; background: #1f6fb2; color: #fff; font-weight: 600; cursor: pointer; }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }
.alert { border-left: 3px solid #c62828; background: #fdecea; color: #8a1f1f; padding: 8px; font-size: 13px; margin-top: 8px; }
</style>
