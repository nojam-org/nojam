<template>
  <section class="screen">
    <header class="topbar">
      <RouterLink to="/" class="back" aria-label="Indietro">&larr;</RouterLink>
      <span>Accesso</span>
    </header>

    <div class="content">
      <h1>Bentornato</h1>
      <p class="subtitle">Accedi per salvare i percorsi e segnalare in tempo reale.</p>

      <p v-if="error" class="alert" role="alert">
        <strong>Accesso non riuscito.</strong> {{ error }}
      </p>

      <form novalidate @submit.prevent="submit">
        <label class="field">
          <span>Email</span>
          <input
            v-model="email"
            type="email"
            autocomplete="email"
            :class="{ invalid: !!error }"
            required
          />
        </label>

        <label class="field">
          <span>Password</span>
          <input
            v-model="password"
            type="password"
            autocomplete="current-password"
            :class="{ invalid: !!error }"
            required
          />
        </label>

        <p class="forgot">
          <RouterLink to="/password-recovery">Password dimenticata?</RouterLink>
        </p>

        <button type="submit" class="btn btn-primary" :disabled="loading">
          {{ loading ? "Accesso in corso..." : "Accedi" }}
        </button>
      </form>

      <div class="divider"><span>oppure</span></div>

      <button type="button" class="btn btn-outline" @click="loginWithGoogle">
        <span class="g-mark">G</span> Continua con Google
      </button>
      <button type="button" class="btn btn-outline" disabled title="Disponibile in una versione futura">
        Accedi con SPID o CIE
      </button>

      <p class="footer">
        Non hai un account? <RouterLink to="/register">Registrati</RouterLink>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { RouterLink, useRouter } from "vue-router";
import { authApi, ApiError } from "../utils/api";
import { saveSession } from "../utils/session";

const router = useRouter();
const email = ref("");
const password = ref("");
const loading = ref(false);
const error = ref("");

async function submit() {
  error.value = "";
  loading.value = true;
  try {
    const session = await authApi.login(email.value.trim(), password.value);
    if (session) saveSession(session);
    await router.push("/");
  } catch (err) {
    error.value =
      err instanceof ApiError && err.status === 401
        ? err.message
        : "Accesso non riuscito. Riprova.";
  } finally {
    loading.value = false;
  }
}

function loginWithGoogle() {
  error.value = "L'accesso con Google sarà disponibile a breve.";
}
</script>

<style scoped>
.screen { max-width: 600px; margin: 20px auto; min-height: calc(100vh - 40px); background: #fff; color: #1b1f24; font-family: system-ui, sans-serif; border: 1px solid #e3e7ec; border-radius: 6px; }
.topbar { display: flex; align-items: center; gap: 12px; padding: 16px; border-bottom: 1px solid #e3e7ec; font-weight: 600; }
.back { color: #1b1f24; text-decoration: none; font-size: 20px; }
.content { padding: 20px; }
h1 { font-size: 26px; margin: 8px 0; }
.subtitle { color: #5a6470; margin: 0 0 16px; font-size: 14px; }
.btn { display: block; width: 100%; padding: 12px; margin-bottom: 10px; border-radius: 6px; font-size: 15px; font-weight: 600; cursor: pointer; border: 1px solid #c9d0d8; background: #fff; color: #1b1f24; }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-primary { background: #1f6fb2; border-color: #1f6fb2; color: #fff; }
.g-mark { color: #4285f4; font-weight: 700; margin-right: 6px; }
.alert { border-left: 3px solid #c62828; background: #fdecea; color: #8a1f1f; padding: 10px; font-size: 13px; }
.field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; font-size: 13px; color: #3b4450; }
.field input { width: 100%; box-sizing: border-box; padding: 10px; border: 1px solid #c9d0d8; border-radius: 6px; font-size: 15px; }
.field input.invalid { border-color: #c62828; }
.forgot { text-align: right; font-size: 13px; margin: -4px 0 14px; }
.forgot a, .footer a { color: #1f6fb2; font-weight: 600; text-decoration: none; }
.divider { display: flex; align-items: center; color: #7a8590; font-size: 12px; margin: 14px 0; }
.divider::before, .divider::after { content: ""; flex: 1; height: 1px; background: #e3e7ec; }
.divider span { padding: 0 10px; }
.footer { text-align: center; font-size: 13px; color: #5a6470; margin-top: 18px; }
</style>
