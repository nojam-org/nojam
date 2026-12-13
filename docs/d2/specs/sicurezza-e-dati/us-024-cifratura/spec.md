# US-024 - Cifratura delle comunicazioni e dei dati sensibili

**Collegamenti:** RF-044; UC-044
**Epica:** sicurezza-e-dati
**Story point:** 5 (proposta, da confermare al team)

Come utente, voglio che tutte le comunicazioni con l'applicazione siano cifrate e che i miei dati sensibili siano protetti in modo da tutelare la mia privacy e la sicurezza del mio account.

**Criteri di accettazione:**
- AC-US024-01: Tutte le comunicazioni tra client, server e servizi terzi avvengono tramite TLS 1.2 o superiore; le connessioni in chiaro o con tentativo di downgrade vengono rifiutate.
- AC-US024-02: Password, token di sessione, posizioni GPS grezze e log di audit sono cifrati a riposo (le password con hashing sicuro e salato, gli altri dati con algoritmi robusti come AES-256).
- AC-US024-03: In caso di errore di decifratura, il sistema blocca l'accesso al record interessato, traccia l'anomalia nel log di audit e genera un alert per l'amministratore.

**Domande aperte:**
- Gestione e rotazione delle chiavi di cifratura (AC-US024-02).
- Algoritmo di hashing scelto per le password (AC-US024-02).
