<template>
  <section class="screen">
    <header class="topbar">
      <RouterLink to="/login" class="back" aria-label="Indietro">&larr;</RouterLink>
      <span>Recupero password</span>
    </header>

    <div class="content">
      <h1>Password dimenticata</h1>
      <p class="subtitle">Inserisci la tua email: se è registrata ti invieremo il link per reimpostare la password.</p>

      <form novalidate @submit.prevent="submit">
        <label class="field">
          <span>Email</span>
          <input v-model="email" type="email" autocomplete="email" required />
        </label>

        <p v-if="error" class="alert" role="alert">{{ error }}</p>
        <p v-if="sent" class="success" role="status">
          Se l'indirizzo è registrato, riceverai a breve un'email con il link.
        </p>

        <button type="submit" class="btn btn-primary" :disabled="loading || !email.trim()">
          {{ loading ? "Invio in corso..." : "Invia link" }}
        </button>
      </form>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { RouterLink } from "vue-router";
import { authApi, ApiError } from "../utils/api";

const email = ref("");
const loading = ref(false);
const sent = ref(false);
const error = ref("");

async function submit() {
  error.value = "";
  loading.value = true;
  try {
    await authApi.requestPasswordRecovery(email.value.trim());
    sent.value = true;
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : "Richiesta non riuscita. Riprova.";
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.screen { max-width: 390px; margin: 0 auto; min-height: 100vh; background: #fff; color: #1b1f24; font-family: system-ui, sans-serif; }
.topbar { display: flex; align-items: center; gap: 12px; padding: 16px; border-bottom: 1px solid #e3e7ec; font-weight: 600; }
.back { color: #1b1f24; text-decoration: none; font-size: 20px; }
.content { padding: 20px; }
h1 { font-size: 26px; margin: 8px 0; }
.subtitle { color: #5a6470; margin: 0 0 16px; font-size: 14px; }
.field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; font-size: 13px; color: #3b4450; }
.field input { padding: 10px; border: 1px solid #c9d0d8; border-radius: 6px; font-size: 15px; }
.btn { display: block; width: 100%; padding: 12px; border-radius: 6px; font-size: 15px; font-weight: 600; cursor: pointer; border: none; }
.btn-primary { background: #1f6fb2; color: #fff; }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }
.alert { border-left: 3px solid #c62828; background: #fdecea; color: #8a1f1f; padding: 10px; font-size: 13px; }
.success { border-left: 3px solid #2e7d32; background: #e8f5e9; color: #1b5e20; padding: 10px; font-size: 13px; }
</style>
