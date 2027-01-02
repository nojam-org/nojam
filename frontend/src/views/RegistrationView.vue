<template>
  <section class="screen">
    <header class="topbar">
      <RouterLink to="/" class="back" aria-label="Indietro">&larr;</RouterLink>
      <span>Crea account</span>
    </header>

    <div class="content">
      <h1>Crea il tuo account</h1>
      <p class="subtitle">Bastano pochi dati per segnalare eventi e ricevere alert sui tuoi percorsi.</p>

      <button type="button" class="btn btn-outline" @click="registerWithGoogle">
        <span class="g-mark">G</span> Continua con Google
      </button>
      <button type="button" class="btn btn-outline" disabled title="Disponibile in una versione futura">
        Accedi con SPID
      </button>
      <button type="button" class="btn btn-outline" disabled title="Disponibile in una versione futura">
        Accedi con CIE
      </button>

      <div class="divider"><span>oppure con email</span></div>

      <form novalidate @submit.prevent="submit">
        <div class="row">
          <label class="field">
            <span>Nome</span>
            <input v-model="form.firstName" type="text" autocomplete="given-name" required />
          </label>
          <label class="field">
            <span>Cognome</span>
            <input v-model="form.lastName" type="text" autocomplete="family-name" required />
          </label>
        </div>

        <label class="field">
          <span>Email</span>
          <input v-model="form.email" type="email" autocomplete="email" required />
        </label>

        <label class="field">
          <span>Password</span>
          <input v-model="form.password" type="password" autocomplete="new-password" required />
          <small class="hint">Almeno 8 caratteri, una maiuscola e un numero.</small>
        </label>

        <label class="field">
          <span>Data di nascita</span>
          <input v-model="form.birthDate" type="date" required />
        </label>

        <label class="checkbox">
          <input v-model="form.acceptedTerms" type="checkbox" />
          <span>
            Ho letto e accetto i <a href="#" @click.prevent>Termini di servizio</a> e la
            <a href="#" @click.prevent>Privacy policy</a> di NoJam.
          </span>
        </label>

        <p v-if="error" class="alert" role="alert">{{ error }}</p>

        <button type="submit" class="btn btn-primary" :disabled="!canSubmit || loading">
          {{ loading ? "Registrazione in corso..." : "Registrati" }}
        </button>
      </form>

      <p v-if="done" class="success" role="status">
        Ti abbiamo inviato un'email di verifica. Apri il link per attivare l'account.
      </p>

      <p class="footer">
        Hai già un account? <RouterLink to="/login">Accedi</RouterLink>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { RouterLink } from "vue-router";
import { authApi, ApiError } from "../utils/api";
import { isValidPassword } from "../utils/validation";

const form = reactive({
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  birthDate: "",
  acceptedTerms: false,
});

const loading = ref(false);
const done = ref(false);
const error = ref("");

const canSubmit = computed(
  () =>
    form.firstName.trim() !== "" &&
    form.lastName.trim() !== "" &&
    form.email.trim() !== "" &&
    isValidPassword(form.password) &&
    form.birthDate !== "" &&
    form.acceptedTerms,
);

async function submit() {
  error.value = "";
  if (!isValidPassword(form.password)) {
    error.value = "La password deve avere almeno 8 caratteri, una maiuscola e un numero.";
    return;
  }
  loading.value = true;
  try {
    await authApi.register({ ...form });
    done.value = true;
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : "Registrazione non riuscita. Riprova.";
  } finally {
    loading.value = false;
  }
}

function registerWithGoogle() {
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
.btn-primary { background: #c9d0d8; border-color: #c9d0d8; color: #fff; margin-top: 8px; }
.btn-primary:not(:disabled) { background: #1f6fb2; border-color: #1f6fb2; }
.g-mark { color: #4285f4; font-weight: 700; margin-right: 6px; }
.divider { display: flex; align-items: center; color: #7a8590; font-size: 12px; margin: 14px 0; }
.divider::before, .divider::after { content: ""; flex: 1; height: 1px; background: #e3e7ec; }
.divider span { padding: 0 10px; }
.row { display: flex; gap: 10px; }
.row .field { flex: 1; min-width: 0; }
.field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; font-size: 13px; color: #3b4450; min-width: 0; }
.field input { width: 100%; box-sizing: border-box; padding: 10px; border: 1px solid #c9d0d8; border-radius: 6px; font-size: 15px; }
.hint { color: #7a8590; font-size: 11px; }
.checkbox { display: flex; gap: 8px; font-size: 13px; color: #3b4450; margin: 6px 0 14px; }
.checkbox a { color: #1f6fb2; font-weight: 600; }
.alert { border-left: 3px solid #c62828; background: #fdecea; color: #8a1f1f; padding: 10px; font-size: 13px; }
.success { border-left: 3px solid #2e7d32; background: #e8f5e9; color: #1b5e20; padding: 10px; font-size: 13px; }
.footer { text-align: center; font-size: 13px; color: #5a6470; margin-top: 18px; }
.footer a { color: #1f6fb2; font-weight: 600; }
</style>
