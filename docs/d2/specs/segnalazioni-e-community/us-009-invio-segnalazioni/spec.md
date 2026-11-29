# US-009 - Invio di segnalazioni viarie in tempo reale

**Collegamenti:** RF-009, RF-014; UC-009, UC-014
**Epica:** segnalazioni-e-community
**Story point:** 5

Come utente autenticato, voglio segnalare in tempo reale eventi stradali (incidenti, spazzaneve, ostacoli) rilevando la mia posizione in modo da avvisare gli altri utenti della community.

**Criteri di accettazione:**
- AC-US009-01: L'utente può inviare una segnalazione geolocalizzata selezionando la categoria dell'evento (incidente, rallentamento, meteo, spazzaneve).
- AC-US009-02: Il sistema rileva automaticamente la posizione GPS corrente permettendo una rifinitura manuale prima dell'invio.
- AC-US009-03: In assenza di connettività, la segnalazione viene accodata in locale e trasmessa al ripristino della rete.
- AC-US009-04: La segnalazione inviata compare sulla mappa degli altri utenti entro 3 secondi dall'invio.
- AC-US009-05: L'invio di una segnalazione richiede al massimo 3 tocchi o click.

**Domande aperte:**
- Meccanismo di distribuzione in tempo reale della segnalazione agli altri utenti (da confermare con il team).
- Eventuale supporto per l'allegato di foto alla segnalazione, non presente nella user story di D1.
