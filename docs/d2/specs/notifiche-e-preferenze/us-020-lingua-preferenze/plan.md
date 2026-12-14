# Piano - US-020 Gestione delle preferenze e cambio lingua

**Riferimenti:** US-020; RF-004, RF-042; UC-004, UC-042
**Specifica:** `spec.md` di questa cartella

## Task
1. Definizione delle lingue supportate e del catalogo delle stringhe - `frontend/src/i18n/index.ts` (italiano, inglese, tedesco)
2. Servizio di gestione delle preferenze utente - `src/services/preferencesService.ts`
3. Endpoint di lettura/scrittura delle preferenze del profilo - `src/routes/users.ts`, `src/controllers/preferencesController.ts` (dipende da 2)
4. Sincronizzazione delle preferenze per gli utenti autenticati - `frontend/src/composables/usePreferences.ts` (dipende da 2, 3)
5. Selettore lingua e impostazioni generali - `frontend/src/views/SettingsView.vue`, `frontend/src/components/LanguageSelector.vue` (dipende da 1, 4)
6. Fallback all'italiano per le stringhe mancanti - `frontend/src/i18n/fallback.ts` (dipende da 1)

## Decisioni
- Il cambio lingua è applicato a interfaccia e messaggi di sistema senza riavvio (AC-US020-01).
- Le preferenze restano memorizzate localmente e sono sincronizzate con il profilo solo per gli utenti autenticati (AC-US020-02).
- La lingua di default è l'italiano (AC-US020-03).

## Domande aperte
- Elenco delle impostazioni generali oltre alla lingua (RF-004).
- Modalità di memorizzazione locale delle preferenze per gli utenti non autenticati (AC-US020-02).

## Test
- [UNIT] Cambio lingua immediato su interfaccia e messaggi di sistema (AC-US020-01)
- [UNIT] Persistenza locale e sincronizzazione con il profilo autenticato (AC-US020-02)
- [UNIT] Stringa di localizzazione mancante: fallback all'italiano senza interruzione (AC-US020-03)
- [E2E] Cambio lingua tra italiano, inglese e tedesco senza riavvio (AC-US020-01)

## File modificati
- `frontend/src/i18n/index.ts`, `frontend/src/i18n/fallback.ts`
- `src/services/preferencesService.ts`, `src/controllers/preferencesController.ts`, `src/routes/users.ts`
- `frontend/src/composables/usePreferences.ts`
- `frontend/src/views/SettingsView.vue`, `frontend/src/components/LanguageSelector.vue`
- `tests/notifiche-e-preferenze/us-020.test.ts`
