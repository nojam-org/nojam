# Class diagram - Sprint 1 (CLS-S1)

Riferimenti: US-001, US-002, US-004, US-005.

Il diagramma riporta le entità del dominio coinvolte nello Sprint 1. Gli attributi sono indicativi e vanno confermati in fase di implementazione; le sezioni "Domande aperte" delle specifiche indicano i punti ancora da definire.

```mermaid
classDiagram
    class User {
        +String nome
        +String cognome
        +String email
        +Date dataNascita
        +String provider
    }

    class UserConsent {
        +String tipoConsenso
        +Boolean valore
        +Date timestamp
        +String versione
    }

    class Event {
        +String tipo
        +Object geometria
        +Object proprieta
    }

    class SavedPlace {
        +String etichetta
        +Object coordinate
        +String tipo
    }

    class SavedRoute {
        +String etichetta
        +Object geometria
    }

    User "1" --> "0..*" UserConsent
    User "1" --> "0..*" SavedPlace
    User "1" --> "0..*" SavedRoute
```

**Percorso file**: `docs/d2/diagrams/CLS-S1.md`
