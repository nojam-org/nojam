<template>
  <router-view />
  <CookieBanner @decided="onDecided" />
</template>

<script setup lang="ts">
import CookieBanner from "./components/CookieBanner.vue";
import type { LocalConsents } from "./utils/consentStore";
import { loadSession } from "./utils/session";
import { consentApi } from "./utils/consentApi";
import { ApiError } from "./utils/api";

async function onDecided(consents: LocalConsents) {
  const session = loadSession();
  if (!session) return;
  try {
    await consentApi.update(session.token, consents);
  } catch (err) {
    if (!(err instanceof ApiError)) throw err;
  }
}
</script>
