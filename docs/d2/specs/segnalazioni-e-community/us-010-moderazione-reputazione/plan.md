# Piano - US-010 Moderazione automatica e punteggio di reputazione

**Riferimenti:** US-010; RF-011, RF-015, RF-022, RF-025; UC-011, UC-015, UC-022, UC-025
**Specifica:** `spec.md` di questa cartella

## Task
1. Campi di reputazione e badge dell'utente - `src/models/User.ts`
2. Motore di valutazione dell'affidabilità delle segnalazioni - `src/services/reliabilityEngine.ts` (dipende da 1)
3. Conferma delle segnalazioni da parte di altri utenti - `src/routes/reports.ts`, `src/controllers/reportController.ts` (dipende da 2)
4. Job di decadimento delle segnalazioni non confermate - `src/jobs/reportDecayJob.ts` (dipende da 2)
5. Aggiornamento del punteggio di reputazione e assegnazione dei badge - `src/services/reputationService.ts` (dipende da 1)
6. Endpoint di consultazione della reputazione e dello storico - `src/routes/users.ts`, `src/controllers/userController.ts` (dipende da 5)
7. Vista della reputazione con storico e badge - `frontend/src/views/ReputationView.vue` (dipende da 6)

## Decisioni
- La valutazione incrocia dati ufficiali PA e conferme degli utenti (AC-US010-01).
- Le segnalazioni non confermate decadono automaticamente; quelle smentite vengono rimosse con penalità (AC-US010-02).

## Domande aperte
- Formula dell'indice di affidabilità (pesi, limiti delle conferme, bonus per dati PA).
- Tempo limite di decadimento delle segnalazioni non confermate.
- Entità della penalità e soglie di reputazione per l'assegnazione dei badge.
- Elenco dei badge da prevedere.

## Test
- [UNIT] Segnalazione incrociata con dati PA: l'affidabilità calcolata è maggiore rispetto a una segnalazione isolata (AC-US010-01)
- [UNIT] Segnalazione smentita: il segnalatore riceve una penalità (AC-US010-02)
- [INT] Conferma di una segnalazione da parte di un altro utente aggiorna l'affidabilità (AC-US010-01)
- [INT] Consultazione della reputazione e dello storico delle segnalazioni (AC-US010-03, AC-US010-04)
- [E2E] Utente raggiunge una soglia di reputazione e ottiene il badge nel profilo (AC-US010-03)

## File modificati
- `src/models/User.ts`, `src/models/Report.ts`
- `src/services/reliabilityEngine.ts`, `src/services/reputationService.ts`
- `src/controllers/reportController.ts`, `src/controllers/userController.ts`
- `src/routes/reports.ts`, `src/routes/users.ts`, `src/jobs/reportDecayJob.ts`
- `frontend/src/views/ReputationView.vue`
- `tests/segnalazioni-e-community/us-010.test.ts`
