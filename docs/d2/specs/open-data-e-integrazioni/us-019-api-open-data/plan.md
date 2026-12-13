# Piano - US-019 Esposizione di API Open Data verso sistemi terzi

**Riferimenti:** US-019; RF-026, RF-048; UC-026, UC-048
**Specifica:** `spec.md` di questa cartella

## Task
1. Modello delle chiavi API e dei relativi limiti di chiamata - `src/models/ApiKey.ts`
2. Middleware di autenticazione delle chiamate e rate limiting con risposta 429 - `src/middleware/apiKeyAuth.ts`, `src/middleware/rateLimit.ts` (dipende da 1)
3. Endpoint Open Data in JSON e GeoJSON - `src/routes/openData.ts`, `src/controllers/openDataController.ts` (dipende da 2; US-012)
4. Specifica OpenAPI delle API pubbliche - `docs/oas3.yaml` (dipende da 3)
5. Download dei dataset dal portale web - `frontend/src/views/OpenDataView.vue` (dipende da 3)

## Decisioni
- Le API pubbliche restituiscono JSON o GeoJSON in base alla negoziazione del formato; un formato non supportato restituisce 406 con i formati accettati (UC-048).
- Le richieste con parametri non conformi restituiscono 400 (UC-048).
- Il superamento del rate limit restituisce 429 (AC-US019-02).

## Domande aperte
- Modalità di rilascio delle credenziali per i sistemi terzi (AC-US019-02).
- Valore del rate limit per chiave API (UC-026).

## Test
- [UNIT] Risposta 429 al superamento del rate limit (AC-US019-02)
- [UNIT] Restituzione in JSON e GeoJSON con formato non supportato che restituisce 406 (AC-US019-01, UC-048)
- [INT] Chiamata autenticata a un endpoint Open Data e chiamata senza autenticazione rifiutata (AC-US019-02)
- [INT] Validazione dei documenti OpenAPI rispetto allo schema 3.0.3 (AC-US019-01)
- [E2E] Download di un dataset dal portale web (AC-US019-03)

## File modificati
- `src/models/ApiKey.ts`
- `src/middleware/apiKeyAuth.ts`, `src/middleware/rateLimit.ts`
- `src/routes/openData.ts`, `src/controllers/openDataController.ts`
- `docs/oas3.yaml`
- `frontend/src/views/OpenDataView.vue`
- `tests/open-data-e-integrazioni/us-019.test.ts`
