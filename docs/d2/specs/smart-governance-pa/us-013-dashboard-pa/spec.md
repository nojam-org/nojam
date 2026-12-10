# US-013 - Dashboard di Smart Governance e gestione cantieri

**Collegamenti:** RF-019, RF-043, RF-045; UC-019, UC-043, UC-045
**Epica:** smart-governance-pa
**Story point:** 5

Come operatore PA accreditato, voglio accedere a una dashboard riservata con autenticazione a più fattori per pubblicare ordinanze e inserire cantieri o deviazioni stradali.

**Criteri di accettazione:**
- AC-US013-01: L'accesso alla dashboard richiede l'autenticazione a più fattori (MFA) e rispetta il controllo degli accessi basato sui ruoli (RBAC).
- AC-US013-02: L'operatore può creare, modificare o revocare manualmente cantieri, ordinanze e chiusure stradali.
- AC-US013-03: Le modifiche apportate dalla dashboard si propagano entro 3 secondi alla mappa pubblica e ai percorsi proposti agli utenti.
- AC-US013-04: L'operatore può validare o respingere le segnalazioni della community dalla dashboard, e il giudizio dell'operatore prevale su quello automatico.

**Domande aperte:**
- Metodo di autenticazione a più fattori da adottare.
- Ruoli e permessi granulari da prevedere (lettura, inserimento, modifica, validazione, pubblicazione).
