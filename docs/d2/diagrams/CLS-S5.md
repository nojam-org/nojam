# Class diagram - Sprint 5 (CLS-S5)

Riferimenti: US-014, US-015, US-017, US-018.

Il diagramma riporta le entità del dominio coinvolte nello Sprint 5. Gli attributi sono indicativi e vanno confermati in fase di implementazione; le sezioni "Domande aperte" delle specifiche indicano i punti ancora da definire.

```mermaid
classDiagram
    class SnowSegment {
        +String nome
        +Object geometria
        +Object fasciaOraria
        +String stato
        +Date ultimoAggiornamento
    }

    class Emergency {
        +String tipo
        +Object area
        +String stato
        +Date attivataAt
        +Date archiviataAt
    }

    class Role {
        +String nome
        +Array permessi
        +Boolean privilegiAmministrativi
    }

    class AuditLog {
        +String azione
        +String entita
        +String entitaId
        +Date timestamp
    }

    class ImportJob {
        +String formato
        +String stato
        +Number recordConformi
        +Number recordScartati
        +Number recordInConflitto
        +Date createdAt
    }

    User "1" --> "0..*" SnowSegment
    User "1" --> "0..*" Emergency
    User "0..*" --> "1..*" Role
    User "1" --> "0..*" AuditLog
    User "1" --> "0..*" ImportJob
```

**Percorso file**: `docs/d2/diagrams/CLS-S5.md`
