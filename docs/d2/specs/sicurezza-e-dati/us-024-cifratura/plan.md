# Piano - US-024 Cifratura delle comunicazioni e dei dati sensibili

**Riferimenti:** US-024; RF-044; UC-044
**Specifica:** `spec.md` di questa cartella

## Task
1. Configurazione TLS 1.2+ con rifiuto di connessioni in chiaro e downgrade - `src/config/tls.ts`, `src/app.ts`
2. Utility di cifratura a riposo per i campi sensibili (AES-256) - `src/utils/crypto.ts`
3. Hashing salato delle password - `src/services/authService.ts` (dipende da 2; US-001)
4. Cifratura di token, posizioni GPS grezze e log di audit - `src/models/AuditLog.ts`, `src/services/locationService.ts` (dipende da 2; US-017)
5. Gestione dell'errore di decifratura con blocco del record, log di audit e alert - `src/services/decryptionErrorService.ts` (dipende da 2, 4)

## Decisioni
- La cifratura a riposo usa AES-256 per i dati generici e hashing salato per le password (AC-US024-02).
- Un errore di decifratura blocca l'accesso al solo record coinvolto, senza interrompere il servizio (AC-US024-03).

## Domande aperte
- Gestione e rotazione delle chiavi di cifratura (AC-US024-02).
- Algoritmo di hashing per le password (AC-US024-02).

## Test
- [UNIT] Rifiuto di connessioni in chiaro e di versioni TLS inferiori a 1.2 (AC-US024-01)
- [UNIT] Cifratura e decifratura dei campi sensibili con AES-256 (AC-US024-02)
- [UNIT] Blocco del record e alert in caso di errore di decifratura (AC-US024-03)
- [INT] Verifica che password, token e posizioni grezze siano memorizzati cifrati (AC-US024-02)
- [E2E] Connessione HTTP in chiaro rifiutata dall'applicazione (AC-US024-01)

## File modificati
- `src/config/tls.ts`, `src/app.ts`
- `src/utils/crypto.ts`
- `src/services/authService.ts`, `src/services/locationService.ts`
- `src/models/AuditLog.ts`
- `src/services/decryptionErrorService.ts`
- `tests/sicurezza-e-dati/us-024.test.ts`
