/// <reference lib="webworker" />
import { precacheAndRoute } from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import { CacheFirst } from "workbox-strategies";
import { ExpirationPlugin } from "workbox-expiration";
import { CacheableResponsePlugin } from "workbox-cacheable-response";

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: unknown[] };

const TILE_CACHE = "nojam-map-tiles";
/**
 * Limite della cache delle tessere: obiettivo di 50 MB (scelta del team).
 * Workbox limita il numero di voci, non i byte: 2500 tessere PNG di circa 20 KB
 * corrispondono a circa 50 MB. È una stima, da verificare con dati reali.
 */
const TILE_CACHE_MAX_ENTRIES = 2500;

precacheAndRoute(self.__WB_MANIFEST as never);

registerRoute(
  ({ url }) => /\/\d+\/\d+\/\d+\.png$/.test(url.pathname) && /openstreetmap|tile/.test(url.hostname),
  new CacheFirst({
    cacheName: TILE_CACHE,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: TILE_CACHE_MAX_ENTRIES,
        maxAgeSeconds: 30 * 24 * 60 * 60,
        purgeOnQuotaError: true,
      }),
    ],
  }),
);
