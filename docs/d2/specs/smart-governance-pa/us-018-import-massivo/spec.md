# US-018 - Importazione massiva dei dati di viabilità

**Collegamenti:** RF-036; UC-036
**Epica:** smart-governance-pa
**Story point:** 5 (proposta, da confermare al team)

Come operatore PA, voglio caricare file in blocco (CSV, GeoJSON, Shapefile) per inserire contemporaneamente un elevato numero di cantieri o chiusure stradali programmate.

**Criteri di accettazione:**
- AC-US018-01: L'interfaccia permette l'upload di file nei formati standard CSV, GeoJSON e Shapefile.
- AC-US018-02: Il sistema valida il file e fornisce un'anteprima mostrando i record corretti e quelli scartati prima di confermare la scrittura.
- AC-US018-03: L'esito dell'importazione viene registrato automaticamente nel log di audit.

**Domande aperte:**
- Regole di rilevamento dei record in conflitto con i dati già presenti (UC-036, eccezione 2).
- Intervallo di tempo entro cui un'importazione completata può essere annullata (UC-036, estensione 1).
- Dimensione massima dei file caricabili (AC-US018-01).
