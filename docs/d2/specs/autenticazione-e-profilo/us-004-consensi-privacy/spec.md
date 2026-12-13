# US-004 - Gestione dei consensi privacy e cookie

**Collegamenti:** RF-008, RF-037, RF-038; UC-008, UC-037, UC-038

**Epica:** autenticazione-e-profilo

**Story point:** 3

## User story

Come utente, voglio poter accettare o modificare in modo granulare i consensi al trattamento dei dati, alla geolocalizzazione e ai cookie in modo da tutelare la mia privacy durante l'uso dell'app.

## Criteri di accettazione

- AC-US004-01: Il sistema richiede l'accettazione dei Termini di Servizio e Privacy Policy in fase di registrazione e a ogni aggiornamento sostanziale.
- AC-US004-02: Al primo accesso viene mostrato un banner per la gestione granulare dei cookie e dei trattamenti non essenziali.
- AC-US004-03: La revoca del consenso alla geolocalizzazione comporta la disattivazione delle sole funzionalità che ne dipendono, avvisando l'utente.

## Architettura (impatto sul diagramma dei componenti)

- `CookieBanner` mostra le scelte al primo accesso: accettazione completa, rifiuto dei trattamenti non necessari o configurazione granulare. Le scelte vengono applicate immediatamente e i soli cookie tecnici restano sempre attivi.
- Il banner opera anche prima dell'autenticazione e applica localmente le scelte; `PrivacySettingsView` consente all'utente autenticato di consultare e modificare i consensi dalla sezione "Privacy e dati personali".
- `ConsentController` espone lo stato corrente, l'aggiornamento e lo storico dei consensi; `ConsentService` registra ogni variazione nella collezione `userConsents`.
- Durante la registrazione di US-001, il servizio dei consensi registra versione, data e ora dell'accettazione dei Termini di Servizio e della Privacy Policy. Una nuova versione sostanziale richiede una nuova accettazione prima di continuare a usare le funzionalità autenticate.
- Il composable `useGeolocation` verifica il consenso aggiornato e disattiva soltanto le funzionalità dipendenti dalla posizione, mostrando un avviso all'utente.
- Per l'estensione di UC-008, la richiesta di esportazione dei dati personali viene inviata al Servizio Email tramite il componente `Mailer`.

## Classi (impatto sul diagramma delle classi)

- `UserConsent`: `userId`, `tipoConsenso`, `valore`, `timestamp`, `versione`. La versione è valorizzata per le accettazioni dei documenti e facoltativa per gli altri consensi.
- `ConsentController`: `getConsents(req)`, `updateConsents(req)`, `getConsentHistory(req)`, `requestDataExport(req)`.
- `ConsentService`: `getConsents(userId)`, `updateConsents(userId, consensi)`, `getConsentHistory(userId)`, `recordTermsAcceptance(userId, versioni)`, `requestDataExport(userId)`.
- `ConsentSet` rappresenta lo stato corrente restituito dalle API; `ConsentRecord` rappresenta un evento dello storico. Sono DTO e non collezioni separate.
- `Mailer` e il composable `useGeolocation` non sono entità persistenti.

## API endpoint

Gli endpoint sono già documentati in `docs/oas3.yaml` e richiedono un utente autenticato.

- `GET /me/consents`: `200` con il `ConsentSet` corrente; `401` senza autenticazione valida.
- `PUT /me/consents`: `200` con i consensi aggiornati; `400` per combinazione o valori non conformi; `401` senza autenticazione valida.
- `GET /me/consents/history`: `200` con l'elenco dei `ConsentRecord`; `401` senza autenticazione valida.
- `POST /me/data-exports`: `202` per la richiesta di esportazione accettata; `401` senza autenticazione valida.

L'accettazione iniziale dei documenti avviene tramite `acceptedTerms` in `POST /auth/register`, documentato in US-001.

## Schema DB

Collezione `userConsents`:

- `userId`: riferimento all'utente;
- `tipoConsenso`: consenso o documento a cui si riferisce il record; per le API dei consensi i valori sono `technicalCookies`, `anonymousAnalytics`, `geolocation` e `routeTracking`;
- `valore`: scelta prestata o revocata;
- `timestamp`: data e ora della variazione;
- `versione`: versione dei Termini di Servizio o della Privacy Policy, quando applicabile;
- indice su `userId`, `tipoConsenso` e `timestamp` per ricostruire lo stato corrente e lo storico.

Ogni variazione produce un nuovo record; lo stato corrente è dato dall'ultimo record per ciascun tipo di consenso. Le scelte effettuate prima dell'autenticazione sono applicate localmente dal banner e non generano un record associato a un `userId` finché non esiste un account.

Differenza rispetto alle classi e ai DTO: `ConsentController`, `ConsentService` e `Mailer` non sono persistiti. `ConsentSet` è una vista aggregata dei record più recenti, mentre `ConsentRecord` è la rappresentazione API del singolo evento.

## Domande aperte

- Diciture definitive da mostrare nel banner e nei documenti da accettare.
- Modalità e durata della persistenza locale delle scelte effettuate prima dell'autenticazione.
- Elenco puntuale delle funzionalità da disattivare alla revoca della geolocalizzazione.
