# Piano - US-004 Gestione dei consensi privacy e cookie

**Riferimenti:** US-004; RF-008, RF-037, RF-038; UC-008, UC-037, UC-038
**Specifica:** `spec.md` di questa cartella

## Task
1. Modello dei consensi dell'utente - `src/models/UserConsent.ts`
2. Servizio di salvataggio e lettura dei consensi - `src/services/consentService.ts` (dipende da 1)
3. Endpoint di gestione dei consensi del profilo - `src/routes/users.ts`, `src/controllers/consentController.ts` (dipende da 2)
4. Banner cookie con gestione granulare - `frontend/src/components/CookieBanner.vue` (dipende da 3)
5. Vista delle impostazioni privacy - `frontend/src/views/PrivacySettingsView.vue` (dipende da 3)
6. Disattivazione delle funzionalità legate alla geolocalizzazione alla revoca del consenso - `frontend/src/composables/useGeolocation.ts` (dipende da 5)

## Decisioni
- I consensi sono registrati con data e versione, per gestire gli aggiornamenti sostanziali dei Termini e della Privacy Policy (AC-US004-01).

## Domande aperte
- Elenco definitivo dei tipi di consenso e modalità di persistenza (da confermare con il team).
- Comportamento esatto delle funzionalità disattivate alla revoca della geolocalizzazione.

## Test
- [UNIT] Accettazione dei Termini e Privacy Policy registrata alla registrazione (AC-US004-01)
- [UNIT] Aggiornamento sostanziale dei Termini richiede una nuova accettazione (AC-US004-01)
- [E2E] Primo accesso: il banner cookie consente la gestione granulare (AC-US004-02)
- [E2E] Revoca della geolocalizzazione: le funzionalità dipendenti vengono disattivate con avviso (AC-US004-03)

## File modificati
- `src/models/UserConsent.ts`
- `src/services/consentService.ts`, `src/controllers/consentController.ts`
- `src/routes/users.ts`
- `frontend/src/components/CookieBanner.vue`, `frontend/src/views/PrivacySettingsView.vue`
- `frontend/src/composables/useGeolocation.ts`
- `tests/autenticazione-e-profilo/us-004.test.ts`
