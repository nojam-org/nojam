# Piano - US-015 Attivazione della modalità Emergenza Viabilità

**Riferimenti:** US-015; RF-027; UC-027
**Specifica:** `spec.md` di questa cartella

## Task
1. Modello delle emergenze con area geografica e stato (bozza, attiva, archiviata) - `src/models/Emergency.ts`
2. Servizio di creazione, attivazione e archiviazione delle emergenze - `src/services/emergencyService.ts` (dipende da 1; US-013)
3. Endpoint PA di creazione, attivazione e archiviazione - `src/routes/admin.ts`, `src/controllers/emergencyController.ts` (dipende da 2)
4. Invio della notifica push prioritaria agli utenti presenti o in avvicinamento all'area - `src/services/emergencyNotificationService.ts` (dipende da 2; US-011)
5. Esclusione della zona interdetta dal calcolo dei percorsi fino all'archiviazione - `src/services/routingService.ts` (dipende da 2; US-006)
6. Vista di attivazione dell'emergenza con delimitazione dell'area - `frontend/src/views/EmergencyView.vue`, `frontend/src/components/AreaDrawTool.vue` (dipende da 3)
7. Evidenza dell'emergenza attiva sulla mappa pubblica - `frontend/src/components/EmergencyLayer.vue` (dipende da 3; US-002)

## Decisioni
- L'emergenza resta in bozza e non viene propagata finché non è confermata dall'amministratore responsabile (UC-027, eccezione 1).
- Le notifiche di emergenza sono ad alta priorità e vengono recapitate anche durante le fasce di silenzio (AC-US015-02; AC-US011-03).
- Il motore di routing evita la zona interdetta finché l'emergenza non viene archiviata (AC-US015-03).

## Domande aperte
- Ruolo abilitato a confermare un'emergenza in bozza (UC-027, eccezione 1).
- Definizione di "utente in avvicinamento all'area" (AC-US015-02).
- Modalità di delimitazione della zona sulla dashboard (AC-US015-01).

## Test
- [UNIT] Emergenza non confermata: resta in bozza e non viene propagata (UC-027, eccezione 1)
- [UNIT] Attivazione: notifica prioritaria agli utenti presenti o in avvicinamento all'area (AC-US015-02)
- [UNIT] Percorsi calcolati evitando la zona interdetta fino all'archiviazione (AC-US015-03)
- [INT] Creazione dell'emergenza con delimitazione dell'area dalla dashboard (AC-US015-01)
- [E2E] Operatore PA attiva e archivia un'emergenza; mappa pubblica e routing si aggiornano (AC-US015-01, AC-US015-03)

## File modificati
- `src/models/Emergency.ts`, `src/services/emergencyService.ts`, `src/services/emergencyNotificationService.ts`
- `src/controllers/emergencyController.ts`, `src/routes/admin.ts`
- `src/services/routingService.ts`
- `frontend/src/views/EmergencyView.vue`, `frontend/src/components/AreaDrawTool.vue`, `frontend/src/components/EmergencyLayer.vue`
- `tests/piano-neve-ed-emergenze/us-015.test.ts`
