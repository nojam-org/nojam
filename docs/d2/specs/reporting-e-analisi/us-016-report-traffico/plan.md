# Piano - US-016 Analisi aggregate e reportistica del traffico

**Riferimenti:** US-016; RF-020; UC-020
**Specifica:** `spec.md` di questa cartella

## Task
1. Servizio di aggregazione anonimizzata di tempi di percorrenza e colli di bottiglia per area e periodo - `src/services/reportService.ts`
2. Endpoint PA di generazione dei report - `src/routes/admin.ts`, `src/controllers/reportController.ts` (dipende da 1; US-013)
3. Esportazione dei report in PDF e CSV - `src/services/reportExportService.ts` (dipende da 1)
4. Vista di analisi con grafici nella dashboard - `frontend/src/views/ReportView.vue` (dipende da 2)

## Decisioni
- I dati vengono aggregati prima di essere restituiti; nessun record grezzo è esposto nei report (AC-US016-02).
- L'export riusa il servizio di aggregazione, così da garantire lo stesso risultato tra vista e file (AC-US016-03).

## Domande aperte
- Granularità temporale minima dei report (UC-020).
- Soglia minima di aggregazione per l'anonimizzazione (AC-US016-02).

## Test
- [UNIT] Aggregazione dei tempi di percorrenza per area e periodo (AC-US016-01)
- [UNIT] Assenza di dati identificativi nei report aggregati (AC-US016-02)
- [INT] Export del report in PDF e CSV con i dati della vista (AC-US016-03)
- [E2E] Operatore PA seleziona area e periodo, visualizza i grafici ed esporta il report (AC-US016-01, AC-US016-03)

## File modificati
- `src/services/reportService.ts`, `src/services/reportExportService.ts`
- `src/controllers/reportController.ts`, `src/routes/admin.ts`
- `frontend/src/views/ReportView.vue`
- `tests/reporting-e-analisi/us-016.test.ts`
