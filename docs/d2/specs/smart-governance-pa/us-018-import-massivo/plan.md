# Piano - US-018 Importazione massiva dei dati di viabilità

**Riferimenti:** US-018; RF-036; UC-036
**Specifica:** `spec.md` di questa cartella

## Task
1. Modello del job di importazione con anteprima ed esito - `src/models/ImportJob.ts`
2. Servizio di validazione e anteprima che riusa parser e normalizzatore dell'ingestion automatica - `src/services/bulkImportService.ts` (dipende da 1; US-012)
3. Endpoint di upload, anteprima, conferma e annullamento - `src/routes/admin.ts`, `src/controllers/importController.ts` (dipende da 2; US-013)
4. Scrittura dei record con gestione dei conflitti e ripristino in caso di interruzione - `src/services/bulkImportService.ts` (dipende da 2)
5. Registrazione dell'esito nel log di audit - `src/services/auditLogger.ts` (dipende da 3; US-013, US-017)
6. Vista di importazione con upload, anteprima dei record e conferma - `frontend/src/views/ImportView.vue`, `frontend/src/components/ImportPreview.vue` (dipende da 3)

## Decisioni
- I formati accettati sono CSV, GeoJSON e Shapefile, con gli stessi parser dell'ingestion automatica (AC-US018-01; US-012).
- I dati diventano effettivi solo dopo la conferma dell'anteprima; in caso di interruzione nessun record viene reso effettivo (AC-US018-02; UC-036, eccezione 3).
- Per i record in conflitto l'operatore sceglie se sovrascriverli o ignorarli (UC-036, eccezione 2).
- L'esito dell'importazione è registrato nel log di audit (AC-US018-03).

## Domande aperte
- Regole di rilevamento dei record in conflitto (UC-036, eccezione 2).
- Intervallo di tempo per l'annullamento di un'importazione completata (UC-036, estensione 1).
- Dimensione massima dei file caricabili (AC-US018-01).

## Test
- [UNIT] File in formato non supportato o con struttura non conforme: elaborazione interrotta con indicazione degli errori (UC-036, eccezione 1)
- [UNIT] Anteprima con record conformi, scartati e in conflitto (AC-US018-02)
- [UNIT] Interruzione durante la scrittura: archivio riportato allo stato precedente (UC-036, eccezione 3)
- [INT] Upload di file CSV, GeoJSON e Shapefile (AC-US018-01)
- [INT] Esito dell'importazione registrato nel log di audit (AC-US018-03)
- [E2E] Operatore PA carica un file, verifica l'anteprima e conferma; i dati compaiono sulla mappa (AC-US018-01, AC-US018-02)

## File modificati
- `src/models/ImportJob.ts`, `src/services/bulkImportService.ts`
- `src/controllers/importController.ts`, `src/routes/admin.ts`
- `src/services/auditLogger.ts`
- `frontend/src/views/ImportView.vue`, `frontend/src/components/ImportPreview.vue`
- `tests/smart-governance-pa/us-018.test.ts`
