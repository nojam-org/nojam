# Piano - US-021 Invio di feedback ed errori al Supporto Tecnico

**Riferimenti:** US-021; RF-012; UC-012
**Specifica:** `spec.md` di questa cartella

## Task
1. Modello dei ticket di supporto e degli allegati - `src/models/SupportTicket.ts`
2. Servizio di creazione e consultazione dei ticket - `src/services/supportService.ts` (dipende da 1)
3. Endpoint di invio e di stato del ticket - `src/routes/support.ts`, `src/controllers/supportController.ts` (dipende da 2)
4. Coda locale e invio differito alla riconnessione - `frontend/src/utils/offlineQueue.ts` (dipende da 3)
5. Form di segnalazione e vista dello stato dei ticket - `frontend/src/views/SupportView.vue` (dipende da 3)

## Decisioni
- Il riferimento univoco della richiesta è restituito nella risposta di creazione e mostrato all'utente (AC-US021-02).
- La coda locale riusa il meccanismo offline già previsto per le segnalazioni (US-009), senza duplicare la logica (AC-US021-03).

## Domande aperte
- Dimensione massima e formati degli allegati (AC-US021-01).
- Stati possibili del ticket (AC-US021-04).

## Test
- [UNIT] Creazione del ticket con restituzione del riferimento univoco (AC-US021-02)
- [UNIT] Salvataggio locale in assenza di connessione e invio alla riconnessione (AC-US021-03)
- [INT] Consultazione dello stato di un ticket aperto (AC-US021-04)
- [E2E] Utente invia un bug con allegato e riceve la conferma con riferimento (AC-US021-01, AC-US021-02)

## File modificati
- `src/models/SupportTicket.ts`, `src/services/supportService.ts`
- `src/routes/support.ts`, `src/controllers/supportController.ts`
- `frontend/src/utils/offlineQueue.ts`
- `frontend/src/views/SupportView.vue`
- `tests/supporto-e-feedback/us-021.test.ts`
