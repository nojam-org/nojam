<template>
  <section class="screen">
    <h1>NoJam</h1>
    <p>Benvenuto in NoJam.</p>
    <nav v-if="!session">
      <RouterLink to="/login">Accedi</RouterLink>
      <RouterLink to="/register">Registrati</RouterLink>
    </nav>
    <p v-else>Accesso effettuato come {{ session.user.email }}.</p>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from "vue-router";
import { loadSession } from "../utils/session";

const session = loadSession();
</script>

<style scoped>
.screen { max-width: 390px; margin: 0 auto; padding: 20px; font-family: system-ui, sans-serif; }
nav { display: flex; gap: 16px; }
nav a { color: #1f6fb2; font-weight: 600; }
</style>
