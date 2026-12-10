# US-006 - Calcolo e ottimizzazione dei percorsi (Routing Predittivo)

**Collegamenti:** RF-016, RF-028; UC-016, UC-028
**Epica:** routing-e-pianificazione
**Story point:** 8

Come utente autenticato, voglio inserire punto di partenza, destinazione e orario futuro per ottenere l'itinerario ottimale basato sia su dati ufficiali della PA sia su segnalazioni validate della community.

**Criteri di accettazione:**
- AC-US006-01: Il motore di routing integra cantieri programmati, ordinanze e criticità convalidate in tempo reale per proporre gli itinerari migliori.
- AC-US006-02: Impostando un orario di partenza futuro, il sistema stima i rallentamenti in base alle ordinanze programmate per quella specifica fascia oraria.
- AC-US006-03: In caso di chiusura totale del percorso senza alternative percorribili, il sistema notifica l'impossibilità di raggiungere la destinazione.
- AC-US006-04: L'utente può salvare un viaggio pianificato e ricevere un promemoria automatico prima della partenza.

**Domande aperte:**
- Motore di routing da adottare (OSRM, Valhalla o altro) e relativa modalità di hosting.
- Criteri con cui una criticità segnalata dalla community viene considerata convalidata.
- Anticipo del promemoria prima della partenza.
