# Piano - US-022 Parcheggi e trasporto pubblico sulla mappa

**Riferimenti:** US-022; RF-024; UC-024
**Specifica:** `spec.md` di questa cartella

## Task
1. Modello dei parcheggi e delle linee di trasporto pubblico - `src/models/Parking.ts`, `src/models/TransitLine.ts`
2. Servizio di recupero dei dati in tempo reale e dell'ultimo valore noto - `src/services/mobilityService.ts` (dipende da 1)
3. Endpoint dei livelli mobilità - `src/routes/map.ts`, `src/controllers/mobilityController.ts` (dipende da 2)
4. Livello "Parcheggi e mobilità pubblica" sulla mappa - `frontend/src/components/MobilityLayer.vue` (dipende da 3; US-002)
5. Dettaglio parcheggio con avvio dell'itinerario - `frontend/src/components/ParkingDetails.vue` (dipende da 4; US-006)
6. Filtri per colonnine di ricarica EV e stalli riservati - `frontend/src/components/MobilityFilters.vue` (dipende da 4)

## Decisioni
- In assenza di dati in tempo reale la mappa mostra l'ultimo valore noto con l'orario del rilevamento (AC-US022-02).
- La selezione di un parcheggio avvia il calcolo dell'itinerario verso di esso (AC-US022-03).

## Domande aperte
- Fonti dei dati in tempo reale di parcheggi e trasporto pubblico (AC-US022-01).
- Definizione di "ultimo valore noto" e relativo orario di rilevamento (AC-US022-02).

## Test
- [INT] Attivazione del livello mobilità: parcheggi e linee sulla mappa (AC-US022-01)
- [UNIT] Dati in tempo reale non disponibili: ultimo valore noto con orario (AC-US022-02)
- [E2E] Selezione di un parcheggio e avvio dell'itinerario (AC-US022-03)
- [E2E] Filtri per colonnine EV e stalli riservati (AC-US022-04)

## File modificati
- `src/models/Parking.ts`, `src/models/TransitLine.ts`
- `src/services/mobilityService.ts`, `src/controllers/mobilityController.ts`, `src/routes/map.ts`
- `frontend/src/components/MobilityLayer.vue`, `frontend/src/components/ParkingDetails.vue`, `frontend/src/components/MobilityFilters.vue`
- `tests/mappa-e-mobilita/us-022.test.ts`
