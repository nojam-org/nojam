# Piano - US-006 Calcolo e ottimizzazione dei percorsi (Routing Predittivo)

**Riferimenti:** US-006; RF-016, RF-028; UC-016, UC-028
**Specifica:** `spec.md` di questa cartella

## Task
1. Integrazione con il motore di routing esterno - `src/services/routingClient.ts`
2. Servizio di calcolo del percorso che applica cantieri, ordinanze e criticità convalidate - `src/services/routingService.ts` (dipende da 1; US-002, US-009, US-010)
3. Modello dei viaggi pianificati - `src/models/PlannedTrip.ts`
4. Endpoint di calcolo del percorso e dei viaggi pianificati - `src/routes/routes.ts`, `src/controllers/routingController.ts` (dipende da 2, 3)
5. Protezione delle rotte personali - `src/middleware/auth.ts` (dipende da 4)
6. Promemoria del viaggio pianificato - `src/jobs/tripReminderJob.ts` (dipende da 3)
7. Vista di pianificazione del percorso con anteprima e salvataggio - `frontend/src/views/RoutePlannerView.vue` (dipende da 4, 6)

## Decisioni
- Il motore di routing fornisce il percorso base; il sistema lo arricchisce con cantieri, ordinanze e criticità convalidate (AC-US006-01).
- La stima dei rallentamenti per orari futuri usa le ordinanze programmate per la fascia oraria richiesta (AC-US006-02).

## Domande aperte
- Scelta del motore di routing (OSRM, Valhalla o altro) e del modello di hosting.
- Regole di convalida delle criticità della community da usare nel calcolo.
- Modalità di stima dei rallentamenti per fascia oraria.
- Anticipo del promemoria prima della partenza (AC-US006-04).

## Test
- [UNIT] Chiusura totale senza alternative: il sistema notifica l'impossibilità di raggiungere la destinazione (AC-US006-03)
- [UNIT] Cantiere programmato lungo il percorso: la durata stimata aumenta (AC-US006-01, AC-US006-02)
- [INT] Calcolo del percorso con coordinate valide (AC-US006-01)
- [INT] Salvataggio di un viaggio pianificato (AC-US006-04)
- [E2E] Utente pianifica un viaggio futuro e riceve il promemoria (AC-US006-02, AC-US006-04)

## File modificati
- `src/services/routingClient.ts`, `src/services/routingService.ts`
- `src/models/PlannedTrip.ts`
- `src/controllers/routingController.ts`, `src/routes/routes.ts`, `src/middleware/auth.ts`
- `src/jobs/tripReminderJob.ts`
- `frontend/src/views/RoutePlannerView.vue`
- `tests/routing-e-pianificazione/us-006.test.ts`
