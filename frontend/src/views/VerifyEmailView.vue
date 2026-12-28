<template>
  <section class="screen">
    <header class="topbar">
      <RouterLink to="/login" class="back" aria-label="Indietro">&larr;</RouterLink>
      <span>Verifica Email</span>
    </header>

    <div class="content" style="text-align: center; padding: 32px 20px">
      <div v-if="verifying">
        <h2>Verifica dell'account in corso...</h2>
        <p class="subtitle">Attendere la conferma del server.</p>
      </div>

      <div v-else-if="success">
        <h2 style="color: var(--green)">Email Verificata con Successo!</h2>
        <p class="subtitle">Il tuo account NoJam è ora attivo. Puoi procedere all'accesso.</p>
        <RouterLink to="/login" class="btn btn-primary" style="margin-top: 24px">
          Vai al Login
        </RouterLink>
      </div>

      <div v-else>
        <h2 style="color: var(--red)">Verifica Non Riuscita</h2>
        <p class="subtitle">{{ error }}</p>
        <RouterLink to="/login" class="btn btn-secondary" style="margin-top: 24px">
          Torna al Login
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute, RouterLink } from "vue-router";
import { authApi, ApiError } from "../utils/api";

const route = useRoute();
const verifying = ref(true);
const success = ref(false);
const error = ref("");

onMounted(async () => {
  const token = route.query.token as string | undefined;
  if (!token) {
    error.value = "Token di verifica mancante.";
    verifying.value = false;
    return;
  }

  try {
    await authApi.verifyEmail(token);
    success.value = true;
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : "Token non valido o scaduto.";
  } finally {
    verifying.value = false;
  }
});
</script>

<style scoped>
.screen { max-width: 600px; margin: 20px auto; min-height: calc(100vh - 40px); background: #fff; color: #1b1f24; font-family: system-ui, sans-serif; border: 1px solid #e3e7ec; border-radius: 6px; }
.topbar { display: flex; align-items: center; gap: 12px; padding: 16px; border-bottom: 1px solid #e3e7ec; font-weight: 600; }
.back { color: #1b1f24; text-decoration: none; font-size: 20px; }
.content { padding: 20px; }
.subtitle { color: #5a6470; margin-top: 8px; font-size: 14px; }
</style>
