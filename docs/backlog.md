# Product Backlog – NoJam

Questo documento riporta lo stato di avanzamento delle user story di NoJam. Gli identificatori sono presi da `docs/d1/04-user-stories.md`. L'epica è indicata solo per le user story del perimetro D2; le altre restano fuori dal perimetro e non sono assegnate a un'epica.

## Legenda
- `todo`: non ancora pianificata
- `sprint-N`: pianificata nello Sprint N
- `done`: completata

## Backlog

| US | User story | Epica | RF | UC | SP | Stato |
|---|---|---|---|---|---|---|
| US-001 | Registrazione utente standard e tramite identità digitale | autenticazione-e-profilo | RF-001, RF-002, RF-049 | UC-001, UC-002, UC-049 | 3 | sprint-1 |
| US-002 | Consultazione della mappa interattiva senza autenticazione | mappa-e-consultazione | RF-006, RF-017 | UC-006, UC-017 | 5 | sprint-1 |
| US-003 | Gestione profilo e chiusura account (GDPR) | autenticazione-e-profilo | RF-003, RF-007, RF-029 | UC-003, UC-007, UC-029 | 3 | sprint-4 |
| US-004 | Gestione dei consensi privacy e cookie | autenticazione-e-profilo | RF-008, RF-037, RF-038 | UC-008, UC-037, UC-038 | 3 | sprint-1 |
| US-005 | Salvataggio di luoghi e percorsi preferiti | luoghi-e-offline | RF-005, RF-023 | UC-005, UC-023 | 3 | sprint-1 |
| US-006 | Calcolo e ottimizzazione dei percorsi (Routing Predittivo) | routing-e-pianificazione | RF-016, RF-028 | UC-016, UC-028 | 8 | sprint-3 |
| US-007 | Navigazione assistita Turn-by-Turn e simulazione | navigazione-assistita | RF-030, RF-031, RF-032 | UC-030, UC-031, UC-032 | 8 | sprint-4 |
| US-008 | Integrazione con infotainment veicolare | - | RF-033 | UC-033 | - | todo |
| US-009 | Invio di segnalazioni viarie in tempo reale | segnalazioni-e-community | RF-009, RF-014 | UC-009, UC-014 | 5 | sprint-2 |
| US-010 | Moderazione automatica e punteggio di reputazione | segnalazioni-e-community | RF-011, RF-015, RF-022, RF-025 | UC-011, UC-015, UC-022, UC-025 | 5 | sprint-2 |
| US-011 | Notifiche preventive e configurazione avanzata | notifiche-e-preferenze | RF-010, RF-021, RF-040, RF-041 | UC-010, UC-021, UC-040, UC-041 | 5 | sprint-2 |
| US-012 | Ingestion automatica dei dati ufficiali della PA | smart-governance-pa | RF-013, RF-047 | UC-013, UC-047 | 5 | sprint-3 |
| US-013 | Dashboard di Smart Governance e gestione cantieri | smart-governance-pa | RF-019, RF-043, RF-045 | UC-019, UC-043, UC-045 | 5 | sprint-3 |
| US-014 | Gestione e monitoraggio del Piano Neve | piano-neve-ed-emergenze | RF-018 | UC-018 | 5 | sprint-5 |
| US-015 | Attivazione della modalità Emergenza Viabilità | piano-neve-ed-emergenze | RF-027 | UC-027 | 5 | sprint-5 |
| US-016 | Analisi aggregate e reportistica del traffico | reporting-e-analisi | RF-020 | UC-020 | 5 | sprint-6 |
| US-017 | Gestione ruoli e audit log degli operatori PA | smart-governance-pa | RF-034, RF-035 | UC-034, UC-035 | 3 | sprint-5 |
| US-018 | Importazione massiva dei dati di viabilità | smart-governance-pa | RF-036 | UC-036 | 5 | sprint-5 |
| US-019 | Esposizione di API Open Data verso sistemi terzi | open-data-e-integrazioni | RF-026, RF-048 | UC-026, UC-048 | 5 | sprint-6 |
| US-020 | Gestione delle preferenze e cambio lingua | notifiche-e-preferenze | RF-004, RF-042 | UC-004, UC-042 | 3 | sprint-4 |
| US-021 | Invio di feedback ed errori al Supporto Tecnico | supporto-e-feedback | RF-012 | UC-012 | 3 | sprint-6 |
| US-022 | Parcheggi e trasporto pubblico sulla mappa | mappa-e-mobilita | RF-024 | UC-024 | 5 | sprint-4 |
| US-023 | Applicazione automatica delle politiche di conservazione | - | RF-039 | UC-039 | - | todo |
| US-024 | Cifratura delle comunicazioni e dei dati sensibili | sicurezza-e-dati | RF-044 | UC-044 | 5 | sprint-6 |
| US-025 | Backup automatico e ripristino dei dati critici | - | RF-046 | UC-046 | - | todo |
| US-026 | Utilizzo da smartphone e browser desktop | - | RNF-001 | UC-017, UC-009 | - | todo |
| US-027 | Accessibilità per utenti con disabilità | - | RNF-008 | UC-017, UC-014 | - | todo |
| US-028 | Disponibilità e scalabilità della piattaforma | - | RNF-003, RNF-004 | UC-027, UC-021 | - | todo |

## Sprint summary

| Sprint | Obiettivo | US | SP pianificati | Stato |
|---|---|---|---|---|
| Sprint 1 | Accesso, mappa e luoghi | US-001, US-002, US-004, US-005 | 14 | in corso |
| Sprint 2 | Segnalazioni e community | US-009, US-010, US-011 | 15 | todo |
| Sprint 3 | Routing e Smart Governance PA | US-006, US-012, US-013 | 18 | todo |
| Sprint 4 | Esperienza utente completata | US-003, US-007, US-020, US-022 | 19 | todo |
| Sprint 5 | PA avanzata: piano neve, emergenze, ruoli e import | US-014, US-015, US-017, US-018 | 18 | todo |
| Sprint 6 | Dati aperti, reportistica, sicurezza e supporto | US-016, US-019, US-021, US-024 | 18 | todo |

> Le stime SP degli Sprint 4, 5 e 6 sono proposte e da confermare al team.
