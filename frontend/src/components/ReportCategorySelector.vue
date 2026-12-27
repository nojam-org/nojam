<template>
  <div class="category-grid" role="group" aria-label="Seleziona la tipologia di evento">
    <button
      v-for="cat in categories"
      :key="cat.type"
      type="button"
      class="cat-button"
      :class="{ selected: modelValue === cat.type }"
      :aria-pressed="modelValue === cat.type"
      @click="$emit('update:modelValue', cat.type)"
    >
      <span class="cat-icon" aria-hidden="true">
        <!-- Incidente -->
        <svg v-if="cat.type === 'accident'" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m10.29 3.86-8.6 14.89A2 2 0 0 0 3.42 21h17.16a2 2 0 0 0 1.73-2.25L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
        <!-- Rallentamento -->
        <svg v-else-if="cat.type === 'slowdown'" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.5 2.8C2.1 10.7 2 10.9 2 11v5c0 .6.4 1 1 1h2"/>
          <circle cx="7" cy="17" r="2"/>
          <path d="M9 17h6"/>
          <circle cx="17" cy="17" r="2"/>
        </svg>
        <!-- Ostacolo -->
        <svg v-else-if="cat.type === 'obstacle'" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 21h16"/>
          <path d="m5 21 5-14h4l5 14"/>
          <path d="M7.5 14h9"/>
          <path d="M9 9.5h6"/>
        </svg>
        <!-- Meteo avverso -->
        <svg v-else-if="cat.type === 'adverseWeather'" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>
          <path d="M16 14v6"/>
          <path d="M8 14v6"/>
          <path d="M12 16v6"/>
        </svg>
        <!-- Spazzaneve -->
        <svg v-else-if="cat.type === 'snowplow'" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2 12h20"/>
          <path d="M12 2v20"/>
          <path d="m4.93 4.93 14.14 14.14"/>
          <path d="m4.93 19.07 14.14-14.14"/>
        </svg>
      </span>
      <span class="cat-label">{{ cat.label }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import type { ReportType } from "../utils/reportApi";

defineProps<{
  modelValue?: ReportType;
}>();

defineEmits<{
  (e: "update:modelValue", value: ReportType): void;
}>();

const categories: { type: ReportType; label: string }[] = [
  { type: "accident", label: "Incidente" },
  { type: "slowdown", label: "Rallentamento" },
  { type: "obstacle", label: "Ostacolo" },
  { type: "adverseWeather", label: "Meteo avverso" },
  { type: "snowplow", label: "Spazzaneve" },
];
</script>

<style scoped>
.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 10px;
  margin: 12px 0;
}

.cat-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 8px;
  border: 2px solid #ccc;
  border-radius: 8px;
  background: #f9f9f9;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.95rem;
}

.cat-button:hover {
  background: #f0f7ff;
  border-color: #0066cc;
}

.cat-button.selected {
  background: #0066cc;
  color: #fff;
  border-color: #004c99;
}

.cat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
}

.cat-icon svg {
  display: block;
}

.cat-label {
  font-weight: 500;
}
</style>
