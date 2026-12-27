# Piano - US-004 Gestione dei consensi privacy e cookie

**Riferimenti:** US-004; RF-008, RF-037, RF-038; UC-008, UC-037, UC-038

**Specifica:** `spec.md` di questa cartella

## Task

1. Modello `UserConsent` con utente, tipo di consenso, valore, timestamp e versione dei documenti - `src/models/UserConsent.ts`
2. Servizio per stato corrente, aggiornamento, storico e registrazione dell'accettazione di Termini e Privacy Policy durante US-001 - `src/services/consentService.ts` (dipende da 1)
3. Endpoint autenticati per lettura, modifica e storico dei consensi - `src/routes/users.ts`, `src/controllers/consentController.ts` (dipende da 2)
4. Richiesta di esportazione dei dati personali con invio tramite Servizio Email - `src/services/consentService.ts`, `src/utils/mailer.ts`, `src/routes/users.ts` (dipende da 2)
5. Banner cookie con accettazione completa, rifiuto dei trattamenti non necessari, scelta granulare e applicazione locale prima dell'autenticazione - `frontend/src/components/CookieBanner.vue` (dipende da 3)
6. Vista delle impostazioni privacy per consultare e revocare i consensi e richiedere l'esportazione - `frontend/src/views/PrivacySettingsView.vue` (dipende da 3, 4)
7. Disattivazione selettiva delle funzionalità legate alla geolocalizzazione alla revoca del consenso, con avviso all'utente - `frontend/src/composables/useGeolocation.ts` (dipende da 6)

## Decisioni

- I consensi e le accettazioni dei documenti sono registrati con data e versione; ogni variazione produce un nuovo record e lo stato corrente è dato dal record più recente per tipo.
- I cookie tecnici restano sempre attivi; i trattamenti non essenziali dipendono dalla scelta dell'utente.
- Le scelte espresse prima dell'autenticazione sono applicate localmente e non generano record con `userId` finché non esiste un account.
- La revoca della geolocalizzazione disattiva soltanto le funzionalità dipendenti e non limita le altre funzioni dell'applicazione.
- Gli endpoint e i DTO seguono i contratti già definiti in `docs/oas3.yaml`.

## Stato di implementazione

- **Testi legali provvisori (da completare):** i testi di Termini di Servizio, Privacy Policy e del banner cookie sono placeholder. Il team legale deve fornire i testi definitivi; alla loro approvazione va aggiornata la versione in `src/config/documents.ts` (backend) e `frontend/src/utils/documents.ts`, così gli utenti riaccettano i documenti.
- **Esportazione dei dati (UC-008, estensione):** rimandata fuori dallo Sprint 1 (decisione del team); `POST /me/data-exports` non è implementato.
- **Elenco delle funzionalità disattivate alla revoca della geolocalizzazione:** centratura della mappa, tracciamento del percorso, alert di prossimità, suggerimenti basati sulla posizione (`frontend/src/composables/useGeolocation.ts`).

## Domande aperte

- Diciture definitive da mostrare nel banner e nei documenti da accettare.
- Modalità e durata della persistenza locale delle scelte effettuate prima dell'autenticazione.
- Elenco puntuale delle funzionalità disattivate alla revoca della geolocalizzazione.

## Test

- [UNIT] Accettazione dei Termini e della Privacy Policy alla registrazione: sono conservati valore, timestamp e versione (AC-US004-01)
- [UNIT] Aggiornamento sostanziale dei Termini: è richiesta una nuova accettazione (AC-US004-01)
- [UNIT] Ogni modifica aggiunge un record e lo stato corrente usa il più recente (AC-US004-02; UC-008)
- [INT] Lettura, aggiornamento e storico dei consensi da utente autenticato; richieste anonime rifiutate (AC-US004-02)
- [INT] Richiesta di esportazione dei dati personali: risposta `202` e invio tramite Servizio Email (UC-008, estensione 1)
- [E2E] Primo accesso: accettazione completa, rifiuto dei trattamenti non necessari e gestione granulare dal banner (AC-US004-02)
- [E2E] Nessuna scelta nel banner: restano attivi soltanto i cookie tecnici e il banner viene riproposto (UC-038)
- [E2E] Revoca della geolocalizzazione: le sole funzionalità dipendenti vengono disattivate con avviso (AC-US004-03)

## File modificati

- `src/models/UserConsent.ts`
- `src/services/consentService.ts`, `src/controllers/consentController.ts`
- `src/routes/users.ts`, `src/utils/mailer.ts`
- `frontend/src/components/CookieBanner.vue`, `frontend/src/views/PrivacySettingsView.vue`
- `frontend/src/composables/useGeolocation.ts`
- `tests/autenticazione-e-profilo/us-004.test.ts`
