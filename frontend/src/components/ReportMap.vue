<template>
  <div ref="container" class="report-map" :class="{ 'is-static': !interactive }"></div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import maplibregl, { type Map as MapLibreMap, type Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  PROVINCE_BOUNDS,
  clampPointToProvince,
  roundCoordinate,
  type GeoPoint,
} from "../utils/mapConfig";

const TILE_URL = import.meta.env.VITE_TILE_URL ?? "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

const props = withDefaults(
  defineProps<{
    modelValue: GeoPoint;
    /** Se vera la mappa scorre sotto il mirino fisso e aggiorna la posizione. */
    interactive?: boolean;
    zoom?: number;
  }>(),
  { interactive: false, zoom: 15 },
);

const emit = defineEmits<{ "update:modelValue": [GeoPoint] }>();

const container = ref<HTMLDivElement | null>(null);
let map: MapLibreMap | null = null;
let marker: Marker | null = null;

/**
 * Distingue il ricentraggio deciso dal codice (posizione GPS rilevata) da quello
 * dell'utente: senza questo flag l'emissione su moveend rientrerebbe dal watch
 * e riposizionerebbe la mappa a ogni trascinamento.
 */
let recentringProgrammatically = false;

function centerOf(point: GeoPoint): [number, number] {
  return [point.lon, point.lat];
}

onMounted(() => {
  if (!container.value) return;

  map = new maplibregl.Map({
    container: container.value,
    center: centerOf(props.modelValue),
    zoom: props.zoom,
    minZoom: 9,
    maxBounds: [
      [PROVINCE_BOUNDS.minLon, PROVINCE_BOUNDS.minLat],
      [PROVINCE_BOUNDS.maxLon, PROVINCE_BOUNDS.maxLat],
    ],
    interactive: props.interactive,
    attributionControl: false,
    style: {
      version: 8,
      sources: {
        osm: {
          type: "raster",
          tiles: [TILE_URL],
          tileSize: 256,
          attribution: "© OpenStreetMap contributors",
        },
      },
      layers: [{ id: "osm", type: "raster", source: "osm" }],
    },
  });

  if (props.interactive) {
    // La posizione è il centro della vista, indicato dal mirino fisso sovrapposto
    map.on("moveend", () => {
      if (!map || recentringProgrammatically) {
        recentringProgrammatically = false;
        return;
      }
      const center = map.getCenter();
      emit("update:modelValue", clampPointToProvince({ lat: center.lat, lon: center.lng }));
    });
  } else {
    marker = new maplibregl.Marker({ color: "#c62828" })
      .setLngLat(centerOf(props.modelValue))
      .addTo(map);
  }
});

watch(
  () => props.modelValue,
  (point) => {
    if (!map) return;

    const center = map.getCenter();
    const unchanged =
      roundCoordinate(center.lat) === roundCoordinate(point.lat) &&
      roundCoordinate(center.lng) === roundCoordinate(point.lon);
    if (unchanged) return;

    recentringProgrammatically = true;
    map.setCenter(centerOf(point));
    marker?.setLngLat(centerOf(point));
  },
  { deep: true },
);

onUnmounted(() => {
  marker?.remove();
  marker = null;
  map?.remove();
  map = null;
});
</script>

<style scoped>
.report-map {
  position: absolute;
  inset: 0;
}

.is-static {
  pointer-events: none;
}
</style>
