# Component diagram - Sprint 2 (CMP-S2)

Riferimenti: US-009, US-010, US-011.

```mermaid
flowchart TB
    subgraph Frontend
        A[ReportView]
        B[ReputationView]
        C[NotificationSettingsView / NotificationCenter]
    end

    subgraph Backend
        D[ReportService]
        E[RealtimeService]
        F[ReliabilityEngine]
        G[ReputationService]
        H[NotificationService]
        I[PushService]
        J[ReportDecayJob]
        K[ProactiveNotificationJob]
    end

    subgraph Database
        L[(reports)]
        M[(users)]
        N[(notifications / notificationPreferences)]
    end

    subgraph Esterni
        O[Push provider]
        P[Servizio Email]
    end

    A --> D
    D --> L
    D --> E
    D --> F
    F --> L
    B --> G
    G --> M

    C --> H
    H --> N
    H --> I
    I --> O
    H --> P

    J --> L
    K --> H
```

**Percorso file**: `docs/d2/diagrams/CMP-S2.md`
