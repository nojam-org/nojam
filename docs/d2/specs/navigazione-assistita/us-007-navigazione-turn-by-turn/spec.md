# US-007 - Navigazione assistita Turn-by-Turn e simulazione

**Collegamenti:** RF-030, RF-031, RF-032; UC-030, UC-031, UC-032
**Epica:** navigazione-assistita
**Story point:** 8 (proposta, da confermare al team)

Come utente guidatore, voglio ricevere indicazioni vocali e visive passo-passo e poter visualizzare l'anteprima del viaggio in modo da guidare in sicurezza senza distrazioni.

**Criteri di accettazione:**
- AC-US007-01: L'utente può cercare indirizzi o punti di interesse (POI) tramite geocoding e visualizzare l'anteprima del tracciato prima di partire.
- AC-US007-02: Durante la guida, il sistema aggiorna le istruzioni visive e vocali turn-by-turn in base alla posizione GPS in tempo reale.
- AC-US007-03: In caso di deviazione o di nuova criticità sul percorso, il sistema ricalcola automaticamente l'itinerario.
- AC-US007-04: L'utente può avviare una simulazione animata del percorso prima della partenza.
- AC-US007-05: Durante la guida la visualizzazione utilizza un contrasto elevato e indicazioni sintetiche per ridurre le distrazioni.

**Domande aperte:**
- Provider di geocoding e modalità di gestione delle relative quote (AC-US007-01).
- Soglia di deviazione che innesca il ricalcolo automatico (AC-US007-03).
- Modalità di sintesi vocale delle indicazioni e lingue supportate (AC-US007-02).
