# Piano - US-017 Gestione ruoli e audit log degli operatori PA

**Riferimenti:** US-017; RF-034, RF-035; UC-034, UC-035
**Specifica:** `spec.md` di questa cartella

## Task
1. Modello dei ruoli con permessi granulari - `src/models/Role.ts` (dipende da US-013)
2. Servizio di gestione dei ruoli e assegnazione agli operatori - `src/services/roleService.ts` (dipende da 1)
3. Endpoint di gestione dei ruoli e di assegnazione agli operatori - `src/routes/admin.ts`, `src/controllers/roleController.ts` (dipende da 2)
4. Estensione del controllo dei permessi ai ruoli personalizzati - `src/middleware/role.ts` (dipende da 2; US-013)
5. Log di audit non modificabile: rifiuto di modifica e cancellazione con tracciamento del tentativo - `src/models/AuditLog.ts`, `src/services/auditLogger.ts` (dipende da US-013)
6. Endpoint di consultazione del registro con filtri per operatore, azione e periodo - `src/routes/admin.ts`, `src/controllers/auditLogController.ts` (dipende da 5)
7. Viste di amministrazione dei ruoli e del registro di audit - `frontend/src/views/RolesView.vue`, `frontend/src/views/AuditLogView.vue` (dipende da 3, 6)

## Decisioni
- I ruoli personalizzati estendono il controllo degli accessi introdotto con US-013 (AC-US017-01).
- Non è consentito rimuovere l'ultimo ruolo con privilegi amministrativi (UC-034, eccezione 1).
- Ogni voce del log riporta autore, ruolo, azione, oggetto interessato, data e ora; modifica e cancellazione sono rifiutate e tracciate (AC-US017-02, AC-US017-03).
- Se l'archivio di audit non è scrivibile, l'azione operativa in corso viene bloccata (UC-035, eccezione 2).

## Domande aperte
- Elenco definitivo dei permessi granulari (AC-US017-01).
- Meccanismo tecnico di non modificabilità del log (AC-US017-03).
- Gestione delle sessioni attive al cambio di ruolo (UC-034, eccezione 2).

## Test
- [UNIT] Creazione di un ruolo con permessi granulari e applicazione al controllo degli accessi (AC-US017-01)
- [UNIT] Rimozione dell'ultimo ruolo amministrativo: operazione bloccata (UC-034, eccezione 1)
- [UNIT] Ogni azione PA genera una voce di audit con timestamp e autore (AC-US017-02)
- [UNIT] Tentativo di modifica o cancellazione di una voce: rifiutato e tracciato (AC-US017-03)
- [INT] Consultazione del registro filtrato per operatore, azione e intervallo temporale (UC-035)
- [E2E] Amministratore PA crea un ruolo, lo assegna a un operatore e verifica la voce nel registro (AC-US017-01, AC-US017-02)

## File modificati
- `src/models/Role.ts`, `src/models/AuditLog.ts`
- `src/services/roleService.ts`, `src/services/auditLogger.ts`
- `src/middleware/role.ts`
- `src/controllers/roleController.ts`, `src/controllers/auditLogController.ts`, `src/routes/admin.ts`
- `frontend/src/views/RolesView.vue`, `frontend/src/views/AuditLogView.vue`
- `tests/smart-governance-pa/us-017.test.ts`
