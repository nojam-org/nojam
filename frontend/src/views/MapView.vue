<template>
  <section class="screen map-screen">
    <!-- Top Floating Search Bar (no phone statusbar) -->
    <div class="floating" style="top: 16px; z-index: 4">
      <span style="font-size: 18px" aria-hidden="true">⌕</span>
      <span>Cerca indirizzo o luogo a Trento</span>
    </div>

    <!-- Layer Quick Filter Chips -->
    <div class="chips map-chips" style="position: absolute; top: 74px; left: 16px; right: 16px; z-index: 4">
      <span
        v-for="layer in quickLayers"
        :key="layer.id"
        class="chip"
        :class="{ on: isLayerActive(layer.id) }"
        @click="toggleLayer(layer.id)"
      >
        {{ layer.label }}
      </span>
    </div>

    <!-- Fab for all layers -->
    <div
      class="fab"
      style="top: 130px; z-index: 4"
      @click="showLayersSheet = !showLayersSheet"
      title="Tutti i livelli della mappa"
      role="button"
      tabindex="0"
    >
      ◎
    </div>

    <!-- Offline Notice & Backend Error Banner with SVG close button -->
    <div class="alerts-container">
      <div v-if="offline" class="notice" role="status">
        <span>Sei offline: vengono mostrati gli ultimi dati e tessere già visualizzati.</span>
      </div>

      <div v-if="error" class="alert-box" role="alert">
        <span class="alert-text">{{ error }}</span>
        <button
          type="button"
          class="alert-close-btn"
          aria-label="Chiudi messaggio di errore"
          @click="error = ''"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>

    <!-- Map container -->
    <div ref="container" class="map-viewport" aria-label="Mappa interattiva della provincia di Trento" />

    <!-- Full Map Layers Bottom Sheet -->
    <div v-if="showLayersSheet" class="sheet layers-sheet">
      <div class="grabber" @click="showLayersSheet = false" style="cursor: pointer"></div>
      <MapLayers v-model="activeLayers" />
    </div>

    <!-- Selected Feature Detail Sheet (MU-Fig.1) -->
    <div v-if="selected" class="sheet detail-sheet">
      <div class="grabber" @click="selected = null" style="cursor: pointer"></div>
      <div style="display: flex; justify-content: space-between; align-items: center">
        <span class="status wait">Cantiere attivo</span>
        <span class="status ok">Fonte ufficiale</span>
      </div>
      <div style="font-size: 19px; font-weight: 700; margin-top: 10px">
        {{ selected.properties.titolo ?? "Cantiere stradale" }}
      </div>
      <div class="hint" style="font-size: 13px; margin-top: 4px">
        {{ selected.properties.fonte ?? "Comune di Trento" }}
      </div>

      <div v-if="selected.properties.periodo" class="row" style="padding: 12px 0">
        <div class="grow">
          <div class="title" style="font-size: 14px">Periodo</div>
          <div class="sub">{{ selected.properties.periodo }}</div>
        </div>
      </div>
      <div v-if="selected.properties.impatto" class="row" style="padding: 12px 0">
        <div class="grow">
          <div class="title" style="font-size: 14px">Impatto stimato</div>
          <div class="sub">{{ selected.properties.impatto }}</div>
        </div>
      </div>

      <div v-if="!session" style="margin-top: 10px">
        <router-link to="/login" class="btn btn-secondary">
          Accedi per salvare e calcolare il percorso
        </router-link>
      </div>
      <div v-else style="display: flex; gap: 8px; margin-top: 10px">
        <router-link to="/saved" class="btn btn-secondary" style="flex: 1">
          I miei percorsi
        </router-link>
        <router-link to="/report" class="btn btn-primary" style="flex: 1">
          Segnala
        </router-link>
      </div>
    </div>

    <!-- Tabbar (MU-Fig.1 / MU-Fig.9) -->
    <div class="tabbar">
      <router-link to="/map" class="on">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/>
          <path d="M9 4v14M15 6v14"/>
        </svg>
        Mappa
      </router-link>
      <router-link to="/saved">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="6" cy="18" r="2"/>
          <circle cx="18" cy="6" r="2"/>
          <path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>
        </svg>
        Percorsi
      </router-link>
      <router-link to="/report">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9"/>
          <path d="M12 8v8M8 12h8"/>
        </svg>
        Segnala
      </router-link>
      <router-link :to="session ? '/reputation' : '/login'">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="8" r="4"/>
          <path d="M4 21a8 8 0 0 1 16 0"/>
        </svg>
        {{ session ? "Profilo" : "Accedi" }}
      </router-link>
    </div>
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
import { loadSession } from "../utils/session";
import { subscribeToReportStream } from "../utils/reportStream";
import { ApiError } from "../utils/api";

const TILE_URL = import.meta.env.VITE_TILE_URL ?? "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const SOURCE_ID = "nojam-features";

const container = ref<HTMLDivElement | null>(null);
const activeLayers = ref<MapLayerId[]>(MAP_LAYERS.map((l) => l.id));
const selected = ref<MapFeature | null>(null);
const offline = ref(!navigator.onLine);
const error = ref("");
const showLayersSheet = ref(false);
const session = loadSession();

const quickLayers: { id: MapLayerId; label: string }[] = [
  { id: "traffic", label: "Traffico" },
  { id: "roadworks", label: "Cantieri" },
  { id: "ordinances", label: "Ordinanze" },
  { id: "snowPlan", label: "Piano neve" },
  { id: "alerts", label: "Allerte" },
  { id: "reports", label: "Segnalazioni" },
];

function isLayerActive(id: MapLayerId): boolean {
  return activeLayers.value.includes(id);
}

function toggleLayer(id: MapLayerId) {
  if (isLayerActive(id)) {
    activeLayers.value = activeLayers.value.filter((l) => l !== id);
  } else {
    activeLayers.value = [...activeLayers.value, id];
  }
}

let map: MapLibreMap | null = null;
let unsubscribeStream: (() => void) | null = null;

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

  // Propagazione in tempo reale: una nuova segnalazione o un cambio di stato
  // deve comparire sulla mappa senza ricaricare la pagina (AC-US009-04)
  unsubscribeStream = subscribeToReportStream({
    onCreated: () => {
      if (isLayerActive("reports")) loadFeatures();
    },
    onUpdated: () => {
      if (isLayerActive("reports")) loadFeatures();
    },
  });
});

watch(activeLayers, loadFeatures, { deep: true });

onUnmounted(() => {
  window.removeEventListener("online", onOnline);
  window.removeEventListener("offline", onOffline);
  unsubscribeStream?.();
  unsubscribeStream = null;
  map?.remove();
  map = null;
});
</script>

<style scoped>
.map-screen {
  max-width: 100% !important;
  width: 100vw;
  height: 100vh;
  margin: 0 !important;
  padding: 0;
  overflow: hidden;
}

.map-viewport {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.map-chips {
  max-width: calc(100% - 80px);
}

.alerts-container {
  position: absolute;
  top: 184px;
  left: 16px;
  right: 16px;
  max-width: 520px;
  z-index: 5;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
}

.notice,
.alert-box {
  pointer-events: auto;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.notice {
  border-left: 4px solid #b26a00;
  background: #fff4e5;
  color: #6b4200;
  padding: 10px 14px;
  font-size: 13px;
}

.alert-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-left: 4px solid #c62828;
  background: #fdecea;
  color: #8a1f1f;
  padding: 10px 14px;
  font-size: 13px;
}

.alert-text {
  flex: 1;
  font-weight: 500;
}

.alert-close-btn {
  background: none;
  border: none;
  color: #8a1f1f;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
  opacity: 0.8;
  transition: opacity 0.15s;
}

.alert-close-btn:hover {
  opacity: 1;
}

.layers-sheet,
.detail-sheet {
  bottom: 64px;
  max-width: 600px;
  margin: 0 auto;
}

.layers-sheet {
  max-height: 50vh;
  overflow-y: auto;
}
</style>
