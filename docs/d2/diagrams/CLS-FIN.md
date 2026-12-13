# Class diagram - finale (CLS-FIN)

Riferimenti: tutte le US del perimetro D2 (US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-009, US-010, US-011, US-012, US-013, US-014, US-015, US-017, US-018, US-020, US-022).

Il diagramma riporta le entità del dominio consolidate a fine progetto. Gli attributi sono indicativi e vanno confermati in fase di implementazione; le sezioni "Domande aperte" delle specifiche indicano i punti ancora da definire.

```mermaid
classDiagram
    class User {
        +String nome
        +String cognome
        +String email
        +Date dataNascita
        +String provider
        +String ruolo
        +Number reputationScore
        +Array badges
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
        +String externalId
        +String source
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
    }

    class IngestionLog {
        +String esito
        +Number recordImportati
        +Date timestamp
    }

    class AuditLog {
        +String azione
        +String entita
        +String entitaId
        +Date timestamp
    }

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

    User "1" --> "0..*" UserConsent
    User "1" --> "0..*" SavedPlace
    User "1" --> "0..*" SavedRoute
    User "1" --> "0..*" Report
    User "1" --> "0..*" NotificationPreference
    User "1" --> "0..*" Notification
    User "1" --> "0..*" PlannedTrip
    User "1" --> "0..*" AuditLog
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

    class ImportJob {
        +String formato
        +String stato
        +Number recordConformi
        +Number recordScartati
        +Number recordInConflitto
        +Date createdAt
    }

    User "1" --> "0..*" AccountDeletionRequest
    User "1" --> "1" UserPreference
    User "1" --> "0..*" SnowSegment
    User "1" --> "0..*" Emergency
    User "0..*" --> "1..*" Role
    User "1" --> "0..*" ImportJob
    IngestionSource "1" --> "0..*" IngestionLog
```

**Percorso file**: `docs/d2/diagrams/CLS-FIN.md`
