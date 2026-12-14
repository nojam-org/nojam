# Piano - US-003 Gestione profilo e chiusura account (GDPR)

**Riferimenti:** US-003; RF-003, RF-007, RF-029; UC-003, UC-007, UC-029
**Specifica:** `spec.md` di questa cartella

## Task
1. Modello delle richieste di eliminazione account - `src/models/AccountDeletionRequest.ts`
2. Servizio di aggiornamento del profilo, logout e cancellazione con anonimizzazione dei contributi - `src/services/accountService.ts` (dipende da 1; US-001, US-009)
3. Endpoint di consultazione/modifica del profilo, logout e richiesta di eliminazione - `src/routes/users.ts`, `src/controllers/accountController.ts` (dipende da 2)
4. Conferma dell'identità tramite password o codice via email - `src/middleware/identityVerification.ts`, `src/services/verificationCodeService.ts` (dipende da 2)
5. Job di completamento dell'eliminazione e anonimizzazione - `src/jobs/accountDeletionJob.ts` (dipende da 2)
6. Vista del profilo e flusso di chiusura account - `frontend/src/views/ProfileView.vue`, `frontend/src/views/DeleteAccountView.vue` (dipende da 3, 4)

## Decisioni
- L'eliminazione richiede la conferma dell'identità prima di invalidare la sessione e rimuovere i dati (AC-US003-02).
- I contributi stradali vengono anonimizzati invece di essere cancellati, preservando le informazioni di viabilità (AC-US003-03).

## Domande aperte
- Campi del profilo effettivamente modificabili (AC-US003-01).
- Canale di conferma dell'identità tra password e codice via email (AC-US003-02).
- Modalità di anonimizzazione dei contributi stradali (AC-US003-03).

## Test
- [UNIT] Aggiornamento delle informazioni del profilo (AC-US003-01)
- [UNIT] Eliminazione account senza conferma dell'identità: richiesta rifiutata (AC-US003-02)
- [UNIT] Dati personali cancellati e contributi anonimizzati dopo la conferma (AC-US003-03)
- [E2E] Sessione invalidata al termine dell'eliminazione (AC-US003-03)
- [E2E] Logout dall'applicazione (RF-007)

## File modificati
- `src/models/AccountDeletionRequest.ts`, `src/services/accountService.ts`
- `src/controllers/accountController.ts`, `src/routes/users.ts`
- `src/middleware/identityVerification.ts`, `src/services/verificationCodeService.ts`
- `src/jobs/accountDeletionJob.ts`
- `frontend/src/views/ProfileView.vue`, `frontend/src/views/DeleteAccountView.vue`
- `tests/autenticazione-e-profilo/us-003.test.ts`
