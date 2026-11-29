# US-012 - Ingestion automatica dei dati ufficiali della PA

**Collegamenti:** RF-013, RF-047; UC-013, UC-047
**Epica:** smart-governance-pa
**Story point:** 5

Come operatore PA, voglio che il sistema importi e sincronizzi automaticamente i dati statici su cantieri e ordinanze dai feed comunali/provinciali per mantenere aggiornata la mappa senza interventi manuali ripetitivi.

**Criteri di accettazione:**
- AC-US012-01: Il sistema effettua periodicamente il parsing automatizzato dei dati statici in formati standard (CSV, GeoJSON, Shapefile).
- AC-US012-02: I dati importati vengono normalizzati e resi subito disponibili al motore di routing e alla mappa interattiva.
- AC-US012-03: Se i feed esterni non sono raggiungibili o contengono errori di formato, il sistema registra un'anomalia e mantiene in uso gli ultimi dati validi.

**Domande aperte:**
- Elenco dei feed da configurare e relativa periodicità di sincronizzazione.
- Modello di dati comune in cui normalizzare i record importati.
