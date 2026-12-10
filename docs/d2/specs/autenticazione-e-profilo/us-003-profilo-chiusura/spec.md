# US-003 - Gestione profilo e chiusura account (GDPR)

**Collegamenti:** RF-003, RF-007, RF-029; UC-003, UC-007, UC-029
**Epica:** autenticazione-e-profilo
**Story point:** 3 (proposta, da confermare al team)

Come utente autenticato, voglio aggiornare le mie informazioni personali o richiedere l'eliminazione definitiva del mio account in modo da mantenere il controllo sui miei dati nel rispetto del GDPR.

**Criteri di accettazione:**
- AC-US003-01: L'utente può consultare e modificare le informazioni del proprio profilo dalla sezione dedicata.
- AC-US003-02: La richiesta di eliminazione dell'account richiede una conferma dell'identità (tramite password o codice via email).
- AC-US003-03: Confermata l'eliminazione, il sistema invalida la sessione, cancella i dati personali e anonimizza i contributi stradali precedentemente inviati.

**Domande aperte:**
- Quali campi del profilo sono effettivamente modificabili (AC-US003-01).
- Canale di conferma dell'identità da adottare tra password e codice via email (AC-US003-02).
- Modalità di anonimizzazione dei contributi stradali (AC-US003-03).
