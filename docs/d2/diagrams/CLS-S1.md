# Class diagram - Sprint 1 (CLS-S1)

Riferimenti: US-001, US-002, US-004, US-005.

Il diagramma riporta le entità del dominio e le classi di controller e servizio coinvolte nello Sprint 1. Gli attributi sono indicativi e vanno confermati in fase di implementazione; le sezioni "Domande aperte" delle specifiche indicano i punti ancora da definire. I DTO OpenAPI e i componenti frontend non sono riportati come classi persistenti.

```mermaid
classDiagram
    class User {
        +String id
        +String firstName
        +String lastName
        +String email
        +Date birthDate
        +String phone
        +String role
        +Boolean verified
        +String provider
        +String providerUserId
    }

    class AuthController {
        +register(req)
        +verifyEmail(req)
        +resendVerificationEmail(req)
        +login(req)
        +federatedLogin(req)
        +requestPasswordRecovery(req)
    }

    class AuthService {
        +register(dati)
        +verifyEmail(token)
        +resendVerificationEmail(email)
        +login(email, password)
        +requestPasswordRecovery(email)
    }

    class GoogleAuthService {
        +authenticate(provider, authorizationCode, redirectUri)
    }

    class AuthMiddleware {
        +verifySession(req)
        +requireRole(ruolo)
    }

    class Mailer {
        +sendVerificationEmail(email, token)
        +sendPasswordRecoveryEmail(email, token)
        +sendDataExport(email)
    }

    class UserConsent {
        +String userId
        +String tipoConsenso
        +Boolean valore
        +Date timestamp
        +String versione
    }

    class ConsentController {
        +getConsents(req)
        +updateConsents(req)
        +getConsentHistory(req)
        +requestDataExport(req)
    }

    class ConsentService {
        +getConsents(userId)
        +updateConsents(userId, consensi)
        +getConsentHistory(userId)
        +recordTermsAcceptance(userId, versioni)
        +requestDataExport(userId)
    }

    class Event {
        +String id
        +String tipo
        +Object geometria
        +Object proprieta
    }

    class MapController {
        +getFeatures(req)
        +getFeature(req)
    }

    class MapService {
        +getFeatures(layers, bbox)
        +getFeature(featureId)
    }

    class SavedPlace {
        +String id
        +String userId
        +String label
        +Object location
        +String tipo
    }

    class SavedRoute {
        +String id
        +String userId
        +String label
        +Object route
        +Object geometria
    }

    class SavedPlaceController {
        +list(req)
        +create(req)
        +update(req)
        +delete(req)
    }

    class SavedPlaceService {
        +list(userId)
        +create(userId, dati)
        +update(userId, savedItemId, dati)
        +delete(userId, savedItemId)
    }

    User "1" --> "0..*" UserConsent
    User "1" --> "0..*" SavedPlace
    User "1" --> "0..*" SavedRoute

    AuthController --> AuthService
    AuthController --> GoogleAuthService
    AuthService --> User
    AuthService --> Mailer
    GoogleAuthService --> User
    AuthMiddleware ..> User

    ConsentController --> ConsentService
    ConsentService --> UserConsent
    ConsentService --> Mailer

    MapController --> MapService
    MapService --> Event

    SavedPlaceController --> SavedPlaceService
    SavedPlaceService --> SavedPlace
    SavedPlaceService --> SavedRoute
```

**Percorso file**: `docs/d2/diagrams/CLS-S1.md`
