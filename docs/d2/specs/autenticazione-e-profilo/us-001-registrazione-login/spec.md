# US-001 - Registrazione utente standard e tramite identità digitale

**Collegamenti:** RF-001, RF-002, RF-049; UC-001, UC-002, UC-049
**Epica:** autenticazione-e-profilo
**Story point:** 3

Come utente anonimo, voglio poter creare un account standard o autenticarmi tramite provider terzi e sistemi di identità digitale (Google SSO, SPID, CIE) in modo da accedere alle funzionalità personali e contributive della piattaforma.

**Criteri di accettazione:**
- AC-US001-01: L'utente può registrarsi inserendo nome, cognome, email e data di nascita oppure selezionando un provider esterno (Google SSO, SPID, CIE).
- AC-US001-02: Il sistema invia un'email di verifica all'indirizzo fornito prima di completare la creazione dell'account standard.
- AC-US001-03: In caso di credenziali errate o autenticazione rifiutata dal provider terzo, il sistema mostra un messaggio di errore e blocca l'accesso.

**Domande aperte:**
- Sono da definire le regole di validazione dei campi del form di registrazione (formato email, requisiti della password, età minima).
- Sono da definire la durata di validità del link di verifica e il comportamento in caso di scadenza.
- Il provider Google SSO è indicato come riferimento; SPID e CIE sono previsti come integrazione futura, da confermare con il team per il perimetro del D2.
