# US-011 - Notifiche preventive e configurazione avanzata

**Collegamenti:** RF-010, RF-021, RF-040, RF-041; UC-010, UC-021, UC-040, UC-041
**Epica:** notifiche-e-preferenze
**Story point:** 5

Come utente autenticato, voglio configurare i canali, il raggio di prossimità e le fasce orarie di silenzio delle notifiche per essere avvisato preventivamente solo degli eventi rilevanti sui miei percorsi.

**Criteri di accettazione:**
- AC-US011-01: L'utente può definire raggio di prossimità, canali (push, email) e orari di silenzio per ciascuna tipologia di allerta.
- AC-US011-02: Il sistema invia notifiche preventive su cantieri o chiusure lungo i percorsi salvati prima dell'orario di partenza abituale.
- AC-US011-03: Le notifiche ad alta priorità (emergenze) ignorano le fasce di silenzio e vengono comunque recapitate.
- AC-US011-04: Il sistema sceglie il canale di recapito (push o email) in base alla priorità dell'evento e mantiene ogni avviso consultabile nel centro notifiche in-app.

**Domande aperte:**
- Elenco delle tipologie di allerta per cui configurare canali, raggio e fasce di silenzio.
- Servizio di invio push e servizio di invio email da adottare.
- Criteri di priorità che determinano il canale di recapito.
