# Component diagram - Sprint 1 (CMP-S1)

Riferimenti: US-001, US-002, US-004, US-005.

Il diagramma cumulativo mostra i componenti previsti dalle specifiche dello Sprint 1 e le relative dipendenze. Le cache locali sono distinte dal database MongoDB.

```mermaid
flowchart TB
    subgraph Frontend
        F1[RegistrationView / LoginView]
        F2[MapView / MapLayers]
        F3[CookieBanner / PrivacySettingsView]
        F4[SavedPlacesView / SavePlaceButton]
        F5[Service worker / OfflineCache / OfflineRouter]
        F6[useGeolocation]
        F7[Router guards]
        F8[(Cache locale del browser)]
    end

    subgraph Backend
        B1[AuthMiddleware]
        B2[AuthController / AuthService / GoogleAuthService]
        B3[ConsentController / ConsentService]
        B4[MapController / MapService]
        B5[SavedPlaceController / SavedPlaceService]
        B6[Mailer]
        B7[SeedEvents]
    end

    subgraph Database
        D1[(users)]
        D2[(userConsents)]
        D3[(events)]
        D4[(savedPlaces / savedRoutes)]
    end

    subgraph Esterni
        E1[Provider di identità]
        E2[Servizio Email]
        E3[Tile Server]
    end

    F1 --> B1
    B1 --> B2
    B2 --> D1
    B2 --> E1
    B2 --> B6
    B6 --> E2

    F2 --> B4
    B4 --> D3
    F2 --> E3
    F2 --> F5
    F5 --> E3
    F5 --> F8
    F2 --> F7
    F7 --> F1
    B7 --> D3

    F3 --> B3
    B3 --> D2
    B3 --> B6
    F3 --> F8
    F3 --> F6
    F6 --> B3

    F4 --> B5
    B5 --> D4
    F4 --> F5
```

**Percorso file**: `docs/d2/diagrams/CMP-S1.md`
