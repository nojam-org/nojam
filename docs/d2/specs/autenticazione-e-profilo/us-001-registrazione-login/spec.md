# US-001 - Registrazione utente standard e tramite identità digitale

**Collegamenti:** RF-001, RF-002, RF-049; UC-001, UC-002, UC-049

**Epica:** autenticazione-e-profilo

**Story point:** 3

## User story

Come utente anonimo, voglio poter creare un account standard o autenticarmi tramite provider terzi e sistemi di identità digitale (Google SSO, SPID, CIE) in modo da accedere alle funzionalità personali e contributive della piattaforma.

## Criteri di accettazione

- AC-US001-01: L'utente può registrarsi inserendo nome, cognome, email e data di nascita oppure selezionando un provider esterno (Google SSO, SPID, CIE).
- AC-US001-02: Il sistema invia un'email di verifica all'indirizzo fornito prima di completare la creazione dell'account standard.
- AC-US001-03: In caso di credenziali errate o autenticazione rifiutata dal provider terzo, il sistema mostra un messaggio di errore e blocca l'accesso.

## Architettura (impatto sul diagramma dei componenti)

- Il frontend aggiunge `RegistrationView` e `LoginView`, che comunicano con il componente di autenticazione del backend.
- `AuthController` espone registrazione, verifica email, recupero password e login; `AuthService` contiene la logica sugli account standard e sulle sessioni.
- `GoogleAuthService` gestisce il flusso OAuth 2.0 / OpenID Connect con il provider di identità e associa l'identità esterna a un account locale. SPID e CIE riusano la stessa interfaccia quando vengono integrati.
- `Mailer` invia le email di verifica e di recupero password tramite il Servizio Email esterno.
- Il middleware di autenticazione verifica la sessione e applica i permessi del ruolo; gli account standard non verificati non possono aprire una sessione.
- La collezione `users` conserva gli account. L'accettazione dei documenti richiesta durante la registrazione è registrata tramite il servizio dei consensi di US-004.

## Classi (impatto sul diagramma delle classi)

- `User`: `id`, `firstName`, `lastName`, `email`, `birthDate`, `phone`, `role`, `verified`, `provider`, `providerUserId`.
- `AuthController`: `register(req)`, `verifyEmail(req)`, `resendVerificationEmail(req)`, `login(req)`, `federatedLogin(req)`, `requestPasswordRecovery(req)`.
- `AuthService`: `register(dati)`, `verifyEmail(token)`, `resendVerificationEmail(email)`, `login(email, password)`, `requestPasswordRecovery(email)`.
- `GoogleAuthService`: `authenticate(provider, authorizationCode, redirectUri)` e associazione dell'identità federata all'account locale.
- `AuthMiddleware`: `verifySession(req)` e `requireRole(ruolo)`.
- `Mailer`: `sendVerificationEmail(email, token)` e `sendPasswordRecoveryEmail(email, token)`.
- `RegisterRequest`, `LoginRequest`, `FederatedLoginRequest`, `Session` e `User` del contratto OpenAPI sono DTO di ingresso/uscita, non ulteriori entità persistenti.

## API endpoint

Gli endpoint sono quelli già documentati in `docs/oas3.yaml` e non richiedono autenticazione pregressa.

- `POST /auth/register`: `201` con l'account in stato non verificato; `400` per dati mancanti/non validi, email già registrata o mancata accettazione dei documenti.
- `POST /auth/verify-email`: `204` se l'indirizzo è verificato; `400` per token non valido o scaduto.
- `POST /auth/verify-email/resend`: `202` per la richiesta di nuovo invio; `400` per richiesta non conforme.
- `POST /auth/login`: `200` con token e utente; `400` per richiesta non conforme; `401` per credenziali errate o account non verificato.
- `POST /auth/federated/{provider}`: `200` con token e utente; `400` per richiesta non conforme; `401` se il provider rifiuta l'autenticazione o il token non è valido. I valori previsti dal contratto sono `google`, `spid`, `cie`.
- `POST /auth/password-recovery`: `202` per la richiesta accettata; `400` per richiesta non conforme.

## Schema DB

Collezione `users`:

- `firstName`, `lastName`, `email`, `birthDate`, `role`, `verified`, `provider`;
- `phone` e `providerUserId` facoltativi;
- `passwordHash` per gli account con credenziali locali;
- `emailVerificationTokenHash` ed `emailVerificationExpiresAt` per la verifica;
- `passwordResetTokenHash` e `passwordResetExpiresAt` per il recupero password;
- indice di unicità su `email`; l'identità federata è collegata tramite `provider` e `providerUserId`.

Differenza rispetto alle classi e ai DTO: `AuthController`, `AuthService`, `GoogleAuthService`, `AuthMiddleware` e `Mailer` non sono persistiti. Password, token di verifica, token di recupero e token di sessione non vengono restituiti nel DTO `User`; il token di sessione compare soltanto nel DTO `Session`.

## Domande aperte

- Regole di validazione dei campi del form, inclusi requisiti della password ed età minima.
- Libreria di hashing della password e algoritmo di firma del token di sessione.
- Durata del link di verifica e comportamento in caso di scadenza.
- Durata e modalità di rinnovo del token di sessione.
- Servizio esterno per l'invio delle email.
- Google SSO è il provider di riferimento dello Sprint 1; l'effettiva integrazione di SPID e CIE nel perimetro D2 resta da confermare con il team.
