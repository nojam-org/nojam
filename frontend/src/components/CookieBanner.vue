<!-- TODO(legal): testo del banner provvisorio, da sostituire con il testo definitivo del team legale. -->
<template>
  <aside v-if="visible" class="banner" role="dialog" aria-label="Gestione della privacy">
    <h2>La tua privacy, a tua scelta</h2>
    <p class="intro">
      Usiamo cookie tecnici per far funzionare l'app. Con il tuo consenso attiviamo anche analisi
      anonime e la geolocalizzazione per centrare la mappa e ricevere alert di prossimità.
    </p>

    <div class="row">
      <div class="text">
        <span class="label">Cookie tecnici</span>
        <span class="hint">Necessari · sempre attivi</span>
      </div>
      <span class="badge">Attivi</span>
    </div>

    <div class="row">
      <div class="text">
        <span class="label">Analisi anonime</span>
        <span class="hint">Miglioramento del servizio</span>
      </div>
      <label class="switch">
        <input v-model="draft.anonymousAnalytics" type="checkbox" aria-label="Analisi anonime" />
        <span class="slider" />
      </label>
    </div>

    <div class="row">
      <div class="text">
        <span class="label">Geolocalizzazione</span>
        <span class="hint">Centratura mappa e alert di prossimità</span>
      </div>
      <label class="switch">
        <input v-model="draft.geolocation" type="checkbox" aria-label="Geolocalizzazione" />
        <span class="slider" />
      </label>
    </div>

    <div class="actions">
      <button type="button" class="btn btn-outline" @click="acceptEssentialOnly">Solo essenziali</button>
      <button type="button" class="btn btn-primary" @click="saveDraft">Salva scelte</button>
    </div>

    <p class="footer">
      Puoi modificare i consensi in qualsiasi momento da <RouterLink to="/privacy">Privacy e dati</RouterLink>.
    </p>
  </aside>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { RouterLink } from "vue-router";
import { DEFAULT_CONSENTS, needsBanner, saveConsents, type LocalConsents } from "../utils/consentStore";

const emit = defineEmits<{ decided: [consents: LocalConsents] }>();

const visible = ref(needsBanner());
const draft = ref<LocalConsents>({ ...DEFAULT_CONSENTS });

function finish(consents: LocalConsents) {
  saveConsents(consents);
  visible.value = false;
  emit("decided", consents);
}

function acceptEssentialOnly() {
  finish({ ...DEFAULT_CONSENTS });
}

function saveDraft() {
  finish({ ...draft.value, technicalCookies: true });
}
</script>

<style scoped>
.banner { position: fixed; left: 16px; right: 16px; bottom: 16px; max-width: 520px; margin: 0 auto; background: #fff; border-radius: 8px; box-shadow: 0 4px 24px rgba(0,0,0,0.2); padding: 20px; z-index: 1000; font-family: system-ui, sans-serif; color: #1b1f24; border: 1px solid #e3e7ec; }
h2 { font-size: 18px; margin: 0 0 8px; }
.intro { font-size: 13px; color: #3b4450; margin: 0 0 14px; }
.row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-top: 1px solid #e3e7ec; }
.text { display: flex; flex-direction: column; gap: 2px; }
.label { font-weight: 600; font-size: 15px; }
.hint { color: #7a8590; font-size: 12px; }
.badge { color: #2e7d32; font-size: 12px; font-weight: 600; }
.switch { position: relative; width: 44px; height: 24px; flex-shrink: 0; }
.switch input { opacity: 0; width: 0; height: 0; }
.slider { position: absolute; inset: 0; background: #c9d0d8; border-radius: 24px; transition: 0.2s; cursor: pointer; }
.slider::before { content: ""; position: absolute; width: 18px; height: 18px; left: 3px; top: 3px; background: #fff; border-radius: 50%; transition: 0.2s; }
.switch input:checked + .slider { background: #1f6fb2; }
.switch input:checked + .slider::before { transform: translateX(20px); }
.actions { display: flex; gap: 10px; margin: 16px 0 10px; }
.btn { flex: 1; padding: 12px; border-radius: 6px; font-size: 15px; font-weight: 600; cursor: pointer; }
.btn-outline { background: #fff; border: 1px solid #c9d0d8; color: #1b1f24; }
.btn-primary { background: #1f6fb2; border: 1px solid #1f6fb2; color: #fff; }
.footer { font-size: 12px; color: #5a6470; text-align: center; margin: 0; }
.footer a { color: #1f6fb2; font-weight: 600; }
</style>
