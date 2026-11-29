# US-002 - Consultazione della mappa interattiva senza autenticazione

**Collegamenti:** RF-006, RF-017; UC-006, UC-017
**Epica:** mappa-e-consultazione
**Story point:** 5

Come utente anonimo, voglio poter consultare la mappa interattiva del territorio visualizzando traffico, cantieri e ordinanze in modo da informarmi sulla viabilità senza l'obbligo di creare un account.

**Criteri di accettazione:**
- AC-US002-01: L'utente non autenticato visualizza i livelli di traffico, cantieri attivi, ordinanze comunali e zone del piano neve.
- AC-US002-02: Se l'utente tenta di accedere a funzionalità riservate (es. invio segnalazioni), il sistema blocca l'operazione e richiede l'autenticazione.
- AC-US002-03: In assenza di connessione, il sistema mostra l'ultima versione delle tessere della mappa memorizzata in cache.
- AC-US002-04: La mappa e gli eventi visualizzati si caricano entro 1,5 secondi per il 95% delle richieste.

**Domande aperte:**
- Fonte delle tessere della mappa (servizio di tile da individuare).
- Dimensione e politica di aggiornamento della cache delle tessere, da definire con il team.
