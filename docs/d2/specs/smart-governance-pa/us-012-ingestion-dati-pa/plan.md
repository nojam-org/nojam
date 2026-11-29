# Piano - US-012 Ingestion automatica dei dati ufficiali della PA

**Riferimenti:** US-012; RF-013, RF-047; UC-013, UC-047
**Specifica:** `spec.md` di questa cartella

## Task
1. Modelli delle sorgenti di importazione e del relativo log - `src/models/IngestionSource.ts`, `src/models/IngestionLog.ts`
2. Parser dei formati CSV e GeoJSON - `src/services/parsers/csvParser.ts`, `src/services/parsers/geoJsonParser.ts` (dipende da 1)
3. Parser del formato Shapefile - `src/services/parsers/shapefileParser.ts` (dipende da 1)
4. Normalizzazione dei record esterni sul modello degli eventi - `src/services/eventNormalizer.ts` (dipende da 2, 3)
5. Esecuzione dell'importazione con gestione degli errori e mantenimento degli ultimi dati validi - `src/jobs/ingestionJob.ts` (dipende da 4)
6. Endpoint di avvio e consultazione del log delle importazioni - `src/routes/admin.ts`, `src/controllers/adminController.ts` (dipende da 5)
7. Sincronizzazione periodica - `src/app.ts` oppure scheduler esterno (dipende da 5)

## Decisioni
- I formati supportati sono CSV, GeoJSON e Shapefile (AC-US012-01).
- In caso di feed non raggiungibile o con errori di formato, viene registrata un'anomalia e restano in uso gli ultimi dati validi (AC-US012-03).

## Domande aperte
- Feed da configurare e relativa periodicità (AC-US012-01).
- Modello di normalizzazione degli eventi importati (AC-US012-02).
- Librerie di parsing per Shapefile (da confermare con il team).

## Test
- [UNIT] Record malformato: la normalizzazione restituisce un errore descrittivo (AC-US012-03)
- [UNIT] Feed non raggiungibile: restano in uso gli ultimi dati validi e viene registrata l'anomalia (AC-US012-03)
- [INT] Avvio manuale dell'importazione da parte dell'operatore PA (AC-US012-01)
- [INT] Dati importati disponibili alla mappa dopo la normalizzazione (AC-US012-02)
- [E2E] Operatore PA configura un feed e avvia la sincronizzazione (AC-US012-01, AC-US012-02)

## File modificati
- `src/models/IngestionSource.ts`, `src/models/IngestionLog.ts`
- `src/services/parsers/csvParser.ts`, `src/services/parsers/geoJsonParser.ts`, `src/services/parsers/shapefileParser.ts`
- `src/services/eventNormalizer.ts`, `src/jobs/ingestionJob.ts`
- `src/controllers/adminController.ts`, `src/routes/admin.ts`
- `tests/smart-governance-pa/us-012.test.ts`
