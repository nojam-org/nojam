# Piano - US-011 Notifiche preventive e configurazione avanzata

**Riferimenti:** US-011; RF-010, RF-021, RF-040, RF-041; UC-010, UC-021, UC-040, UC-041
**Specifica:** `spec.md` di questa cartella

## Task
1. Modelli delle preferenze di notifica e delle notifiche - `src/models/NotificationPreference.ts`, `src/models/Notification.ts`
2. Servizio di valutazione e invio delle notifiche in base a raggio, canale e priorità - `src/services/notificationService.ts` (dipende da 1)
3. Endpoint delle preferenze e del centro notifiche - `src/routes/users.ts`, `src/controllers/notificationController.ts` (dipende da 2)
4. Invio delle notifiche push - `src/services/pushService.ts` (dipende da 2)
5. Job delle notifiche preventive sui percorsi salvati - `src/jobs/proactiveNotificationJob.ts` (dipende da 2)
6. Vista di configurazione delle notifiche e centro notifiche - `frontend/src/views/NotificationSettingsView.vue`, `frontend/src/components/NotificationCenter.vue` (dipende da 3)

## Decisioni
- Le notifiche ad alta priorità ignorano le fasce di silenzio (AC-US011-03).
- Ogni notifica è mantenuta nel centro notifiche in-app indipendentemente dal canale (AC-US011-04).

## Domande aperte
- Servizio di invio push (Web Push, FCM o altro) e servizio di invio email.
- Frequenza del job delle notifiche preventive e anticipo rispetto all'orario di partenza abituale (AC-US011-02).
- Criteri di priorità degli eventi.

## Test
- [UNIT] Notifica di bassa priorità in fascia di silenzio: non recapitata (AC-US011-01, AC-US011-03)
- [UNIT] Notifica ad alta priorità in fascia di silenzio: recapitata comunque (AC-US011-03)
- [INT] Aggiornamento delle preferenze di notifica (AC-US011-01)
- [INT] Consultazione del centro notifiche (AC-US011-04)
- [E2E] Evento lungo un percorso salvato genera una notifica preventiva (AC-US011-02)

## File modificati
- `src/models/NotificationPreference.ts`, `src/models/Notification.ts`
- `src/services/notificationService.ts`, `src/services/pushService.ts`
- `src/controllers/notificationController.ts`, `src/routes/users.ts`
- `src/jobs/proactiveNotificationJob.ts`
- `frontend/src/views/NotificationSettingsView.vue`, `frontend/src/components/NotificationCenter.vue`
- `tests/notifiche-e-preferenze/us-011.test.ts`
