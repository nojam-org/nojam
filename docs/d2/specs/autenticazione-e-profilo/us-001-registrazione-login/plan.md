# Piano - US-001 Registrazione utente standard e tramite identità digitale

**Riferimenti:** US-001; RF-001, RF-002, RF-049; UC-001, UC-002, UC-049

**Specifica:** `spec.md` di questa cartella

## Task

1. Modello `User` con dati di registrazione, stato di verifica, identità federata e campi tecnici per verifica email e recupero password - `src/models/User.ts`
2. Registrazione con email e password, validazione dell'input e hashing della password - `src/services/authService.ts`, `src/utils/password.ts` (dipende da 1)
3. Invio e nuovo invio dell'email di verifica, conferma dell'account - `src/utils/mailer.ts`, `src/services/authService.ts` (dipende da 2)
4. Endpoint di registrazione, verifica e nuovo invio - `src/routes/auth.ts`, `src/controllers/authController.ts` (dipende da 3)
5. Login con credenziali, blocco degli account non verificati e rilascio del token di sessione - `src/services/authService.ts`, `src/utils/jwt.ts` (dipende da 1, 2)
6. Login tramite Google SSO e associazione dell'identità federata - `src/services/googleAuthService.ts` (dipende da 1)
7. Endpoint di login locale e federato - `src/routes/auth.ts`, `src/controllers/authController.ts` (dipende da 5, 6)
8. Recupero della password tramite email e relativo endpoint - `src/services/authService.ts`, `src/utils/mailer.ts`, `src/routes/auth.ts` (dipende da 3, 5)
9. Middleware di verifica della sessione e controllo dei permessi per ruolo - `src/middleware/auth.ts` (dipende da 5)
10. Viste di registrazione e login, inclusi avvio del recupero password e scelta del provider - `frontend/src/views/RegistrationView.vue`, `frontend/src/views/LoginView.vue` (dipende da 4, 7, 8)

## Decisioni

- Il login tramite Google SSO è il provider di riferimento dello Sprint 1; SPID e CIE sono previsti come estensione futura del provider di identità, salvo diversa conferma del team.
- Gli account standard nascono non verificati e non possono aprire una sessione prima della conferma email.
- L'accettazione dei Termini di Servizio e della Privacy Policy è registrata tramite il servizio dei consensi di US-004.
- Gli endpoint e i DTO seguono i contratti già definiti in `docs/oas3.yaml`.

## Domande aperte

- Regole di validazione dei campi, inclusi requisiti della password ed età minima.
- Scelta della libreria di hashing della password e dell'algoritmo di firma del token di sessione.
- Durata del link di verifica, comportamento in caso di scadenza e durata/modalità di rinnovo del token di sessione.
- Servizio esterno per l'invio delle email.
- Effettiva integrazione di SPID e CIE nel perimetro D2.

## Test

- [UNIT] Registrazione con campi obbligatori mancanti o non validi: l'operazione è rifiutata (AC-US001-01)
- [INT] Registrazione con email già presente o senza accettazione dei documenti: l'operazione è rifiutata (AC-US001-01; UC-001, UC-037)
- [INT] Registrazione con dati validi: l'account è creato non verificato e viene inviata l'email (AC-US001-02)
- [INT] Verifica email con token valido, non valido o scaduto e nuovo invio se il Servizio Email non era raggiungibile (AC-US001-02; UC-001)
- [INT] Login con credenziali valide: viene restituita una sessione con i permessi del ruolo (AC-US001-01; UC-002, UC-006)
- [INT] Login con account non verificato: accesso bloccato e possibilità di richiedere un nuovo invio (AC-US001-03; UC-002)
- [INT] Login con provider Google: l'accesso è completato con un account associato (AC-US001-01; UC-049)
- [INT] Credenziali errate, token federato non valido o provider che rifiuta l'autenticazione: errore e nessuna sessione (AC-US001-03)
- [INT] Recupero password con richiesta conforme: risposta `202` e invio dell'email (UC-002, estensione 1)
- [E2E] Flusso completo: registrazione, verifica email e primo accesso (AC-US001-01, AC-US001-02)

## File modificati

- `src/models/User.ts`
- `src/services/authService.ts`, `src/services/googleAuthService.ts`
- `src/utils/password.ts`, `src/utils/jwt.ts`, `src/utils/mailer.ts`
- `src/controllers/authController.ts`, `src/routes/auth.ts`, `src/middleware/auth.ts`
- `frontend/src/views/RegistrationView.vue`, `frontend/src/views/LoginView.vue`
- `tests/autenticazione-e-profilo/us-001.test.ts`
