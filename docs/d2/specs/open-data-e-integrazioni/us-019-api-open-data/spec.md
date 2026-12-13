# US-019 - Esposizione di API Open Data verso sistemi terzi

**Collegamenti:** RF-026, RF-048; UC-026, UC-048
**Epica:** open-data-e-integrazioni
**Story point:** 5 (proposta, da confermare al team)

Come sviluppatore/sistema terzo, voglio accedere ad API pubbliche documentate secondo lo standard OpenAPI 3.0 per consumare ed elaborare i dati aperti sulla viabilità cittadina.

**Criteri di accettazione:**
- AC-US019-01: Le API pubbliche del sistema sono documentate in standard OpenAPI 3.0 e restituiscono dati nei formati JSON o GeoJSON.
- AC-US019-02: Il sistema richiede l'autenticazione delle chiamate API e restituisce un errore HTTP 429 in caso di superamento del rate limit.
- AC-US019-03: È consentito anche il download manuale diretto dei dataset Open Data dal portale web.

**Domande aperte:**
- Modalità di rilascio delle credenziali per i sistemi terzi (AC-US019-02).
- Valore del rate limit per chiave API (UC-026).
- Formati di esportazione dei dataset oltre a JSON e GeoJSON (AC-US019-03).
