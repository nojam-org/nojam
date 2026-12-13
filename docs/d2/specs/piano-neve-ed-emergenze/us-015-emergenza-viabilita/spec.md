# US-015 - Attivazione della modalità Emergenza Viabilità

**Collegamenti:** RF-027; UC-027
**Epica:** piano-neve-ed-emergenze
**Story point:** 5 (proposta, da confermare al team)

Come operatore PA, voglio poter attivare lo stato di emergenza su una determinata area geografica per inviare allerte immediate ad alta priorità in caso di eventi straordinari (es. frane, alluvioni).

**Criteri di accettazione:**
- AC-US015-01: L'operatore delimita sulla dashboard la zona interessata dall'evento straordinario e attiva la modalità "Emergenza Viabilità".
- AC-US015-02: Il sistema invia immediatamente una notifica push prioritaria a tutti gli utenti presenti o in avvicinamento all'area.
- AC-US015-03: Il motore di routing aggiorna istantaneamente i calcoli per evitare la zona interdetta finché l'emergenza non viene archiviata.

**Domande aperte:**
- Ruolo abilitato a confermare un'emergenza in bozza (UC-027, eccezione 1).
- Definizione di "utente in avvicinamento all'area" (AC-US015-02).
- Modalità di delimitazione della zona sulla dashboard, ad esempio poligono o raggio (AC-US015-01).
