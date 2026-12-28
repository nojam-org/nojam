<template>
  <div class="category-grid" role="group" aria-label="Seleziona la tipologia di evento">
    <div
      v-for="cat in categories"
      :key="cat.type"
      class="card cat-card"
      :class="{
        selected: modelValue === cat.type,
        'span-full': cat.spanFull,
      }"
      role="button"
      tabindex="0"
      :aria-pressed="modelValue === cat.type"
      @click="$emit('update:modelValue', cat.type)"
      @keydown.enter.prevent="$emit('update:modelValue', cat.type)"
      @keydown.space.prevent="$emit('update:modelValue', cat.type)"
    >
      <div class="cat-label">{{ cat.label }}</div>
    </div>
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

const categories: { type: ReportType; label: string; spanFull?: boolean }[] = [
  { type: "slowdown", label: "Rallentamento" },
  { type: "accident", label: "Incidente" },
  { type: "obstacle", label: "Ostacolo" },
  { type: "adverseWeather", label: "Meteo avverso" },
  { type: "snowplow", label: "Spazzaneve in transito", spanFull: true },
];
</script>

<style scoped>
.category-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 16px;
}

.cat-card {
  padding: 14px;
  border-radius: 2px;
  background: var(--card);
  border: 1px solid var(--line);
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
  user-select: none;
}

.cat-card:hover {
  border-color: #c9d0d7;
}

.cat-card.selected {
  border: 2px solid var(--primary);
}

.cat-card.span-full {
  grid-column: span 2;
}

.cat-label {
  font-weight: 700;
  font-size: 15px;
  color: var(--ink);
}
</style>
