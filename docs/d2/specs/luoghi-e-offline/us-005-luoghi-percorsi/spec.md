# US-005 - Salvataggio di luoghi e percorsi preferiti

**Collegamenti:** RF-005, RF-023; UC-005, UC-023

**Epica:** luoghi-e-offline

**Story point:** 3

## User story

Come utente autenticato, voglio salvare, modificare ed eliminare luoghi frequenti e destinazioni preferite in modo da accedere rapidamente alla navigazione e ricevere notifiche dedicate.

## Criteri di accettazione

- AC-US005-01: L'utente può salvare un luogo o un itinerario assegnandogli un'etichetta personalizzata.
- AC-US005-02: Il sistema consente la modifica ed eliminazione degli elementi salvati in qualsiasi momento.
- AC-US005-03: Raggiunto il limite massimo di elementi salvabili, il sistema segnala l'impossibilità di aggiungerne altri senza prima rimuoverne uno esistente.
- AC-US005-04: L'utente può scaricare in locale mappe e percorsi salvati e, in assenza di connessione, consultarli e ottenere un routing di base.

## Architettura (impatto sul diagramma dei componenti)

- Il frontend aggiunge `SavedPlacesView` per l'elenco e la gestione degli elementi e `SavePlaceButton` per salvare un punto selezionato sulla mappa o un itinerario calcolato.
- `SavedPlaceController` espone le operazioni personali; `SavedPlaceService` gestisce sia i luoghi sia i percorsi, verifica la proprietà dell'elemento e applica il limite massimo prima di ogni nuovo salvataggio.
- Le collezioni `savedPlaces` e `savedRoutes` conservano i dati lato server e li rendono disponibili per l'accesso rapido e per le successive notifiche preventive di US-011.
- `offlineCache` scarica nel browser le mappe dell'area di interesse e i dati dei percorsi selezionati. In assenza di connessione, la vista legge questi dati locali senza richiedere gli endpoint remoti.
- Il routing di base offline utilizza esclusivamente mappe e percorsi già memorizzati, senza aggiornamenti sul traffico. Al ripristino della connettività i dati locali possono essere sincronizzati come previsto da UC-023.
- Gli endpoint richiedono autenticazione; la consultazione dei contenuti già scaricati resta disponibile localmente anche senza rete.

## Classi (impatto sul diagramma delle classi)

- `SavedPlace`: `id`, `userId`, `label`, `location`, `tipo`.
- `SavedRoute`: `id`, `userId`, `label`, `route`, `geometria`; `route` contiene almeno origine e destinazione e può includere `departureAt`.
- `SavedPlaceController`: `list(req)`, `create(req)`, `update(req)`, `delete(req)`.
- `SavedPlaceService`: `list(userId)`, `create(userId, dati)`, `update(userId, savedItemId, dati)`, `delete(userId, savedItemId)` e controllo del limite nel metodo di creazione.
- `SavedItemInput` e `SavedItem` sono i DTO OpenAPI condivisi dai due tipi di elemento; `GeoPoint` e `RouteRequest` descrivono rispettivamente posizione e itinerario richiesto.
- `offlineCache` è un componente frontend e non un'entità del database.

## API endpoint

Gli endpoint sono già documentati in `docs/oas3.yaml` e richiedono autenticazione.

- `GET /me/saved-items`: `200` con l'elenco dei luoghi e dei percorsi dell'utente; `401` senza autenticazione valida.
- `POST /me/saved-items`: `201` con l'elemento creato; `400` per input non valido o limite massimo raggiunto; `401` senza autenticazione valida.
- `PUT /me/saved-items/{savedItemId}`: `200` con l'elemento aggiornato; `400` per input non valido; `401` senza autenticazione valida.
- `DELETE /me/saved-items/{savedItemId}`: `204` dopo l'eliminazione; `401` senza autenticazione valida.

Il download e la consultazione offline non introducono endpoint aggiuntivi: utilizzano i dati già ottenuti e la cache locale del dispositivo.

## Schema DB

Collezione `savedPlaces`:

- `userId`: riferimento al proprietario;
- `label`: etichetta personalizzata;
- `location`: posizione nel formato `GeoPoint` (`lat`, `lon`);
- `tipo`: informazione descrittiva facoltativa sul luogo;
- indice su `userId` per recuperare i soli elementi dell'utente autenticato.

Collezione `savedRoutes`:

- `userId`: riferimento al proprietario;
- `label`: etichetta personalizzata;
- `route`: origine, destinazione ed eventuale `departureAt`, secondo `RouteRequest`;
- `geometria`: geometria del percorso disponibile per la visualizzazione e il download;
- indice su `userId`.

Differenza rispetto alle classi e ai DTO: `SavedPlaceController` e `SavedPlaceService` non sono persistiti. Il discriminant `kind` dei DTO (`place` o `route`) determina la collezione e non deve essere duplicato come campo obbligatorio nei documenti. Mappe e dati offline sono conservati nella cache del dispositivo, non in ulteriori collezioni MongoDB.

## Domande aperte

- Valore del limite massimo complessivo di luoghi e percorsi salvabili.
- Tecnologia di archiviazione locale e politica di sincronizzazione dei download.
- Ambito e algoritmo del routing di base disponibile in assenza di connessione.
