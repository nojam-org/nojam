# Class diagram - Sprint 6 (CLS-S6)

Riferimenti: US-016, US-019, US-021, US-024.

Il diagramma riporta le entità del dominio coinvolte nello Sprint 6. Gli attributi sono indicativi e vanno confermati in fase di implementazione; le sezioni "Domande aperte" delle specifiche indicano i punti ancora da definire.

```mermaid
classDiagram
    class Report {
        +String area
        +Object periodo
        +String formato
        +Object aggregati
        +Date generatoAt
    }

    class ApiKey {
        +String chiave
        +String soggetto
        +Number limiteChiamateOra
        +Date createdAt
        +Date revocataAt
    }

    class SupportTicket {
        +String riferimento
        +String tipo
        +String descrizione
        +String stato
        +Array allegati
        +Date createdAt
    }

    class AuditLog {
        +String azione
        +String entita
        +String entitaId
        +Date timestamp
    }

    User "1" --> "0..*" Report
    User "0..1" --> "0..*" ApiKey
    User "0..1" --> "0..*" SupportTicket
    User "1" --> "0..*" AuditLog
```

**Percorso file**: `docs/d2/diagrams/CLS-S6.md`
