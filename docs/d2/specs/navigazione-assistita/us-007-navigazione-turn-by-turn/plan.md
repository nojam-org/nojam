# Piano - US-007 Navigazione assistita Turn-by-Turn e simulazione

**Riferimenti:** US-007; RF-030, RF-031, RF-032; UC-030, UC-031, UC-032
**Specifica:** `spec.md` di questa cartella

## Task
1. Client di geocoding per indirizzi e punti di interesse - `src/services/geocodingClient.ts`
2. Endpoint di ricerca indirizzi e POI - `src/routes/search.ts`, `src/controllers/searchController.ts` (dipende da 1)
3. Servizio di istruzioni turn-by-turn a partire dal percorso - `src/services/turnByTurnService.ts` (dipende da US-006)
4. Monitoraggio della posizione e ricalcolo in caso di deviazione - `src/services/navigationService.ts` (dipende da 3; US-006)
5. Simulazione animata del viaggio - `src/services/simulationService.ts` (dipende da 3)
6. Vista di navigazione con anteprima, indicazioni a contrasto elevato e simulazione - `frontend/src/views/NavigationView.vue`, `frontend/src/components/TurnInstructions.vue` (dipende da 2, 3, 4, 5)
7. Sintesi vocale delle indicazioni - `frontend/src/composables/useVoiceGuidance.ts` (dipende da 6)

## Decisioni
- L'anteprima del tracciato usa il percorso calcolato dal motore di routing prima della partenza (AC-US007-01).
- Il ricalcolo viene attivato da deviazioni rilevate via GPS o da nuove criticità sul percorso (AC-US007-03).
- Durante la guida la vista usa contrasto elevato e indicazioni sintetiche (AC-US007-05).

## Domande aperte
- Provider di geocoding e modalità di gestione delle quote (AC-US007-01).
- Soglia di deviazione che innesca il ricalcolo (AC-US007-03).
- Modalità di sintesi vocale e lingue supportate (AC-US007-02).

## Test
- [INT] Ricerca di un indirizzo e di un POI con visualizzazione dei risultati sulla mappa (AC-US007-01)
- [UNIT] Aggiornamento delle istruzioni al variare della posizione GPS (AC-US007-02)
- [UNIT] Ricalcolo automatico in caso di deviazione e di nuova criticità (AC-US007-03)
- [E2E] Avvio della simulazione animata prima della partenza (AC-US007-04)
- [E2E] Vista a contrasto elevato durante la guida (AC-US007-05)

## File modificati
- `src/services/geocodingClient.ts`, `src/services/turnByTurnService.ts`
- `src/services/navigationService.ts`, `src/services/simulationService.ts`
- `src/routes/search.ts`, `src/controllers/searchController.ts`
- `frontend/src/views/NavigationView.vue`, `frontend/src/components/TurnInstructions.vue`
- `frontend/src/composables/useVoiceGuidance.ts`
- `tests/navigazione-assistita/us-007.test.ts`
