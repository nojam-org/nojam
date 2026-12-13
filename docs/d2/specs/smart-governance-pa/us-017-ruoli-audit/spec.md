# US-017 - Gestione ruoli e audit log degli operatori PA

**Collegamenti:** RF-034, RF-035; UC-034, UC-035
**Epica:** smart-governance-pa
**Story point:** 3 (proposta, da confermare al team)

Come amministratore PA, voglio gestire i ruoli degli operatori e consultare un registro di audit non modificabile per garantire la tracciabilità e la responsabilità di ogni modifica alla viabilità.

**Criteri di accettazione:**
- AC-US017-01: L'amministratore può creare ruoli personalizzati con permessi granulari (lettura, inserimento, validazione, pubblicazione).
- AC-US017-02: Ogni azione eseguita dagli utenti PA viene registrata in un log di audit non modificabile comprensivo di timestamp e autore.
- AC-US017-03: Il sistema blocca la cancellazione o la modifica manuale delle voci presenti nel log di audit.

**Domande aperte:**
- Elenco definitivo dei permessi granulari da prevedere (AC-US017-01).
- Meccanismo tecnico con cui garantire la non modificabilità del log di audit (AC-US017-03).
- Gestione delle sessioni attive di un operatore al cambio di ruolo (UC-034, eccezione 2).
