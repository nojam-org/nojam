# Piano - US-005 Salvataggio di luoghi e percorsi preferiti

**Riferimenti:** US-005; RF-005, RF-023; UC-005, UC-023
**Specifica:** `spec.md` di questa cartella

## Task
1. Modelli dei luoghi e dei percorsi salvati - `src/models/SavedPlace.ts`, `src/models/SavedRoute.ts`
2. Servizio di gestione dei luoghi e dei percorsi salvati, con controllo del limite - `src/services/savedPlaceService.ts` (dipende da 1)
3. Endpoint personali per luoghi e percorsi - `src/routes/users.ts`, `src/controllers/savedPlaceController.ts` (dipende da 2)
4. Vista dei luoghi salvati e pulsante di salvataggio - `frontend/src/views/SavedPlacesView.vue`, `frontend/src/components/SavePlaceButton.vue` (dipende da 3)
5. Download locale e consultazione offline - `frontend/src/utils/offlineCache.ts` (dipende da 4)

## Decisioni
- Gli endpoint personali richiedono un utente autenticato.

## Domande aperte
- Valore del limite massimo di elementi salvabili (AC-US005-03).
- Tecnologia di archiviazione locale per il download offline (da confermare con il team).
- Ambito del routing di base in assenza di connessione (AC-US005-04).

## Test
- [UNIT] Salvataggio oltre il limite massimo: l'operazione è rifiutata con un messaggio esplicito (AC-US005-03)
- [INT] Salvataggio di un luogo con etichetta: l'elemento è memorizzato (AC-US005-01)
- [INT] Modifica ed eliminazione di un elemento salvato (AC-US005-02)
- [E2E] Utente salva un luogo, lo consulta offline e lo usa per la navigazione (AC-US005-01, AC-US005-04)

## File modificati
- `src/models/SavedPlace.ts`, `src/models/SavedRoute.ts`
- `src/services/savedPlaceService.ts`, `src/controllers/savedPlaceController.ts`
- `src/routes/users.ts`
- `frontend/src/views/SavedPlacesView.vue`, `frontend/src/components/SavePlaceButton.vue`
- `frontend/src/utils/offlineCache.ts`
- `tests/luoghi-e-offline/us-005.test.ts`
