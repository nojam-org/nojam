# Component diagram - Sprint 4 (CMP-S4)

Riferimenti: US-003, US-007, US-020, US-022.

```mermaid
flowchart TB
    subgraph Frontend
        A[ProfileView / DeleteAccountView]
        B[NavigationView / TurnInstructions]
        C[SettingsView / LanguageSelector]
        D[MobilityLayer / ParkingDetails / MobilityFilters]
    end

    subgraph Backend
        E[AccountService]
        F[IdentityVerification / VerificationCodeService]
        G[AccountDeletionJob]
        H[GeocodingClient / SearchController]
        I[TurnByTurnService / NavigationService / SimulationService]
        J[PreferencesService]
        K[MobilityService]
    end

    subgraph Database
        L[(users / accountDeletionRequests)]
        M[(preferences)]
        N[(parking / transitLines)]
    end

    subgraph Esterni
        O[Provider di geocoding]
        P[Feed parcheggi e trasporto pubblico]
        Q[Servizio Email]
    end

    A --> E
    A --> F
    E --> G
    E --> L
    F --> Q

    B --> H
    H --> O
    B --> I

    C --> J
    J --> M

    D --> K
    K --> N
    K --> P
```

**Percorso file**: `docs/d2/diagrams/CMP-S4.md`
