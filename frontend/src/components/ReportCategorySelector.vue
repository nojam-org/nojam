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
      <span class="cat-icon" aria-hidden="true">{{ cat.icon }}</span>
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

const categories: { type: ReportType; label: string; icon: string }[] = [
  { type: "accident", label: "Incidente", icon: "💥" },
  { type: "slowdown", label: "Rallentamento", icon: "🚗" },
  { type: "obstacle", label: "Ostacolo", icon: "🚧" },
  { type: "adverseWeather", label: "Meteo avverso", icon: "🌧️" },
  { type: "snowplow", label: "Spazzaneve", icon: "🚜" },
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
  font-size: 1.8rem;
  margin-bottom: 4px;
}

.cat-label {
  font-weight: 500;
}
</style>
