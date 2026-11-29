# Component diagram - Sprint 1 (CMP-S1)

Riferimenti: US-001, US-002, US-004, US-005.

```mermaid
flowchart TB
    subgraph Frontend
        A[RegistrationView / LoginView]
        B[MapView]
        C[CookieBanner / PrivacySettingsView]
        D[SavedPlacesView]
    end

    subgraph Backend
        E[AuthService]
        F[ConsentService]
        G[MapService]
        H[SavedPlaceService]
    end

    subgraph Database
        I[(users)]
        J[(userConsents)]
        K[(events)]
        L[(savedPlaces / savedRoutes)]
    end

    subgraph Esterni
        M[Provider di identità]
        N[Servizio Email]
        O[Tile Server]
    end

    A --> E
    E --> I
    E --> M
    E --> N

    C --> F
    F --> J

    B --> G
    G --> K
    B --> O

    D --> H
    H --> L
```

**Percorso file**: `docs/d2/diagrams/CMP-S1.md`
