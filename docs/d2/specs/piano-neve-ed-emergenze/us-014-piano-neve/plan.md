# Piano - US-014 Gestione e monitoraggio del Piano Neve

**Riferimenti:** US-014; RF-018; UC-018
**Specifica:** `spec.md` di questa cartella

## Task
1. Modello delle tratte del piano neve con fascia oraria e stato - `src/models/SnowSegment.ts`
2. Servizio di gestione delle tratte e aggiornamento dello stato - `src/services/snowPlanService.ts` (dipende da 1)
3. Endpoint PA di caricamento delle tratte e aggiornamento dello stato - `src/routes/admin.ts`, `src/controllers/snowPlanController.ts` (dipende da 2; US-013)
4. Aggiornamento dello stato dalle segnalazioni convalidate - `src/services/snowPlanService.ts`, `src/services/reportValidationService.ts` (dipende da 2; US-010, US-013)
5. Endpoint pubblico delle tratte con stato aggiornato - `src/routes/map.ts`, `src/controllers/snowPlanController.ts` (dipende da 2; US-002)
6. Vista di gestione del piano neve nella dashboard - `frontend/src/views/SnowPlanView.vue` (dipende da 3)
7. Livello piano neve con stato aggiornato sulla mappa pubblica - `frontend/src/components/SnowPlanLayer.vue` (dipende da 5; US-002)

## Decisioni
- Lo stato della tratta è aggiornato dall'operatore e dalle segnalazioni convalidate, senza tracciamento in tempo reale dei mezzi (AC-US014-02, AC-US014-03).
- Una tratta con stato non aggiornato oltre la fascia oraria è presentata come non confermata, con l'orario dell'ultimo aggiornamento (UC-018, eccezione 1).
- Il caricamento in blocco delle tratte riusa l'importazione massiva (US-018).

## Domande aperte
- Modalità di caricamento delle tratte programmate (AC-US014-01; US-018).
- Numero di segnalazioni convalidate necessario per aggiornare lo stato (AC-US014-02).
- Rappresentazione dello stato "non confermato" (UC-018, eccezione 1).

## Test
- [UNIT] Caricamento di una tratta con fascia oraria di intervento (AC-US014-01)
- [UNIT] Aggiornamento dello stato da operatore e da segnalazione convalidata (AC-US014-02)
- [UNIT] Tratta non aggiornata oltre la fascia oraria: stato non confermato con orario dell'ultimo aggiornamento (UC-018, eccezione 1)
- [INT] Mappa pubblica con lo stato aggiornato delle tratte (AC-US014-03)
- [E2E] Operatore PA carica le tratte, ne aggiorna lo stato e lo visualizza sulla mappa pubblica (AC-US014-01, AC-US014-03)

## File modificati
- `src/models/SnowSegment.ts`, `src/services/snowPlanService.ts`
- `src/controllers/snowPlanController.ts`, `src/routes/admin.ts`, `src/routes/map.ts`
- `src/services/reportValidationService.ts`
- `frontend/src/views/SnowPlanView.vue`, `frontend/src/components/SnowPlanLayer.vue`
- `tests/piano-neve-ed-emergenze/us-014.test.ts`
