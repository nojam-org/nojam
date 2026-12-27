# Piano - US-002 Consultazione della mappa interattiva senza autenticazione

**Riferimenti:** US-002; RF-006, RF-017; UC-006, UC-017

**Specifica:** `spec.md` di questa cartella

## Task

1. Modello degli eventi di viabilità con tipologia, geometria GeoJSON e proprietà - `src/models/Event.ts`
2. Dati di esempio per traffico, cantieri, ordinanze, piano neve e allerte - `src/utils/seedEvents.ts` (dipende da 1)
3. Servizio di selezione degli eventi per livello e area visualizzata, dettaglio e conversione in `Feature`/`FeatureCollection` - `src/services/mapService.ts` (dipende da 1)
4. Endpoint pubblici per elenco e dettaglio degli eventi, con validazione di `layers` e `bbox` - `src/routes/events.ts`, `src/controllers/mapController.ts` (dipende da 3)
5. Vista della mappa interattiva con livelli selezionabili e pannello di dettaglio - `frontend/src/views/MapView.vue`, `frontend/src/components/MapLayers.vue` (dipende da 4)
6. Cache offline delle tessere e fallback del service worker con segnalazione dello stato disconnesso - `frontend/src/sw.ts` (dipende da 5)
7. Blocco delle funzionalità riservate agli utenti anonimi e richiesta di autenticazione - `frontend/src/router/guards.ts` (dipende da 5)
8. Misurazione delle prestazioni di caricamento della mappa e degli eventi - `tests/mappa-e-consultazione/us-002.test.ts` (dipende da 4, 5, 6)

## Decisioni

- La mappa e gli endpoint `/map/features` sono accessibili senza autenticazione (RF-017).
- Le risposte degli eventi seguono i DTO GeoJSON `Feature` e `FeatureCollection` definiti in `docs/oas3.yaml`.
- Per lo Sprint 1 gli eventi sono caricati tramite seed; l'ingestion automatica dalla PA è demandata a US-012.
- Le guardie frontend guidano l'utente al login, mentre il controllo di autorizzazione resta applicato anche dal backend sulle rotte protette.
- La cache delle tessere è locale al browser e non viene salvata in MongoDB.

- **Ambito territoriale: provincia di Trento.** Le query della mappa sono limitate alla provincia (`PROVINCE_BOUNDS` lato backend, `mapConfig.ts` lato frontend). I limiti sono un riquadro approssimativo che include il territorio provinciale e vanno confermati dal team; una `bbox` fuori dalla provincia restituisce `400`.
- **Cache delle tessere per numero di voci.** Workbox limita il numero di voci, non i byte: il limite di 50 MB è stimato come 2500 tessere, da verificare con dati reali.
- **Test E2E non ancora presenti.** I casi `[E2E]` del piano (visualizzazione dei livelli, blocco dell'invio segnalazioni, mappa offline) non sono ancora automatizzati; la verifica è stata manuale con screenshot. Il test di prestazione `[PERF]` è affidato a Lighthouse CI in un job dedicato.
- **Dipendenze aggiunte:** `maplibre-gl`, `vite-plugin-pwa`, `workbox-*`, `cors`.

## Domande aperte

- Servizio di tile da utilizzare e relative condizioni d'uso.
- Dimensione e politica di aggiornamento della cache delle tessere.
- Tecnologia di archiviazione locale e meccanismo di fallback del service worker.
- Strumento, ambiente e dataset per la misurazione del tempo di caricamento richiesto da AC-US002-04.

## Test

- [UNIT] Selezione degli eventi per livello e area visualizzata: restituisce solo gli elementi richiesti (AC-US002-01)
- [UNIT] Conversione di un evento in `Feature` GeoJSON e validazione di `layers` e `bbox` (AC-US002-01)
- [INT] Consultazione di elenco e dettaglio degli eventi senza autenticazione (AC-US002-01)
- [INT] Richiesta con livelli o `bbox` non conformi: risposta `400` (UC-048; contratto OpenAPI)
- [E2E] Utente anonimo visualizza traffico, cantieri, ordinanze e piano neve sulla mappa (AC-US002-01)
- [E2E] Tentativo di invio segnalazione da utente anonimo: operazione bloccata e richiesta di autenticazione (AC-US002-02)
- [E2E] Apertura della mappa offline: ultima versione in cache e stato di disconnessione visibili (AC-US002-03)
- [PERF] Caricamento della mappa e degli eventi entro 1,5 secondi nel 95% delle richieste (AC-US002-04)

## File modificati

- `src/models/Event.ts`
- `src/services/mapService.ts`, `src/controllers/mapController.ts`
- `src/routes/events.ts`, `src/utils/seedEvents.ts`
- `frontend/src/views/MapView.vue`, `frontend/src/components/MapLayers.vue`
- `frontend/src/router/guards.ts`, `frontend/src/sw.ts`
- `tests/mappa-e-consultazione/us-002.test.ts`
