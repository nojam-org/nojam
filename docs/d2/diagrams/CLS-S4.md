# Class diagram - Sprint 4 (CLS-S4)

Riferimenti: US-003, US-007, US-020, US-022.

Il diagramma riporta le entità del dominio coinvolte nello Sprint 4. Gli attributi sono indicativi e vanno confermati in fase di implementazione; le sezioni "Domande aperte" delle specifiche indicano i punti ancora da definire.

```mermaid
classDiagram
    class AccountDeletionRequest {
        +String userId
        +String metodoConferma
        +Date richiestaAt
        +String stato
    }

    class UserPreference {
        +String lingua
        +Object impostazioniGenerali
    }

    class NavigationStep {
        +String istruzione
        +Number distanza
        +Object geometria
    }

    class Parking {
        +String nome
        +Object coordinate
        +Number occupazione
        +Date rilevatoAt
        +Boolean colonnineEV
        +Boolean stalliRiservati
    }

    class TransitLine {
        +String nome
        +Object geometria
    }

    User "1" --> "0..*" AccountDeletionRequest
    User "1" --> "1" UserPreference
```

**Percorso file**: `docs/d2/diagrams/CLS-S4.md`
