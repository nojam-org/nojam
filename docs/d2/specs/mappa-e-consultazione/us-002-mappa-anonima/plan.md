# Piano - US-002 Consultazione della mappa interattiva senza autenticazione

**Riferimenti:** US-002; RF-006, RF-017; UC-006, UC-017
**Specifica:** `spec.md` di questa cartella

## Task
1. Modello degli eventi di viabilità con geometria - `src/models/Event.ts`
2. Dati di esempio per cantieri, ordinanze e piano neve - `src/utils/seedEvents.ts` (dipende da 1)
3. Servizio di selezione degli eventi per area visualizzata - `src/services/mapService.ts` (dipende da 1)
4. Endpoint pubblico per gli eventi - `src/routes/events.ts`, `src/controllers/mapController.ts` (dipende da 3)
5. Vista della mappa interattiva con livelli selezionabili - `frontend/src/views/MapView.vue`, `frontend/src/components/MapLayers.vue` (dipende da 4)
6. Cache offline delle tessere - `frontend/src/sw.ts` (dipende da 5)
7. Blocco delle funzionalità riservate agli utenti anonimi - `frontend/src/router/guards.ts` (dipende da 5)

## Decisioni
- La mappa è accessibile senza autenticazione (RF-017).

## Domande aperte
- Scelta della libreria di visualizzazione della mappa e del servizio di tile (da confermare con il team).
- Meccanismo di cache offline delle tessere.
- Modalità di misurazione del tempo di caricamento per AC-US002-04 (strumento e ambiente di test).

## Test
- [UNIT] Selezione degli eventi per area visualizzata restituisce solo gli eventi dell'area (AC-US002-01)
- [INT] Consultazione degli eventi senza autenticazione (AC-US002-01)
- [E2E] Utente anonimo visualizza cantieri e ordinanze sulla mappa (AC-US002-01)
- [E2E] Tentativo di invio segnalazione da utente anonimo: l'operazione è bloccata e viene richiesta l'autenticazione (AC-US002-02)
- [E2E] Apertura della mappa offline: viene mostrata l'ultima versione in cache (AC-US002-03)
- [PERF] Caricamento della mappa e degli eventi entro 1,5 secondi nel 95% delle richieste (AC-US002-04)

## File modificati
- `src/models/Event.ts`
- `src/services/mapService.ts`, `src/controllers/mapController.ts`
- `src/routes/events.ts`, `src/utils/seedEvents.ts`
- `frontend/src/views/MapView.vue`, `frontend/src/components/MapLayers.vue`
- `frontend/src/router/guards.ts`, `frontend/src/sw.ts`
- `tests/mappa-e-consultazione/us-002.test.ts`
