# US-002 - Consultazione della mappa interattiva senza autenticazione

**Collegamenti:** RF-006, RF-017; UC-006, UC-017

**Epica:** mappa-e-consultazione

**Story point:** 5

## User story

Come utente anonimo, voglio poter consultare la mappa interattiva del territorio visualizzando traffico, cantieri e ordinanze in modo da informarmi sulla viabilità senza l'obbligo di creare un account.

## Criteri di accettazione

- AC-US002-01: L'utente non autenticato visualizza i livelli di traffico, cantieri attivi, ordinanze comunali e zone del piano neve.
- AC-US002-02: Se l'utente tenta di accedere a funzionalità riservate (es. invio segnalazioni), il sistema blocca l'operazione e richiede l'autenticazione.
- AC-US002-03: In assenza di connessione, il sistema mostra l'ultima versione delle tessere della mappa memorizzata in cache.
- AC-US002-04: La mappa e gli eventi visualizzati si caricano entro 1,5 secondi per il 95% delle richieste.

## Architettura (impatto sul diagramma dei componenti)

- Il frontend aggiunge `MapView` e `MapLayers`: il primo componente visualizza la mappa e i dettagli degli elementi, il secondo consente di filtrare i livelli disponibili.
- `MapController` espone gli endpoint pubblici; `MapService` seleziona gli eventi per livello e area visualizzata e li converte nel formato GeoJSON previsto dalle API.
- La collezione `events` contiene gli elementi di viabilità. Per lo Sprint 1 è previsto un caricamento iniziale tramite `seedEvents`; l'ingestion automatica dalla PA è demandata a US-012.
- Il Tile Server esterno fornisce le tessere della mappa, senza richiedere autenticazione NoJam.
- Il service worker del frontend conserva localmente le tessere già scaricate e le riutilizza in caso di errore di rete, segnalando lo stato offline.
- Le guardie di navigazione del frontend bloccano le funzionalità riservate e richiedono il login. I singoli endpoint protetti mantengono comunque il controllo lato backend.
- La verifica di AC-US002-04 interessa sia la risposta di `MapService` sia il caricamento completo della vista e deve essere misurata con un test di prestazione.

## Classi (impatto sul diagramma delle classi)

- `Event`: `id`, `tipo`, `geometria`, `proprieta`; `tipo` distingue i livelli `traffic`, `roadworks`, `ordinances`, `snowPlan` e `alerts`.
- `MapController`: `getFeatures(req)` e `getFeature(req)`.
- `MapService`: `getFeatures(layers, bbox)` e `getFeature(featureId)`.
- `Feature` e `FeatureCollection` sono i DTO GeoJSON restituiti dalle API; `MapLayer` è il tipo che elenca i livelli ammessi.
- Il service worker e le guardie di navigazione sono componenti frontend e non classi del dominio persistito.

## API endpoint

Gli endpoint sono pubblici (`security: []`) e già documentati in `docs/oas3.yaml`.

- `GET /map/features?layers={layers}&bbox={bbox}`: `200` con una `FeatureCollection` in JSON o GeoJSON; `400` per livelli o area non conformi. `layers` è una lista separata da virgole; `bbox` usa il formato `minLon,minLat,maxLon,maxLat`.
- `GET /map/features/{featureId}`: `200` con una `Feature` in JSON o GeoJSON contenente il dettaglio dell'elemento; `400` per richiesta non conforme.

Le funzionalità riservate non vengono esposte come parte di questi endpoint pubblici: la richiesta di autenticazione avviene quando l'utente tenta di accedere alle rispettive rotte.

## Schema DB

Collezione `events`:

- `tipo`: livello dell'evento, coerente con i valori di `MapLayer` utilizzati da questa US;
- `geometria`: geometria GeoJSON (`Point`, `LineString`, `Polygon`, `MultiLineString` o `MultiPolygon`);
- `proprieta`: oggetto con le informazioni specifiche dell'evento, inclusi i dettagli da mostrare nella mappa;
- indice geospaziale `2dsphere` su `geometria` per il filtro tramite `bbox`.

Differenza rispetto alle classi e ai DTO: `MapController` e `MapService` non sono persistiti. Il documento `Event` viene trasformato in una `Feature` GeoJSON con `id`, `geometry` e `properties`; la cache delle tessere risiede nel browser e non nella collezione MongoDB.

## Domande aperte

- Servizio di tile da utilizzare e relative condizioni d'uso.
- Dimensione e politica di aggiornamento della cache delle tessere.
- Tecnologia di archiviazione locale e meccanismo di fallback del service worker.
- Strumento, ambiente e dataset da usare per misurare il requisito di caricamento entro 1,5 secondi nel 95% delle richieste.
