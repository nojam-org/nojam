<template>
  <section class="screen">
    <header class="topbar">
      <strong>Mappa</strong>
      <span class="scope">Provincia di Trento</span>
      <div class="topbar-actions">
        <RouterLink to="/report" class="action-btn report-btn" aria-label="Invia segnalazione">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <span>Segnala</span>
        </RouterLink>
        <RouterLink to="/saved" class="action-btn" aria-label="Luoghi salvati">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" stroke="none" aria-hidden="true">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          <span>Preferiti</span>
        </RouterLink>
      </div>
    </header>

    <p v-if="offline" class="notice" role="status">
      Sei offline: vengono mostrati gli ultimi dati e tessere già visualizzati.
    </p>
    <p v-if="error" class="alert" role="alert">{{ error }}</p>

    <div ref="container" class="map" aria-label="Mappa interattiva della provincia di Trento" />

    <div class="sheet">
      <MapLayers v-model="activeLayers" />
    </div>

    <aside v-if="selected" class="detail" aria-label="Dettaglio elemento">
      <div class="detail-head">
        <strong>{{ selected.properties.titolo ?? "Elemento della mappa" }}</strong>
        <button type="button" class="close" aria-label="Chiudi" @click="selected = null">×</button>
      </div>
      <p v-if="selected.properties.periodo" class="meta">Periodo: {{ selected.properties.periodo }}</p>
      <p v-if="selected.properties.impatto" class="meta">Impatto: {{ selected.properties.impatto }}</p>
      <p class="meta">Fonte: {{ selected.properties.fonte ?? "non indicata" }}</p>
      <p class="guest">
        Per segnalare o salvare elementi <RouterLink to="/login">accedi</RouterLink>.
      </p>
    </aside>
  </section>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import maplibregl, { type Map as MapLibreMap, type GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import MapLayers from "../components/MapLayers.vue";
import { fetchMapFeatures, fetchMapFeature, type MapFeature } from "../utils/mapApi";
import {
  MAP_LAYERS,
  PROVINCE_BOUNDS,
  PROVINCE_CENTER,
  clampToProvince,
  type MapLayerId,
} from "../utils/mapConfig";
import { ApiError } from "../utils/api";

const TILE_URL = import.meta.env.VITE_TILE_URL ?? "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const SOURCE_ID = "nojam-features";

const container = ref<HTMLDivElement | null>(null);
const activeLayers = ref<MapLayerId[]>(MAP_LAYERS.map((l) => l.id));
const selected = ref<MapFeature | null>(null);
const offline = ref(!navigator.onLine);
const error = ref("");

let map: MapLibreMap | null = null;

function emptyCollection() {
  return { type: "FeatureCollection" as const, features: [] as MapFeature[] };
}

async function loadFeatures() {
  if (!map) return;
  const b = map.getBounds();
  const clamped = clampToProvince({
    minLon: b.getWest(),
    minLat: b.getSouth(),
    maxLon: b.getEast(),
    maxLat: b.getNorth(),
  });
  if (!clamped) {
    (map.getSource(SOURCE_ID) as GeoJSONSource | undefined)?.setData(emptyCollection());
    return;
  }
  if (!activeLayers.value.length) {
    (map.getSource(SOURCE_ID) as GeoJSONSource | undefined)?.setData(emptyCollection());
    return;
  }
  if (!navigator.onLine) {
    offline.value = true;
    return;
  }
  try {
    const collection = await fetchMapFeatures(activeLayers.value, clamped);
    (map.getSource(SOURCE_ID) as GeoJSONSource).setData(collection);
    error.value = "";
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : "Impossibile caricare gli elementi della mappa.";
  }
}

async function openFeature(id: string) {
  try {
    selected.value = await fetchMapFeature(id);
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : "Dettaglio non disponibile.";
  }
}

function onOnline() {
  offline.value = false;
  loadFeatures();
}
function onOffline() {
  offline.value = true;
}

onMounted(() => {
  if (!container.value) return;
  map = new maplibregl.Map({
    container: container.value,
    center: PROVINCE_CENTER,
    zoom: 9,
    minZoom: 7,
    maxBounds: [
      [PROVINCE_BOUNDS.minLon, PROVINCE_BOUNDS.minLat],
      [PROVINCE_BOUNDS.maxLon, PROVINCE_BOUNDS.maxLat],
    ],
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

  map.on("load", () => {
    map!.addSource(SOURCE_ID, { type: "geojson", data: emptyCollection() });
    map!.addLayer({
      id: "nojam-points",
      type: "circle",
      source: SOURCE_ID,
      filter: ["==", ["geometry-type"], "Point"],
      paint: { "circle-radius": 7, "circle-color": "#c62828", "circle-stroke-width": 2, "circle-stroke-color": "#fff" },
    });
    map!.addLayer({
      id: "nojam-lines",
      type: "line",
      source: SOURCE_ID,
      filter: ["==", ["geometry-type"], "LineString"],
      paint: { "line-color": "#1f6fb2", "line-width": 4 },
    });
    map!.addLayer({
      id: "nojam-areas",
      type: "fill",
      source: SOURCE_ID,
      filter: ["==", ["geometry-type"], "Polygon"],
      paint: { "fill-color": "#f0a500", "fill-opacity": 0.35 },
    });
    map!.on("click", ["nojam-points", "nojam-lines", "nojam-areas"], (e) => {
      const id = e.features?.[0]?.id;
      if (id !== undefined) openFeature(String(id));
    });
    loadFeatures();
  });

  map.on("moveend", loadFeatures);
  window.addEventListener("online", onOnline);
  window.addEventListener("offline", onOffline);
});

watch(activeLayers, loadFeatures, { deep: true });

onUnmounted(() => {
  window.removeEventListener("online", onOnline);
  window.removeEventListener("offline", onOffline);
  map?.remove();
  map = null;
});
</script>

<style scoped>
.screen { max-width: 390px; margin: 0 auto; min-height: 100vh; display: flex; flex-direction: column; background: #fff; color: #1b1f24; font-family: system-ui, sans-serif; position: relative; }
.topbar { display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; border-bottom: 1px solid #e3e7ec; flex-wrap: wrap; gap: 8px; }
.topbar-actions { display: flex; gap: 6px; }
.action-btn { display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; font-size: 11px; border-radius: 4px; text-decoration: none; background: #f0f4f8; color: #1f6fb2; font-weight: 600; border: 1px solid #cce0ff; }
.action-btn svg { flex-shrink: 0; }
.action-btn.report-btn { background: #fff0f0; color: #c62828; border-color: #ffcccc; }
.scope { color: #5a6470; font-size: 12px; }
.map { flex: 1; min-height: 320px; }
.sheet { border-top: 1px solid #e3e7ec; background: #fff; max-height: 40vh; overflow-y: auto; }
.detail { position: absolute; left: 12px; right: 12px; bottom: 12px; background: #fff; border: 1px solid #c9d0d8; border-radius: 10px; padding: 14px; box-shadow: 0 4px 14px rgba(0,0,0,0.12); }
.detail-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.close { background: none; border: none; font-size: 20px; cursor: pointer; color: #5a6470; }
.meta { font-size: 13px; color: #3b4450; margin: 6px 0 0; }
.guest { font-size: 13px; margin-top: 10px; }
.guest a { color: #1f6fb2; font-weight: 600; }
.notice { border-left: 3px solid #b26a00; background: #fff4e5; color: #6b4200; padding: 10px; font-size: 13px; margin: 0; }
.alert { border-left: 3px solid #c62828; background: #fdecea; color: #8a1f1f; padding: 10px; font-size: 13px; margin: 0; }
</style>
