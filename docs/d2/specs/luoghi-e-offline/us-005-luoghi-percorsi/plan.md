# Piano - US-005 Salvataggio di luoghi e percorsi preferiti

**Riferimenti:** US-005; RF-005, RF-023; UC-005, UC-023

**Specifica:** `spec.md` di questa cartella

## Task

1. Modelli dei luoghi e dei percorsi salvati con riferimento al proprietario - `src/models/SavedPlace.ts`, `src/models/SavedRoute.ts`
2. Servizio di elenco, creazione, modifica ed eliminazione con controllo della proprietà e del limite massimo - `src/services/savedPlaceService.ts` (dipende da 1)
3. Endpoint personali per elenco, creazione, modifica ed eliminazione di luoghi e percorsi - `src/routes/users.ts`, `src/controllers/savedPlaceController.ts` (dipende da 2)
4. Vista dei luoghi salvati, modifica/eliminazione e pulsante di salvataggio da mappa o itinerario - `frontend/src/views/SavedPlacesView.vue`, `frontend/src/components/SavePlaceButton.vue` (dipende da 3)
5. Download locale di mappe e percorsi salvati e consultazione offline - `frontend/src/utils/offlineCache.ts` (dipende da 4)
6. ~~Routing di base sui soli dati scaricati, senza aggiornamenti sul traffico - `frontend/src/utils/offlineRouter.ts` (dipende da 5)~~ **Rimandato a dopo US-006**: vedi Decisioni.
7. Gestione dello spazio insufficiente e sincronizzazione dei dati locali al ripristino della connettività - `frontend/src/utils/offlineCache.ts` (dipende da 5, 6)

## Decisioni

- Gli endpoint personali richiedono un utente autenticato e ogni operazione verifica la proprietà dell'elemento.
- Il `kind` del DTO OpenAPI (`place` o `route`) determina se usare `savedPlaces` o `savedRoutes`.
- I dati offline risiedono nella cache del dispositivo e non in ulteriori collezioni MongoDB.
- Il routing offline usa esclusivamente mappe e percorsi già scaricati e non include aggiornamenti sul traffico.
- Gli elementi salvati saranno resi disponibili alle notifiche preventive implementate in US-011.
- **Routing offline rimandato (task 6).** Nello Sprint 1 non esiste un grafo stradale né una geometria di percorso calcolata: `SavedRoute.geometria` non viene valorizzata da nessun flusso attuale. Il routing offline (Dijkstra) sarà affrontato con US-006, che produce il grafo e la geometria. Il task 7 resta in carico per la parte di gestione dello spazio e sincronizzazione.
- **Coda di modifiche offline.** Creazione, modifica ed eliminazione fatte senza connessione vengono accodate in IndexedDB (`pendingOps`) e riprodotte alla riconnessione. Un errore di regola (400) rimuove l'operazione dalla coda e la segnala all'utente; un errore di rete la lascia in coda.

## Domande aperte

- Valore del limite massimo complessivo di luoghi e percorsi salvabili.
- Tecnologia di archiviazione locale e politica di sincronizzazione dei download.
- Ambito e algoritmo del routing di base disponibile in assenza di connessione.

## Test

- [UNIT] Salvataggio oltre il limite massimo: operazione rifiutata con messaggio esplicito (AC-US005-03)
- [UNIT] Il `kind` seleziona la collezione corretta e ogni query filtra per proprietario (AC-US005-01, AC-US005-02)
- [INT] Salvataggio di un luogo o percorso con etichetta: elemento memorizzato e restituito con `201` (AC-US005-01)
- [INT] Elenco, modifica ed eliminazione dei soli elementi dell'utente autenticato (AC-US005-02)
- [INT] Richieste senza autenticazione: risposta `401` (UC-005)
- [E2E] Download di mappe e percorsi e consultazione in assenza di connessione (AC-US005-04)
- ~~[E2E] Routing di base offline su un percorso scaricato, senza aggiornamenti sul traffico (AC-US005-04; UC-023)~~ **Rimandato con il task 6.**
- [E2E] Spazio insufficiente durante il download: errore e indicazione dello spazio necessario (UC-023, eccezione 1)
- [E2E] Ripristino della connettività: sincronizzazione dei dati locali (UC-023, estensione 1)

## File modificati

- `src/models/SavedPlace.ts`, `src/models/SavedRoute.ts`
- `src/services/savedPlaceService.ts`, `src/controllers/savedPlaceController.ts`
- `src/routes/users.ts`
- `frontend/src/views/SavedPlacesView.vue`, `frontend/src/components/SavePlaceButton.vue`
- `frontend/src/utils/offlineCache.ts`, `frontend/src/utils/syncQueue.ts`
- `tests/luoghi-e-offline/us-005.test.ts`
