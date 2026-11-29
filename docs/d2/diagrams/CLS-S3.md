# Class diagram - Sprint 3 (CLS-S3)

Riferimenti: US-006, US-012, US-013.

Il diagramma riporta le entità del dominio coinvolte nello Sprint 3. Gli attributi sono indicativi e vanno confermati in fase di implementazione; le sezioni "Domande aperte" delle specifiche indicano i punti ancora da definire.

```mermaid
classDiagram
    class PlannedTrip {
        +Object puntoPartenza
        +Object destinazione
        +Object geometria
        +Number durataStimata
        +Date orarioPartenza
    }

    class IngestionSource {
        +String nome
        +String tipo
        +String url
        +String formato
        +String stato
    }

    class IngestionLog {
        +String esito
        +Number recordImportati
        +Array errori
        +Date timestamp
    }

    class AuditLog {
        +String azione
        +String entita
        +String entitaId
        +Date timestamp
    }

    class Event {
        +String externalId
        +String source
    }

    User "1" --> "0..*" PlannedTrip
    IngestionSource "1" --> "0..*" IngestionLog
    User "1" --> "0..*" AuditLog
```

**Percorso file**: `docs/d2/diagrams/CLS-S3.md`
