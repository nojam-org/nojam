# Piano - US-009 Invio di segnalazioni viarie in tempo reale

**Riferimenti:** US-009; RF-009, RF-014; UC-009, UC-014
**Specifica:** `spec.md` di questa cartella

## Task
1. Modello della segnalazione con geometria e categoria - `src/models/Report.ts`
2. Servizio di creazione della segnalazione con validazione della categoria - `src/services/reportService.ts` (dipende da 1)
3. Endpoint di invio e di consultazione delle segnalazioni vicine - `src/routes/reports.ts`, `src/controllers/reportController.ts` (dipende da 2)
4. Protezione dell'invio per utenti autenticati - `src/middleware/auth.ts` (dipende da 3)
5. Propagazione in tempo reale agli altri utenti - `src/services/realtimeService.ts` (dipende da 3)
6. Vista di invio con rilevamento della posizione e rifinitura manuale - `frontend/src/views/ReportView.vue`, `frontend/src/components/ReportCategorySelector.vue` (dipende da 3, 5)
7. Coda locale per le segnalazioni in assenza di connessione - `frontend/src/utils/reportQueue.ts` (dipende da 6)

## Decisioni
- Le categorie di segnalazione sono quelle indicate in AC-US009-01 (incidente, rallentamento, meteo, spazzaneve).
- L'invio è limitato a un massimo di 3 passaggi per RNF-006 (AC-US009-05).

## Domande aperte
- Tecnologia per la propagazione in tempo reale (da confermare con il team).
- Modalità di trasmissione della coda locale al ripristino della rete (AC-US009-03).
- Gestione dell'allegato di foto, se previsto.

## Test
- [UNIT] Categoria non prevista: la segnalazione è rifiutata (AC-US009-01)
- [INT] Invio di una segnalazione valida da utente autenticato (AC-US009-01)
- [INT] Invio di una segnalazione senza autenticazione: l'operazione è bloccata (AC-US002-02, AC-US009-01)
- [E2E] Utente invia una segnalazione e la vede comparire sulla mappa entro 3 secondi (AC-US009-04)
- [E2E] Invio di una segnalazione in assenza di connessione, con trasmissione al ripristino (AC-US009-03)
- [E2E] Invio di una segnalazione in al massimo 3 passaggi (AC-US009-05)

## File modificati
- `src/models/Report.ts`
- `src/services/reportService.ts`, `src/services/realtimeService.ts`
- `src/controllers/reportController.ts`, `src/routes/reports.ts`, `src/middleware/auth.ts`
- `frontend/src/views/ReportView.vue`, `frontend/src/components/ReportCategorySelector.vue`
- `frontend/src/utils/reportQueue.ts`, `frontend/src/utils/geolocation.ts`
- `tests/segnalazioni-e-community/us-009.test.ts`
