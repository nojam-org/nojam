# D2 NoJam

**Progetto:** NoJam
**Titolo del documento:** Sviluppo
**Revisione:** 1.0
**Descrizione:** Documento di sviluppo dell'applicazione NoJam.

---

## INDICE

- [D2-2026-V1.0 – revisione](#d2-2026-v10--revisione)
- [Scopo del documento](#scopo-del-documento)
- [Struttura del repository](#struttura-del-repository)
- [Stack tecnologico e organizzazione](#stack-tecnologico-e-organizzazione)
- [Organizzazione del team](#organizzazione-del-team)
- [Branching](#branching)
- [Epiche](#epiche)
- [Product backlog](#product-backlog)
- [Definition of Done](#definition-of-done)
- [Sprint 1 – Accesso, mappa e luoghi](#sprint-1--accesso-mappa-e-luoghi)
- [Sprint 2 – Segnalazioni e community](#sprint-2--segnalazioni-e-community)
- [Sprint 3 – Routing e Smart Governance PA](#sprint-3--routing-e-smart-governance-pa)
- [Sprint 4 – Esperienza utente completata](#sprint-4--esperienza-utente-completata)
- [Sprint 5 – PA avanzata: piano neve, emergenze, ruoli e import](#sprint-5--pa-avanzata-piano-neve-emergenze-ruoli-e-import)
- [Sprint 6 – Dati aperti, reportistica, sicurezza e supporto](#sprint-6--dati-aperti-reportistica-sicurezza-e-supporto)
- [Deployment](#deployment)
- [Account di prova](#account-di-prova)
- [Diagrammi finali](#diagrammi-finali)

---

## D2-2026-V1.0 – revisione

**Data:** 29 novembre 2026

## Scopo del documento

Il documento descrive lo sviluppo di NoJam: stack tecnologico, organizzazione del repository, product backlog, Definition of Done e gli sprint pianificati. Ogni sprint riporta obiettivo, capacità, sprint backlog, specifica e piano delle user story, test, file modificati e retrospettiva.

I requisiti funzionali, non funzionali, use case, user story e mockup di riferimento sono quelli definiti in `docs/d1/` e consolidati in `docs/requirements.md`. Le specifiche delle user story (`spec.md`) riportano i criteri di accettazione così come definiti in D1 e non introducono requisiti ulteriori.

---

## Struttura del repository

> NB: La struttura qui proposta va rispettata nel repository. Se ci sono variazioni vanno motivate.

```
nojam/
├── README.md                    # Presentazione del progetto e del team
├── AGENTS.md                    # Istruzioni per gli agenti
├── CONTRIBUTING.md              # Convenzioni di contribuzione
├── .env.example                 # Variabili d'ambiente richieste, senza valori reali
├── .gitignore
├── package.json
├── docs/
│   ├── requirements.md          # RF, RNF, UC, US e AC (da D1)
│   ├── oas3.yaml                # Specifica OpenAPI 3.0 delle API
│   ├── backlog.md               # Product backlog: US, SP e stato di completamento
│   └── d2/                      # Documento di sviluppo e artefatti
│       ├── NoJam_Sviluppo.md
│       ├── specs/
│       │   ├── <epica>/
│       │   │   ├── intent.md
│       │   │   └── us-XXX-slug/
│       │   │       ├── spec.md
│       │   │       └── plan.md
│       └── diagrams/
│           ├── CMP-S1.md, CLS-S1.md
│           ├── CMP-S2.md, CLS-S2.md
│           ├── CMP-S3.md, CLS-S3.md
│           └── CMP-FIN.md, CLS-FIN.md
├── src/                         # Backend Node.js + Express + TypeScript
│   ├── app.ts
│   ├── models/
│   ├── services/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   ├── jobs/
│   └── config/
├── frontend/                    # Applicazione Vue.js 3 + TypeScript
│   ├── src/
│   │   ├── views/
│   │   ├── components/
│   │   ├── composables/
│   │   ├── utils/
│   │   └── router/
│   └── public/
└── tests/                       # Test automatici, una cartella per epica
    ├── autenticazione-e-profilo/
    ├── mappa-e-consultazione/
    ├── luoghi-e-offline/
    ├── segnalazioni-e-community/
    ├── notifiche-e-preferenze/
    ├── routing-e-pianificazione/
    ├── smart-governance-pa/
    ├── navigazione-assistita/
    ├── mappa-e-mobilita/
    └── piano-neve-ed-emergenze/
```

Il file `intent.md` di un'epica nasce nello sprint in cui entra la prima US di quell'epica. L'intent di tutte le epiche è riportato nella sezione [Epiche](#epiche).

Il file `README.md` deve presentare il progetto, il team e le sezioni:

- 📖 Descrizione Progetto (breve sintesi dal D1)
- 📖 Architettura e Modelli UML (riferimento ai diagrammi in `docs/d2/diagrams/`)
- 📖 Product Backlog & Sprint
- 📖 Git Workflow & Convenzioni di Progetto
- 📖 Guida all'Installazione, Configurazione ed Esecuzione

---

## Stack tecnologico e organizzazione

| Livello | Tecnologia | Motivo |
|---|---|---|
| Backend | Node.js + Express + TypeScript | Tipizzazione e robustezza per API e GeoJSON |
| Database | MongoDB con indici `2dsphere` + Mongoose | Supporto geospaziale e integrazione semplice con Node |
| Cache/sessioni | Redis | Rate limiting, cache tile/eventi, coda notifiche |
| Frontend web | Vue.js 3 + MapLibre GL JS | Framework reattivo e mappe open-source |
| Mobile | PWA responsive / installabile | Contiene il carico di lavoro; Android Auto/CarPlay fuori perimetro D2 |
| Autenticazione | Passport.js + JWT + Google OAuth 2.0 | Estensibile a SPID/CIE in futuro |
| Mappe | MapLibre GL JS + tile open-source | Visualizzazione interattiva e cache offline |
| Routing | OSRM o Valhalla (API esterna/self-hosted) | Calcolo percorsi con dati PA e segnalazioni |
| Notifiche | Web Push API + Firebase Cloud Messaging | Alert push e notifiche preventive |
| File storage | AWS S3 / Cloudflare R2 | Allegati segnalazioni |
| Hosting | Backend Render/Railway, frontend Vercel, DB MongoDB Atlas | Deployment semplice e scalabile |

Le scelte tecnologiche della tabella sono proposte di partenza e vanno confermate dal team; non sono requisiti di D1. Le API pubbliche seguono la specifica OpenAPI 3.0 in `docs/oas3.yaml` (RF-048).

---

## Organizzazione del team

Il team è composto da **3 membri**. La capacità è fissata a **20 story point per sprint** come punto di partenza, da ricalibrare sulla velocity misurata alla fine dello Sprint 1.

| Membro | Ruolo | Responsabilità principale |
|---|---|---|
| [Nome 1] | Backend lead | Architettura backend, API, ingestion, dashboard PA |
| [Nome 2] | Frontend / UX | Interfaccia mappa, flussi utente, PWA |
| [Nome 3] | DevOps / QA | CI/CD, test, deploy, monitoraggio |

> Da compilare con i nomi reali del team.

---

## Branching

Il repository usa GitFlow. I rami di sviluppo partono da `develop` (o dal branch dedicato `feature/d2-specifications`), con un ramo `feature/us-XXX-slug` per ogni user story, ad esempio `feature/us-001-registrazione`.

Le modifiche arrivano su `develop` tramite Pull Request con review di un altro membro. Il merge su `main` avvia la pipeline CI/CD (test e deploy).

---

## Epiche

Le epiche raggruppano le user story per area funzionale. Non coincidono con gli sprint: uno sprint è dimensionato sulla capacità del team, mentre un'epica può essere completata in più sprint. Ogni epica ha un file `intent.md` in `docs/d2/specs/<epica>/`, creato nello sprint in cui entra la sua prima user story.

> NB: Le epiche vanno riportate qui così come descritte nel relativo file `intent.md`.

| Epica | Intent | User story | RF | Sprint in cui nasce |
|---|---|---|---|---|
| autenticazione-e-profilo | Consentire registrazione, login, gestione consensi e dati utente in modo sicuro e GDPR-compliant. | US-001, US-003, US-004 | RF-001, RF-002, RF-003, RF-007, RF-029, RF-037, RF-038, RF-049 | Sprint 1 |
| mappa-e-consultazione | Fornire mappa interattiva accessibile anche ad utenti anonimi con traffico, cantieri, ordinanze e piano neve. | US-002 | RF-006, RF-017 | Sprint 1 |
| luoghi-e-offline | Permettere il salvataggio di luoghi e percorsi e la consultazione offline base. | US-005 | RF-005, RF-023 | Sprint 1 |
| segnalazioni-e-community | Consentire invio segnalazioni in tempo reale, moderazione automatica e reputation scoring. | US-009, US-010 | RF-009, RF-014, RF-015, RF-022, RF-025 | Sprint 2 |
| notifiche-e-preferenze | Configurare notifiche avanzate e inviare alert preventivi su percorsi ed eventi. | US-011, US-020 | RF-004, RF-010, RF-021, RF-040, RF-041, RF-042 | Sprint 2 |
| routing-e-pianificazione | Calcolare percorsi ottimali integrando dati PA e segnalazioni validate, anche per partenze future. | US-006 | RF-016, RF-028 | Sprint 3 |
| smart-governance-pa | Fornire strumenti alla PA per importare, pubblicare e gestire dati di viabilità, validare segnalazioni, amministrare ruoli e permessi e consultare il log di audit. | US-012, US-013, US-017, US-018 | RF-013, RF-019, RF-034, RF-035, RF-036, RF-047, RF-048 | Sprint 3 |
| navigazione-assistita | Fornire indicazioni visive e vocali passo-passo durante la guida, con ricerca di indirizzi e POI, anteprima e simulazione del viaggio e ricalcolo in caso di deviazioni. | US-007 | RF-030, RF-031, RF-032 | Sprint 4 |
| mappa-e-mobilita | Mostrare sulla mappa la disponibilità dei parcheggi e le linee del trasporto pubblico, con ultimo valore noto e avvio dell'itinerario verso il parcheggio selezionato. | US-022 | RF-024 | Sprint 4 |
| piano-neve-ed-emergenze | Consentire alla PA di pianificare lo sgombero neve con stato delle tratte aggiornato e di attivare la modalità Emergenza Viabilità con allerte ad alta priorità. | US-014, US-015 | RF-018, RF-027 | Sprint 5 |
| reporting-e-analisi | Fornire alla PA report aggregati e anonimizzati su flussi e criticità del traffico, esportabili in PDF o CSV. | US-016 | RF-020 | Sprint 6 |
| open-data-e-integrazioni | Esporre API pubbliche documentate in OpenAPI 3.0 e dataset Open Data della viabilità, con autenticazione e limitazione delle chiamate. | US-019 | RF-026, RF-048 | Sprint 6 |
| supporto-e-feedback | Fornire agli utenti un canale per segnalare bug e suggerimenti al Supporto Tecnico, con invio differito e stato del ticket. | US-021 | RF-012 | Sprint 6 |
| sicurezza-e-dati | Proteggere comunicazioni e dati sensibili con TLS 1.2+ in transito e cifratura a riposo. | US-024 | RF-044 | Sprint 6 |

---

## Product backlog

La capacità del team è di 3 membri per 20 story point a sprint. Il valore è una stima di partenza, da sostituire con la velocity misurata dopo lo Sprint 1.

| US | User story | Epica | RF | UC | SP | Sprint |
|---|---|---|---|---|---|---|
| US-001 | Registrazione utente standard e tramite identità digitale | autenticazione-e-profilo | RF-001, RF-002, RF-049 | UC-001, UC-002, UC-049 | 3 | Sprint 1 |
| US-002 | Consultazione della mappa interattiva senza autenticazione | mappa-e-consultazione | RF-006, RF-017 | UC-006, UC-017 | 5 | Sprint 1 |
| US-004 | Gestione dei consensi privacy e cookie | autenticazione-e-profilo | RF-008, RF-037, RF-038 | UC-008, UC-037, UC-038 | 3 | Sprint 1 |
| US-005 | Salvataggio di luoghi e percorsi preferiti | luoghi-e-offline | RF-005, RF-023 | UC-005, UC-023 | 3 | Sprint 1 |
| US-009 | Invio di segnalazioni viarie in tempo reale | segnalazioni-e-community | RF-009, RF-014 | UC-009, UC-014 | 5 | Sprint 2 |
| US-010 | Moderazione automatica e punteggio di reputazione | segnalazioni-e-community | RF-011, RF-015, RF-022, RF-025 | UC-011, UC-015, UC-022, UC-025 | 5 | Sprint 2 |
| US-011 | Notifiche preventive e configurazione avanzata | notifiche-e-preferenze | RF-010, RF-021, RF-040, RF-041 | UC-010, UC-021, UC-040, UC-041 | 5 | Sprint 2 |
| US-006 | Calcolo e ottimizzazione dei percorsi (Routing Predittivo) | routing-e-pianificazione | RF-016, RF-028 | UC-016, UC-028 | 8 | Sprint 3 |
| US-012 | Ingestion automatica dei dati ufficiali della PA | smart-governance-pa | RF-013, RF-047 | UC-013, UC-047 | 5 | Sprint 3 |
| US-013 | Dashboard di Smart Governance e gestione cantieri | smart-governance-pa | RF-019, RF-043, RF-045 | UC-019, UC-043, UC-045 | 5 | Sprint 3 |
| US-003 | Gestione profilo e chiusura account (GDPR) | autenticazione-e-profilo | RF-003, RF-007, RF-029 | UC-003, UC-007, UC-029 | 3 | Sprint 4 |
| US-007 | Navigazione assistita Turn-by-Turn e simulazione | navigazione-assistita | RF-030, RF-031, RF-032 | UC-030, UC-031, UC-032 | 8 | Sprint 4 |
| US-020 | Gestione delle preferenze e cambio lingua | notifiche-e-preferenze | RF-004, RF-042 | UC-004, UC-042 | 3 | Sprint 4 |
| US-022 | Parcheggi e trasporto pubblico sulla mappa | mappa-e-mobilita | RF-024 | UC-024 | 5 | Sprint 4 |
| US-014 | Gestione e monitoraggio del Piano Neve | piano-neve-ed-emergenze | RF-018 | UC-018 | 5 | Sprint 5 |
| US-015 | Attivazione della modalità Emergenza Viabilità | piano-neve-ed-emergenze | RF-027 | UC-027 | 5 | Sprint 5 |
| US-017 | Gestione ruoli e audit log degli operatori PA | smart-governance-pa | RF-034, RF-035 | UC-034, UC-035 | 3 | Sprint 5 |
| US-018 | Importazione massiva dei dati di viabilità | smart-governance-pa | RF-036 | UC-036 | 5 | Sprint 5 |
| US-016 | Analisi aggregate e reportistica del traffico | reporting-e-analisi | RF-020 | UC-020 | 5 | Sprint 6 |
| US-019 | Esposizione di API Open Data verso sistemi terzi | open-data-e-integrazioni | RF-026, RF-048 | UC-026, UC-048 | 5 | Sprint 6 |
| US-021 | Invio di feedback ed errori al Supporto Tecnico | supporto-e-feedback | RF-012 | UC-012 | 3 | Sprint 6 |
| US-024 | Cifratura delle comunicazioni e dei dati sensibili | sicurezza-e-dati | RF-044 | UC-044 | 5 | Sprint 6 |

- **Sprint 1**: 14 SP su 20
- **Sprint 2**: 15 SP su 20
- **Sprint 3**: 18 SP su 20
- **Sprint 4**: 19 SP su 20
- **Sprint 5**: 18 SP su 20
- **Sprint 6**: 18 SP su 20
- **Totale**: 102 SP su 120

> Le stime SP degli Sprint 4, 5 e 6 sono proposte e da confermare al team.

Le altre user story di D1 (US-008, US-023, US-025, US-026, US-027, US-028) restano fuori dal perimetro del D2 e sono riportate in `docs/backlog.md` come `todo`.

---

## Definition of Done

Una user story è chiusa quando tutti i punti seguenti sono soddisfatti. Il team verifica la lista in review della Pull Request.

- [ ] Il codice è nel ramo `feature/us-XXX-slug` e la Pull Request verso `develop` è approvata da un altro membro.
- [ ] Ogni criterio di accettazione `AC-USXXX-YY` ha un test automatico, oppure una verifica manuale documentata nel piano.
- [ ] I test unit e di integrazione passano in CI.
- [ ] `spec.md` e `plan.md` della US sono presenti; le differenze tra piano ed esecuzione sono annotate.
- [ ] `docs/oas3.yaml` descrive ogni endpoint nuovo o modificato.
- [ ] `docs/backlog.md` è aggiornato con lo stato delle US completate.
- [ ] Il diagramma dei componenti e quello delle classi sono aggiornati in `docs/d2/diagrams/` alla fine dello sprint.
- [ ] I requisiti non funzionali pertinenti sono verificati: compatibilità dispositivi/browser (RNF-001), tempi di risposta (RNF-002), traduzioni (RNF-005), usabilità (RNF-006), accessibilità (RNF-008).
- [ ] Nessuna credenziale nel repository: i valori reali stanno solo nel file `.env`, mentre `.env.example` riporta solo i nomi.
- [ ] La traceability RF → US → AC → test è aggiornata.
- [ ] La retrospettiva dello sprint è scritta.

---

## Sprint 1 – Accesso, mappa e luoghi

**Obiettivo.** Gli utenti si registrano, autenticano e accettano termini/consensi. Gli utenti anonimi consultano la mappa interattiva. Gli utenti autenticati salvano luoghi e percorsi.

**Capacità.** 3 membri per 20 SP. Lo sprint impegna 14 SP (US-001 3, US-002 5, US-004 3, US-005 3), con 6 SP di margine.

### Sprint backlog

| US | User story | SP | RF / UC | Criteri di accettazione |
|---|---|---|---|---|
| US-001 | Registrazione utente standard e tramite identità digitale | 3 | RF-001, RF-002, RF-049 / UC-001, UC-002, UC-049 | AC-US001-01 … 03 |
| US-002 | Consultazione della mappa interattiva senza autenticazione | 5 | RF-006, RF-017 / UC-006, UC-017 | AC-US002-01 … 04 |
| US-004 | Gestione dei consensi privacy e cookie | 3 | RF-008, RF-037, RF-038 / UC-008, UC-037, UC-038 | AC-US004-01 … 03 |
| US-005 | Salvataggio di luoghi e percorsi preferiti | 3 | RF-005, RF-023 / UC-005, UC-023 | AC-US005-01 … 04 |

Le epiche `autenticazione-e-profilo`, `mappa-e-consultazione` e `luoghi-e-offline` entrano in questo sprint con i relativi file `intent.md`.

### US-001 – Registrazione utente standard e tramite identità digitale

Riferimenti: RF-001 · RF-002 · RF-049 · UC-001 · UC-002 · UC-049 · 3 SP · epica autenticazione-e-profilo.

- **Specifica**: `docs/d2/specs/autenticazione-e-profilo/us-001-registrazione-login/spec.md`
- **Piano**: `docs/d2/specs/autenticazione-e-profilo/us-001-registrazione-login/plan.md`

Punti chiave:
- Registrazione standard e tramite provider di identità, con email di verifica.
- Login tramite Google SSO; SPID e CIE come integrazione futura.
- Dettagli tecnici (validazione, durata del token, hashing) da definire con il team.

### US-002 – Consultazione della mappa interattiva senza autenticazione

Riferimenti: RF-006 · RF-017 · UC-006 · UC-017 · 5 SP · epica mappa-e-consultazione.

- **Specifica**: `docs/d2/specs/mappa-e-consultazione/us-002-mappa-anonima/spec.md`
- **Piano**: `docs/d2/specs/mappa-e-consultazione/us-002-mappa-anonima/plan.md`

Punti chiave:
- Mappa con traffico, cantieri, ordinanze e piano neve accessibile senza autenticazione.
- Blocco delle funzionalità riservate agli utenti anonimi.
- Cache delle tessere in assenza di connessione e caricamento entro 1,5 s per il 95% delle richieste.

### US-004 – Gestione dei consensi privacy e cookie

Riferimenti: RF-008 · RF-037 · RF-038 · UC-008 · UC-037 · UC-038 · 3 SP · epica autenticazione-e-profilo.

- **Specifica**: `docs/d2/specs/autenticazione-e-profilo/us-004-consensi-privacy/spec.md`
- **Piano**: `docs/d2/specs/autenticazione-e-profilo/us-004-consensi-privacy/plan.md`

Punti chiave:
- Accettazione di Termini di Servizio e Privacy Policy, anche a ogni aggiornamento sostanziale.
- Banner cookie con gestione granulare al primo accesso.
- Revoca della geolocalizzazione con disattivazione delle sole funzionalità dipendenti.

### US-005 – Salvataggio di luoghi e percorsi preferiti

Riferimenti: RF-005 · RF-023 · UC-005 · UC-023 · 3 SP · epica luoghi-e-offline.

- **Specifica**: `docs/d2/specs/luoghi-e-offline/us-005-luoghi-percorsi/spec.md`
- **Piano**: `docs/d2/specs/luoghi-e-offline/us-005-luoghi-percorsi/plan.md`

Punti chiave:
- Salvataggio, modifica ed eliminazione di luoghi e percorsi con etichetta.
- Limite massimo di elementi salvabili (valore da definire).
- Download locale e consultazione offline.

### Diagrammi di fine Sprint 1

I diagrammi dei componenti e delle classi vengono prodotti a fine sprint e salvati in `docs/d2/diagrams/`:

- **Component diagram**: `docs/d2/diagrams/CMP-S1.md`
- **Class diagram**: `docs/d2/diagrams/CLS-S1.md`

> NB: se i diagrammi dovessero risultare uguali allo sprint precedente, scriverlo in modo esplicito e mettere il riferimento alla figura precedente.

### Retrospettiva Sprint 1

Da compilare alla chiusura dello sprint, con i dati reali del team.

- **Cosa ha funzionato**: da annotare.
- **Problemi riscontrati**: da annotare, inclusi blocchi e debito tecnico.
- **Decisioni prese**: differenze rispetto al piano e motivazioni.
- **Metriche**: US completate su 4 pianificate; SP completati su 14 pianificati; test passati; velocity da usare per ricalibrare la capacità di 20 SP.

---

## Sprint 2 – Segnalazioni e community

**Obiettivo.** Gli utenti autenticati inviano segnalazioni in tempo reale. Il sistema valuta l'affidabilità, aggiorna la reputazione e gestisce le notifiche avanzate.

**Capacità.** 3 membri per 20 SP. Lo sprint impegna 15 SP (US-009 5, US-010 5, US-011 5), con 5 SP di margine.

### Sprint backlog

| US | User story | SP | RF / UC | Criteri di accettazione |
|---|---|---|---|---|
| US-009 | Invio di segnalazioni viarie in tempo reale | 5 | RF-009, RF-014 / UC-009, UC-014 | AC-US009-01 … 05 |
| US-010 | Moderazione automatica e punteggio di reputazione | 5 | RF-011, RF-015, RF-022, RF-025 / UC-011, UC-015, UC-022, UC-025 | AC-US010-01 … 04 |
| US-011 | Notifiche preventive e configurazione avanzata | 5 | RF-010, RF-021, RF-040, RF-041 / UC-010, UC-021, UC-040, UC-041 | AC-US011-01 … 04 |

Le epiche `segnalazioni-e-community` e `notifiche-e-preferenze` entrano in questo sprint con i relativi file `intent.md`.

### US-009 – Invio di segnalazioni viarie in tempo reale

Riferimenti: RF-009 · RF-014 · UC-009 · UC-014 · 5 SP · epica segnalazioni-e-community.

- **Specifica**: `docs/d2/specs/segnalazioni-e-community/us-009-invio-segnalazioni/spec.md`
- **Piano**: `docs/d2/specs/segnalazioni-e-community/us-009-invio-segnalazioni/plan.md`

Punti chiave:
- Invio di segnalazioni geolocalizzate con categoria e rilevamento della posizione.
- Possibilità di inviare in assenza di connessione, con trasmissione al ripristino.
- Comparsa della segnalazione sulla mappa degli altri utenti entro 3 secondi.

### US-010 – Moderazione automatica e punteggio di reputazione

Riferimenti: RF-011 · RF-015 · RF-022 · RF-025 · UC-011 · UC-015 · UC-022 · UC-025 · 5 SP · epica segnalazioni-e-community.

- **Specifica**: `docs/d2/specs/segnalazioni-e-community/us-010-moderazione-reputazione/spec.md`
- **Piano**: `docs/d2/specs/segnalazioni-e-community/us-010-moderazione-reputazione/plan.md`

Punti chiave:
- Valutazione dell'affidabilità incrociando dati PA e conferme degli utenti.
- Decadimento delle segnalazioni non confermate e penalità per quelle smentite.
- Punti e badge di reputazione visibili nel profilo.

### US-011 – Notifiche preventive e configurazione avanzata

Riferimenti: RF-010 · RF-021 · RF-040 · RF-041 · UC-010 · UC-021 · UC-040 · UC-041 · 5 SP · epica notifiche-e-preferenze.

- **Specifica**: `docs/d2/specs/notifiche-e-preferenze/us-011-notifiche-avanzate/spec.md`
- **Piano**: `docs/d2/specs/notifiche-e-preferenze/us-011-notifiche-avanzate/plan.md`

Punti chiave:
- Configurazione di raggio di prossimità, canali e fasce di silenzio per tipologia di allerta.
- Notifiche preventive su cantieri e chiusure lungo i percorsi salvati.
- Notifiche ad alta priorità recapitate anche durante le fasce di silenzio.

### Diagrammi di fine Sprint 2

- **Component diagram**: `docs/d2/diagrams/CMP-S2.md`
- **Class diagram**: `docs/d2/diagrams/CLS-S2.md`

### Retrospettiva Sprint 2

Da compilare alla chiusura dello sprint, con i dati reali del team.

- **Cosa ha funzionato**: da annotare.
- **Problemi riscontrati**: da annotare. Punti da verificare: tempi di propagazione delle segnalazioni (RNF-002), accuratezza dell'algoritmo di affidabilità.
- **Decisioni prese**: differenze rispetto al piano e motivazioni.
- **Metriche**: US completate su 3 pianificate; SP completati su 15 pianificati; test passati; velocity da confrontare con quella dello Sprint 1.

---

## Sprint 3 – Routing e Smart Governance PA

**Obiettivo.** Il sistema calcola percorsi predittivi integrando dati ufficiali e segnalazioni. La PA importa feed automaticamente e gestisce eventi dalla dashboard.

**Capacità.** 3 membri per 20 SP. Lo sprint impegna 18 SP (US-006 8, US-012 5, US-013 5), con 2 SP di margine.

### Sprint backlog

| US | User story | SP | RF / UC | Criteri di accettazione |
|---|---|---|---|---|
| US-006 | Calcolo e ottimizzazione dei percorsi (Routing Predittivo) | 8 | RF-016, RF-028 / UC-016, UC-028 | AC-US006-01 … 04 |
| US-012 | Ingestion automatica dei dati ufficiali della PA | 5 | RF-013, RF-047 / UC-013, UC-047 | AC-US012-01 … 03 |
| US-013 | Dashboard di Smart Governance e gestione cantieri | 5 | RF-019, RF-043, RF-045 / UC-019, UC-043, UC-045 | AC-US013-01 … 04 |

Le epiche `routing-e-pianificazione` e `smart-governance-pa` entrano in questo sprint con i relativi file `intent.md`.

### US-006 – Calcolo e ottimizzazione dei percorsi (Routing Predittivo)

Riferimenti: RF-016 · RF-028 · UC-016 · UC-028 · 8 SP · epica routing-e-pianificazione.

- **Specifica**: `docs/d2/specs/routing-e-pianificazione/us-006-routing-predittivo/spec.md`
- **Piano**: `docs/d2/specs/routing-e-pianificazione/us-006-routing-predittivo/plan.md`

Punti chiave:
- Calcolo del percorso che integra cantieri, ordinanze e criticità convalidate.
- Stima dei rallentamenti per partenze future.
- Salvataggio del viaggio pianificato e promemoria prima della partenza.

### US-012 – Ingestion automatica dei dati ufficiali della PA

Riferimenti: RF-013 · RF-047 · UC-013 · UC-047 · 5 SP · epica smart-governance-pa.

- **Specifica**: `docs/d2/specs/smart-governance-pa/us-012-ingestion-dati-pa/spec.md`
- **Piano**: `docs/d2/specs/smart-governance-pa/us-012-ingestion-dati-pa/plan.md`

Punti chiave:
- Importazione dei formati CSV, GeoJSON e Shapefile.
- Normalizzazione dei dati e disponibilità immediata a routing e mappa.
- Gestione degli errori con mantenimento degli ultimi dati validi.

### US-013 – Dashboard di Smart Governance e gestione cantieri

Riferimenti: RF-019 · RF-043 · RF-045 · UC-019 · UC-043 · UC-045 · 5 SP · epica smart-governance-pa.

- **Specifica**: `docs/d2/specs/smart-governance-pa/us-013-dashboard-pa/spec.md`
- **Piano**: `docs/d2/specs/smart-governance-pa/us-013-dashboard-pa/plan.md`

Punti chiave:
- Accesso riservato con autenticazione a più fattori (MFA) e controllo degli accessi basato sui ruoli (RBAC).
- Gestione di cantieri, ordinanze e chiusure stradali.
- Validazione o rifiuto delle segnalazioni della community, con prevalenza del giudizio dell'operatore.
- Registrazione delle azioni nel log di audit.

### Diagrammi di fine Sprint 3

- **Component diagram**: `docs/d2/diagrams/CMP-S3.md`
- **Class diagram**: `docs/d2/diagrams/CLS-S3.md`

### Retrospettiva Sprint 3

Da compilare alla chiusura dello sprint, con i dati reali del team.

- **Cosa ha funzionato**: da annotare.
- **Problemi riscontrati**: da annotare. Punti da verificare: tempi di ricalcolo routing, integrazione feed PA, complessità MFA/RBAC.
- **Decisioni prese**: differenze rispetto al piano e motivazioni.
- **Metriche**: US completate su 3 pianificate; SP completati su 18 pianificati; test passati; velocity finale da usare per pianificazioni future.

---

## Sprint 4 – Esperienza utente completata

**Obiettivo.** Gli utenti autenticati gestiscono profilo e chiusura account nel rispetto del GDPR, ricevono indicazioni turn-by-turn con anteprima e simulazione del viaggio, configurano lingua e preferenze e visualizzano parcheggi e trasporto pubblico sulla mappa.

**Capacità.** 3 membri per 20 SP. Lo sprint impegna 19 SP (US-003 3, US-007 8, US-020 3, US-022 5), con 1 SP di margine. Le stime sono proposte e da confermare al team.

### Sprint backlog

| US | User story | SP | RF / UC | Criteri di accettazione |
|---|---|---|---|---|
| US-003 | Gestione profilo e chiusura account (GDPR) | 3 | RF-003, RF-007, RF-029 / UC-003, UC-007, UC-029 | AC-US003-01 … 03 |
| US-007 | Navigazione assistita Turn-by-Turn e simulazione | 8 | RF-030, RF-031, RF-032 / UC-030, UC-031, UC-032 | AC-US007-01 … 05 |
| US-020 | Gestione delle preferenze e cambio lingua | 3 | RF-004, RF-042 / UC-004, UC-042 | AC-US020-01 … 03 |
| US-022 | Parcheggi e trasporto pubblico sulla mappa | 5 | RF-024 / UC-024 | AC-US022-01 … 04 |

Le epiche `navigazione-assistita` e `mappa-e-mobilita` entrano in questo sprint con i relativi file `intent.md`; `autenticazione-e-profilo` e `notifiche-e-preferenze` vengono estese con le nuove user story.

### US-003 – Gestione profilo e chiusura account (GDPR)

Riferimenti: RF-003 · RF-007 · RF-029 · UC-003 · UC-007 · UC-029 · 3 SP · epica autenticazione-e-profilo.

- **Specifica**: `docs/d2/specs/autenticazione-e-profilo/us-003-profilo-chiusura/spec.md`
- **Piano**: `docs/d2/specs/autenticazione-e-profilo/us-003-profilo-chiusura/plan.md`

Punti chiave:
- Consultazione e modifica delle informazioni del profilo dalla sezione dedicata.
- Conferma dell'identità tramite password o codice via email per richiedere l'eliminazione.
- Invalidazione della sessione, cancellazione dei dati personali e anonimizzazione dei contributi stradali.

### US-007 – Navigazione assistita Turn-by-Turn e simulazione

Riferimenti: RF-030 · RF-031 · RF-032 · UC-030 · UC-031 · UC-032 · 8 SP · epica navigazione-assistita.

- **Specifica**: `docs/d2/specs/navigazione-assistita/us-007-navigazione-turn-by-turn/spec.md`
- **Piano**: `docs/d2/specs/navigazione-assistita/us-007-navigazione-turn-by-turn/plan.md`

Punti chiave:
- Ricerca di indirizzi e POI tramite geocoding e anteprima del tracciato prima della partenza.
- Istruzioni visive e vocali turn-by-turn aggiornate dalla posizione GPS, con ricalcolo in caso di deviazione o nuova criticità.
- Simulazione animata del percorso e visualizzazione a contrasto elevato durante la guida.

### US-020 – Gestione delle preferenze e cambio lingua

Riferimenti: RF-004 · RF-042 · UC-004 · UC-042 · 3 SP · epica notifiche-e-preferenze.

- **Specifica**: `docs/d2/specs/notifiche-e-preferenze/us-020-lingua-preferenze/spec.md`
- **Piano**: `docs/d2/specs/notifiche-e-preferenze/us-020-lingua-preferenze/plan.md`

Punti chiave:
- Cambio immediato tra italiano, inglese e tedesco sull'interfaccia e sui messaggi di sistema, senza riavvio.
- Preferenze memorizzate localmente e sincronizzate con il profilo per gli utenti autenticati.
- Fallback all'italiano per le stringhe di localizzazione mancanti.

### US-022 – Parcheggi e trasporto pubblico sulla mappa

Riferimenti: RF-024 · UC-024 · 5 SP · epica mappa-e-mobilita.

- **Specifica**: `docs/d2/specs/mappa-e-mobilita/us-022-parcheggi-trasporto/spec.md`
- **Piano**: `docs/d2/specs/mappa-e-mobilita/us-022-parcheggi-trasporto/plan.md`

Punti chiave:
- Livello "Parcheggi e mobilità pubblica" con occupazione delle aree di sosta e linee del trasporto pubblico.
- Fallback all'ultimo valore noto con l'orario del rilevamento quando i dati in tempo reale non sono disponibili.
- Avvio dell'itinerario verso il parcheggio selezionato e filtri per colonnine EV e stalli riservati.

### Diagrammi di fine Sprint 4

- **Component diagram**: `docs/d2/diagrams/CMP-S4.md`
- **Class diagram**: `docs/d2/diagrams/CLS-S4.md`

### Retrospettiva Sprint 4

Da compilare alla chiusura dello sprint, con i dati reali del team.

- **Cosa ha funzionato**: da annotare.
- **Problemi riscontrati**: da annotare. Punti da verificare: complessità della navigazione turn-by-turn (AC-US007-02, AC-US007-03), affidabilità dei feed dei parcheggi (AC-US022-02), completezza delle traduzioni (AC-US020-03).
- **Decisioni prese**: differenze rispetto al piano e motivazioni.
- **Metriche**: US completate su 4 pianificate; SP completati su 19 pianificati; test passati; velocity da confrontare con quella degli sprint precedenti.

---

## Sprint 5 – PA avanzata: piano neve, emergenze, ruoli e import

**Obiettivo.** Gli operatori PA pianificano lo sgombero neve con stato delle tratte aggiornato, attivano la modalità Emergenza Viabilità, importano in blocco i dati di viabilità e gli amministratori gestiscono ruoli e permessi con un log di audit non modificabile.

**Capacità.** 3 membri per 20 SP. Lo sprint impegna 18 SP (US-014 5, US-015 5, US-017 3, US-018 5), con 2 SP di margine. Le stime sono proposte e da confermare al team.

### Sprint backlog

| US | User story | SP | RF / UC | Criteri di accettazione |
|---|---|---|---|---|
| US-014 | Gestione e monitoraggio del Piano Neve | 5 | RF-018 / UC-018 | AC-US014-01 … 03 |
| US-015 | Attivazione della modalità Emergenza Viabilità | 5 | RF-027 / UC-027 | AC-US015-01 … 03 |
| US-017 | Gestione ruoli e audit log degli operatori PA | 3 | RF-034, RF-035 / UC-034, UC-035 | AC-US017-01 … 03 |
| US-018 | Importazione massiva dei dati di viabilità | 5 | RF-036 / UC-036 | AC-US018-01 … 03 |

La nuova epica `piano-neve-ed-emergenze` entra in questo sprint con il relativo file `intent.md`; `smart-governance-pa` viene estesa con US-017 e US-018.

### US-014 – Gestione e monitoraggio del Piano Neve

Riferimenti: RF-018 · UC-018 · 5 SP · epica piano-neve-ed-emergenze.

- **Specifica**: `docs/d2/specs/piano-neve-ed-emergenze/us-014-piano-neve/spec.md`
- **Piano**: `docs/d2/specs/piano-neve-ed-emergenze/us-014-piano-neve/plan.md`

Punti chiave:
- Caricamento delle tratte programmate con fasce orarie di intervento.
- Aggiornamento dello stato (da effettuare, in corso, completata) da operatore e segnalazioni convalidate.
- Stato "non confermato" per le tratte non aggiornate oltre la fascia oraria; nessun tracciamento in tempo reale dei mezzi.

### US-015 – Attivazione della modalità Emergenza Viabilità

Riferimenti: RF-027 · UC-027 · 5 SP · epica piano-neve-ed-emergenze.

- **Specifica**: `docs/d2/specs/piano-neve-ed-emergenze/us-015-emergenza-viabilita/spec.md`
- **Piano**: `docs/d2/specs/piano-neve-ed-emergenze/us-015-emergenza-viabilita/plan.md`

Punti chiave:
- Delimitazione della zona e attivazione dell'emergenza dalla dashboard, con conferma da parte di un amministratore (altrimenti bozza).
- Notifica push prioritaria agli utenti presenti o in avvicinamento all'area, anche in fascia di silenzio.
- Esclusione della zona interdetta dal routing fino all'archiviazione.

### US-017 – Gestione ruoli e audit log degli operatori PA

Riferimenti: RF-034 · RF-035 · UC-034 · UC-035 · 3 SP · epica smart-governance-pa.

- **Specifica**: `docs/d2/specs/smart-governance-pa/us-017-ruoli-audit/spec.md`
- **Piano**: `docs/d2/specs/smart-governance-pa/us-017-ruoli-audit/plan.md`

Punti chiave:
- Ruoli personalizzati con permessi granulari (lettura, inserimento, modifica, validazione, pubblicazione).
- Log di audit non modificabile con autore, azione, oggetto e timestamp; tentativi di modifica rifiutati e tracciati.
- Non rimovibile l'ultimo ruolo amministrativo.

### US-018 – Importazione massiva dei dati di viabilità

Riferimenti: RF-036 · UC-036 · 5 SP · epica smart-governance-pa.

- **Specifica**: `docs/d2/specs/smart-governance-pa/us-018-import-massivo/spec.md`
- **Piano**: `docs/d2/specs/smart-governance-pa/us-018-import-massivo/plan.md`

Punti chiave:
- Upload di CSV, GeoJSON e Shapefile riusando i parser dell'ingestion automatica.
- Anteprima con record conformi e scartati prima della conferma; gestione dei conflitti a scelta dell'operatore.
- Esito registrato nel log di audit.

### Diagrammi di fine Sprint 5

- **Component diagram**: `docs/d2/diagrams/CMP-S5.md`
- **Class diagram**: `docs/d2/diagrams/CLS-S5.md`

### Retrospettiva Sprint 5

Da compilare alla chiusura dello sprint, con i dati reali del team.

- **Cosa ha funzionato**: da annotare.
- **Problemi riscontrati**: da annotare. Punti da verificare: propagazione dell'emergenza al routing (AC-US015-03), non modificabilità del log di audit (AC-US017-03), ripristino in caso di importazione interrotta (UC-036, eccezione 3).
- **Decisioni prese**: differenze rispetto al piano e motivazioni.
- **Metriche**: US completate su 4 pianificate; SP completati su 18 pianificati; test passati; velocity da confrontare con quella dello Sprint 4.

---

## Sprint 6 – Dati aperti, reportistica, sicurezza e supporto

**Obiettivo.** La PA consulta ed esporta report aggregati sulla viabilità, sistemi terzi accedono ai dati aperti tramite API documentate, gli utenti inviano feedback al Supporto Tecnico e le comunicazioni e i dati sensibili sono cifrati.

**Capacità.** 3 membri per 20 SP. Lo sprint impegna 18 SP (US-016 5, US-019 5, US-021 3, US-024 5), con 2 SP di margine. Le stime sono proposte e da confermare al team.

### Sprint backlog

| US | User story | SP | RF / UC | Criteri di accettazione |
|---|---|---|---|---|
| US-016 | Analisi aggregate e reportistica del traffico | 5 | RF-020 / UC-020 | AC-US016-01 … 03 |
| US-019 | Esposizione di API Open Data verso sistemi terzi | 5 | RF-026, RF-048 / UC-026, UC-048 | AC-US019-01 … 03 |
| US-021 | Invio di feedback ed errori al Supporto Tecnico | 3 | RF-012 / UC-012 | AC-US021-01 … 04 |
| US-024 | Cifratura delle comunicazioni e dei dati sensibili | 5 | RF-044 / UC-044 | AC-US024-01 … 03 |

Le epiche `reporting-e-analisi`, `open-data-e-integrazioni`, `supporto-e-feedback` e `sicurezza-e-dati` entrano in questo sprint con i relativi file `intent.md`.

### US-016 – Analisi aggregate e reportistica del traffico

Riferimenti: RF-020 · UC-020 · 5 SP · epica reporting-e-analisi.

- **Specifica**: `docs/d2/specs/reporting-e-analisi/us-016-report-traffico/spec.md`
- **Piano**: `docs/d2/specs/reporting-e-analisi/us-016-report-traffico/plan.md`

Punti chiave:
- Report su tempi di percorrenza e colli di bottiglia per area e periodo.
- Dati aggregati e anonimizzati prima dell'esposizione.
- Esportazione in PDF o CSV.

### US-019 – Esposizione di API Open Data verso sistemi terzi

Riferimenti: RF-026 · RF-048 · UC-026 · UC-048 · 5 SP · epica open-data-e-integrazioni.

- **Specifica**: `docs/d2/specs/open-data-e-integrazioni/us-019-api-open-data/spec.md`
- **Piano**: `docs/d2/specs/open-data-e-integrazioni/us-019-api-open-data/plan.md`

Punti chiave:
- API pubbliche documentate in OpenAPI 3.0, con risposta in JSON o GeoJSON.
- Autenticazione delle chiamate e risposta 429 al superamento del rate limit.
- Download manuale dei dataset dal portale web.

### US-021 – Invio di feedback ed errori al Supporto Tecnico

Riferimenti: RF-012 · UC-012 · 3 SP · epica supporto-e-feedback.

- **Specifica**: `docs/d2/specs/supporto-e-feedback/us-021-feedback-supporto/spec.md`
- **Piano**: `docs/d2/specs/supporto-e-feedback/us-021-feedback-supporto/plan.md`

Punti chiave:
- Invio di descrizione testuale con allegati facoltativi.
- Riferimento univoco e stato del ticket consultabile.
- Invio differito in assenza di connessione, senza perdita di dati.

### US-024 – Cifratura delle comunicazioni e dei dati sensibili

Riferimenti: RF-044 · UC-044 · 5 SP · epica sicurezza-e-dati.

- **Specifica**: `docs/d2/specs/sicurezza-e-dati/us-024-cifratura/spec.md`
- **Piano**: `docs/d2/specs/sicurezza-e-dati/us-024-cifratura/plan.md`

Punti chiave:
- TLS 1.2 o superiore per ogni comunicazione; connessioni in chiaro rifiutate.
- Cifratura a riposo di password (hashing salato), token, posizioni GPS grezze e log di audit.
- Blocco del record e alert in caso di errore di decifratura.

### Diagrammi di fine Sprint 6

- **Component diagram**: `docs/d2/diagrams/CMP-S6.md`
- **Class diagram**: `docs/d2/diagrams/CLS-S6.md`

### Retrospettiva Sprint 6

Da compilare alla chiusura dello sprint, con i dati reali del team.

- **Cosa ha funzionato**: da annotare.
- **Problemi riscontrati**: da annotare. Punti da verificare: anonimizzazione dei report (AC-US016-02), rate limit e chiavi API (AC-US019-02), conformità TLS e gestione delle chiavi di cifratura (AC-US024-01, AC-US024-02).
- **Decisioni prese**: differenze rispetto al piano e motivazioni.
- **Metriche**: US completate su 4 pianificate; SP completati su 18 pianificati; test passati; velocity da confrontare con quella dello Sprint 5.

---

## Deployment

Il backend è ospitato su **Render** all'indirizzo: `https://[backend-url].onrender.com/` (da definire).

Il frontend è deployato su **Vercel** all'indirizzo: `https://[frontend-url].vercel.app/` (da definire).

La pipeline CI/CD (GitHub Actions) esegue i test e, se passano, pubblica il ramo `main`. Il deploy di staging è da definire.

> Da compilare con gli URL reali.

---

## Account di prova

Gli account di prova non sono riportati in questo documento. Vanno conservati nel gestore segreti del team, e il documento riporta solo il ruolo di ciascun account.

| Ruolo | Note |
|---|---|
| Utente standard | Account di cittadino per testare mappa, segnalazioni e routing. |
| Operatore PA | Account con MFA abilitato per testare dashboard, ingestion e validazione. |
| Amministratore PA | Account con permessi completi per gestione ruoli e audit. |

Per problemi con il deploy contattare: [da indicare].

---

## Diagrammi finali

Di seguito i diagrammi dei componenti e delle classi ottenuti alla fine di tutti gli sprint (1-5). Le due viste finali consolidano le porzioni mostrate nei singoli incrementi.

- **Component diagram finale**: `docs/d2/diagrams/CMP-FIN.md`
- **Class diagram finale**: `docs/d2/diagrams/CLS-FIN.md`

---

*Fine del documento D2-NoJam_Sviluppo v1.0*
