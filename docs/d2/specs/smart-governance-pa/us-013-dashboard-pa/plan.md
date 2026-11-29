# Piano - US-013 Dashboard di Smart Governance e gestione cantieri

**Riferimenti:** US-013; RF-019, RF-043, RF-045; UC-019, UC-043, UC-045
**Specifica:** `spec.md` di questa cartella

## Task
1. Registro delle azioni degli operatori e controllo dei permessi per ruolo - `src/models/AuditLog.ts`, `src/middleware/role.ts`
2. Autenticazione a più fattori degli operatori PA - `src/controllers/dashboardAuthController.ts` (dipende da US-001)
3. Gestione di cantieri, ordinanze e chiusure - `src/services/eventManagementService.ts` (dipende da US-002)
4. Endpoint di gestione degli eventi - `src/routes/admin.ts`, `src/controllers/eventManagementController.ts` (dipende da 3)
5. Validazione o rifiuto delle segnalazioni della community - `src/services/reportValidationService.ts` (dipende da US-010)
6. Endpoint di validazione e rifiuto delle segnalazioni - `src/routes/admin.ts`, `src/controllers/reportValidationController.ts` (dipende da 5)
7. Vista della dashboard PA - `frontend/src/views/DashboardView.vue` (dipende da 4, 6)

## Decisioni
- L'accesso alla dashboard richiede MFA e controllo degli accessi basato sui ruoli (AC-US013-01).
- Ogni azione dell'operatore è registrata nel log di audit (RF-035).
- Il giudizio dell'operatore prevale su quello automatico (AC-US013-04).

## Domande aperte
- Metodo di MFA da adottare (AC-US013-01).
- Elenco dei ruoli e dei permessi (da confermare con il team, in coerenza con RF-034).
- Meccanismo di propagazione delle modifiche entro 3 secondi (AC-US013-03).

## Test
- [UNIT] Operatore senza permesso di scrittura: l'operazione è rifiutata (AC-US013-01)
- [UNIT] Ogni azione amministrativa crea una voce nel log di audit (RF-035)
- [INT] Creazione, modifica e revoca di un cantiere da operatore autorizzato (AC-US013-02)
- [INT] Validazione di una segnalazione dalla dashboard, con prevalenza del giudizio dell'operatore (AC-US013-04)
- [E2E] Operatore PA pubblica un cantiere e lo visualizza sulla mappa pubblica entro 3 secondi (AC-US013-03)

## File modificati
- `src/models/AuditLog.ts`
- `src/middleware/role.ts`, `src/middleware/auth.ts`
- `src/controllers/dashboardAuthController.ts`, `src/controllers/eventManagementController.ts`, `src/controllers/reportValidationController.ts`
- `src/services/eventManagementService.ts`, `src/services/reportValidationService.ts`, `src/services/auditLogger.ts`
- `src/routes/admin.ts`
- `frontend/src/views/DashboardView.vue`
- `tests/smart-governance-pa/us-013.test.ts`
