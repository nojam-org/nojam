# US-020 - Gestione delle preferenze e cambio lingua

**Collegamenti:** RF-004, RF-042; UC-004, UC-042
**Epica:** notifiche-e-preferenze
**Story point:** 3 (proposta, da confermare al team)

Come utente, voglio poter cambiare la lingua dell'interfaccia (italiano, inglese o tedesco) e le impostazioni generali dell'app in modo da usarla nella lingua e con le preferenze che preferisco.

**Criteri di accettazione:**
- AC-US020-01: L'utente può selezionare tra italiano, inglese e tedesco e il cambio lingua viene applicato immediatamente a tutta l'interfaccia e ai messaggi di sistema, senza riavvio dell'app.
- AC-US020-02: La lingua e le preferenze generali sono memorizzate localmente e, per gli utenti autenticati, sincronizzate con il profilo, restando valide nelle sessioni successive.
- AC-US020-03: In caso di stringa di localizzazione mancante, l'app mostra il testo in italiano (lingua di default) senza interrompere la navigazione.

**Domande aperte:**
- Elenco delle impostazioni generali gestibili oltre alla lingua (RF-004).
- Modalità di memorizzazione locale delle preferenze per gli utenti non autenticati (AC-US020-02).
