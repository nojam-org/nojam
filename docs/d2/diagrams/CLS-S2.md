# Class diagram - Sprint 2 (CLS-S2)

Riferimenti: US-009, US-010, US-011.

Il diagramma riporta le entità del dominio coinvolte nello Sprint 2. Gli attributi sono indicativi e vanno confermati in fase di implementazione; le sezioni "Domande aperte" delle specifiche indicano i punti ancora da definire.

```mermaid
classDiagram
    class Report {
        +String categoria
        +Object coordinate
        +String descrizione
        +String stato
        +Number affidabilita
        +Date createdAt
    }

    class NotificationPreference {
        +String tipoEvento
        +Array canali
        +Number raggioKm
        +Array fasceSilenzio
    }

    class Notification {
        +String titolo
        +String corpo
        +String priorita
        +String canale
        +Boolean letto
        +Date createdAt
    }

    class User {
        +Number reputationScore
        +Array badges
    }

    Report "0..*" --> "1" User
    User "1" --> "0..*" NotificationPreference
    User "1" --> "0..*" Notification
```

**Percorso file**: `docs/d2/diagrams/CLS-S2.md`
