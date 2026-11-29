# Piano - US-001 Registrazione utente standard e tramite identità digitale

**Riferimenti:** US-001; RF-001, RF-002, RF-049; UC-001, UC-002, UC-049
**Specifica:** `spec.md` di questa cartella

## Task
1. Modello utente con i campi di registrazione e stato dell'account - `src/models/User.ts`
2. Registrazione con email e password, con hashing della password - `src/services/authService.ts`, `src/utils/password.ts` (dipende da 1)
3. Invio dell'email di verifica e conferma dell'account - `src/utils/mailer.ts`, `src/services/authService.ts` (dipende da 2)
4. Endpoint di registrazione e di verifica - `src/routes/auth.ts`, `src/controllers/authController.ts` (dipende da 3)
5. Login con credenziali e rilascio del token di sessione - `src/services/authService.ts`, `src/utils/jwt.ts` (dipende da 1, 2)
6. Login tramite Google SSO - `src/services/googleAuthService.ts` (dipende da 1)
7. Endpoint di login - `src/routes/auth.ts`, `src/controllers/authController.ts` (dipende da 5, 6)
8. Viste di registrazione e di login - `frontend/src/views/RegistrationView.vue`, `frontend/src/views/LoginView.vue` (dipende da 4, 7)

## Decisioni
- Il login tramite Google SSO è il provider di riferimento del D2; SPID e CIE sono previsti come estensione futura del provider di identità.

## Domande aperte
- Scelta della libreria di hashing della password e dell'algoritmo di firma del token di sessione (da confermare con il team).
- Durata e modalità di rinnovo del token di sessione.
- Modalità di invio dell'email di verifica (servizio esterno da individuare).

## Test
- [UNIT] Registrazione con campi obbligatori mancanti: l'operazione è rifiutata (AC-US001-01)
- [INT] Registrazione con dati validi: l'account è creato in attesa di verifica e viene inviata l'email (AC-US001-02)
- [INT] Login con provider Google: l'accesso è completato con un account associato (AC-US001-01)
- [INT] Credenziali errate o provider che rifiuta l'autenticazione: viene mostrato un errore e l'accesso è bloccato (AC-US001-03)
- [E2E] Flusso completo: registrazione, verifica email e primo accesso

## File modificati
- `src/models/User.ts`
- `src/services/authService.ts`, `src/services/googleAuthService.ts`
- `src/utils/password.ts`, `src/utils/jwt.ts`, `src/utils/mailer.ts`
- `src/controllers/authController.ts`, `src/routes/auth.ts`
- `frontend/src/views/RegistrationView.vue`, `frontend/src/views/LoginView.vue`
- `tests/autenticazione-e-profilo/us-001.test.ts`
