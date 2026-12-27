<template>
  <div class="layers">
    <div class="head">
      <strong>Livelli della mappa</strong>
      <button type="button" class="reset" @click="reset">Ripristina</button>
    </div>
    <ul>
      <li v-for="layer in MAP_LAYERS" :key="layer.id" class="row">
        <div class="text">
          <span class="label">{{ layer.label }}</span>
          <span class="hint">{{ layer.hint }}</span>
        </div>
        <label class="switch">
          <input
            type="checkbox"
            :checked="isOn(layer.id)"
            :aria-label="`Mostra ${layer.label}`"
            @change="toggle(layer.id)"
          />
          <span class="slider" />
        </label>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { MAP_LAYERS, type MapLayerId } from "../utils/mapConfig";

const props = defineProps<{ modelValue: MapLayerId[] }>();
const emit = defineEmits<{ "update:modelValue": [value: MapLayerId[]] }>();

const ALL: MapLayerId[] = MAP_LAYERS.map((l) => l.id);

function isOn(id: MapLayerId): boolean {
  return props.modelValue.includes(id);
}

function toggle(id: MapLayerId) {
  const next = isOn(id) ? props.modelValue.filter((l) => l !== id) : [...props.modelValue, id];
  emit("update:modelValue", next);
}

function reset() {
  emit("update:modelValue", [...ALL]);
}
</script>

<style scoped>
.layers { padding: 12px 16px; }
.head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.reset { background: none; border: none; color: #1f6fb2; font-weight: 600; cursor: pointer; font-size: 13px; }
ul { list-style: none; padding: 0; margin: 0; }
.row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-top: 1px solid #e3e7ec; }
.text { display: flex; flex-direction: column; gap: 2px; }
.label { font-weight: 600; font-size: 15px; }
.hint { color: #5a6470; font-size: 12px; }
.switch { position: relative; width: 44px; height: 24px; flex-shrink: 0; }
.switch input { opacity: 0; width: 0; height: 0; }
.slider { position: absolute; inset: 0; background: #c9d0d8; border-radius: 24px; transition: 0.2s; cursor: pointer; }
.slider::before { content: ""; position: absolute; width: 18px; height: 18px; left: 3px; top: 3px; background: #fff; border-radius: 50%; transition: 0.2s; }
.switch input:checked + .slider { background: #1f6fb2; }
.switch input:checked + .slider::before { transform: translateX(20px); }
</style>
